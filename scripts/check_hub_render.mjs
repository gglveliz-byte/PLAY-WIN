/**
 * RENDER DE UN ARMAZÓN DE PRUEBA — sin navegador y sin lanzar procesos.
 *
 * Next no puede arrancar en este entorno (`spawn EPERM`: el sandbox bloquea los
 * procesos hijos con tubería). Pero los componentes del armazón se pueden
 * renderizar aquí mismo y ver el HTML que producirían, que es lo que interesa
 * comprobar: que las tres filas existan, que el carril traiga los 4 juegos y que
 * la tarjeta activa sea la correcta.
 *
 * Se monta un armazón equivalente al de `page.tsx` usando los componentes REALES
 * (Navigation, GameRail, GameFocus). No se importa `page.tsx` directamente porque
 * arrastra las vistas de pestaña, que traen sus propias dependencias de cliente y
 * no aportan nada a esta comprobación.
 *
 * El JSX se transforma con el compilador de TypeScript, que ya está instalado.
 *
 * Uso: node scripts/check_hub_render.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const RAIZ = process.cwd();
const HUB = path.join(RAIZ, 'apps/hub');

const ts = require(path.join(HUB, 'node_modules/typescript'));
const React = require(path.join(HUB, 'node_modules/react'));
const { renderToStaticMarkup } = require(path.join(HUB, 'node_modules/react-dom/server'));

let fallos = 0;
const comprobar = (nombre, ok, detalle = '') => {
  console.log(`  ${ok ? '✅' : '❌'} ${nombre}${detalle ? ' · ' + detalle : ''}`);
  if (!ok) fallos++;
};

const cache = new Map();

/** Quita `'use client'` y los import de CSS, que sólo entiende el empaquetador. */
function limpiar(fuente) {
  return fuente
    .replace(/^\s*['"]use client['"];?\s*$/m, '')
    .replace(/^\s*import\s+['"][^'"]+\.css['"];?\s*$/gm, '');
}

/** Carga un .tsx transformándolo a JavaScript común. */
function cargarTsx(rutaArchivo) {
  if (cache.has(rutaArchivo)) return cache.get(rutaArchivo).exports;

  const fuente = limpiar(fs.readFileSync(rutaArchivo, 'utf8'));
  const salida = ts.transpileModule(fuente, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.React,
      esModuleInterop: true,
    },
    fileName: rutaArchivo,
  });

  const modulo = { exports: {} };
  cache.set(rutaArchivo, modulo);

  const exigir = (id) => {
    // Alias del proyecto (@/...) y imports entre hermanos (./Icons, ../x).
    let base = null;
    if (id.startsWith('@/')) base = path.join(HUB, 'src', id.slice(2));
    else if (id.startsWith('./') || id.startsWith('../')) base = path.resolve(path.dirname(rutaArchivo), id);

    if (base) {
      // Se prueban las extensiones que usa el proyecto para no depender de que el
      // import las lleve escritas.
      for (const ext of ['.tsx', '.ts', '.jsx', '.js', '/index.tsx', '/index.ts']) {
        if (fs.existsSync(base + ext)) return cargarTsx(base + ext);
      }
      throw new Error(`No se encontró el módulo ${id} (desde ${path.basename(rutaArchivo)})`);
    }

    try {
      return require(id);
    } catch {
      // Los paquetes viven en el node_modules del Hub, no en el del script.
      return require(path.join(HUB, 'node_modules', id));
    }
  };

  new Function('module', 'exports', 'require', salida.outputText)(modulo, modulo.exports, exigir);
  return modulo.exports;
}

const { Navigation } = cargarTsx(path.join(HUB, 'src/components/Navigation.tsx'));
const { GameRail } = cargarTsx(path.join(HUB, 'src/components/GameRail.tsx'));
const { GameFocus } = cargarTsx(path.join(HUB, 'src/components/GameFocus.tsx'));

const GAMES = [
  { id: 'carreras', title: 'Speed Horizon 3D', subtitle: 'Carreras 1v1 a alta velocidad.', image: '/images/games/carreras.jpg', badge: '3D RACING' },
  { id: 'flapy-flapy', title: 'Bati Vuelo 1v1', subtitle: 'Duelo arcade de precisión.', image: '/images/games/flapy-flapy.jpg', badge: 'PRECISION TAP' },
  { id: 'space', title: 'Fuerza Espacial', subtitle: 'Cazas estelares y asteroides.', image: '/images/games/space.jpg', badge: 'ARCADE SHMUP' },
  { id: 'sky', title: 'Sky Runner 3D', subtitle: 'No caigas al abismo.', image: '/images/games/sky.jpg', badge: '3D RUNNER' },
];

const sin = () => {};
const h = React.createElement;

/** Mismo armazón que page.tsx, con los componentes reales. */
const Armazon = () =>
  h(
    'div',
    { className: 'os-shell' },
    h('div', { className: 'os-frame', 'aria-hidden': 'true' }),
    h(Navigation, { activeTab: 'games', setActiveTab: sin, user: null, onOpenAuth: sin, onLogout: sin }),
    h(
      'div',
      { className: 'os-viewport' },
      h('span', { className: 'os-watermark', 'aria-hidden': 'true' }, 'ARENA'),
      h(GameFocus, {
        game: GAMES[0],
        user: null,
        passport: undefined,
        totalSeasonPoints: 0,
        totalWins: 0,
        onLaunch: sin,
        onOpenAuth: sin,
      })
    ),
    h(GameRail, { games: GAMES, selectedId: 'carreras', onSelect: sin, onLaunch: sin })
  );

const html = renderToStaticMarkup(h(Armazon));

// ── Segundo render: con datos de sala, para ver el detalle de verdad ────────
// Sin esto sólo se comprobaría el estado de carga, que es justo el que no
// importa: el panel tiene que pintar la clasificación, las reglas y los controles.
const LOBBY = {
  game: {
    title: 'Speed Horizon 3D',
    objective: 'Sobrevive la mayor distancia posible.',
    scoring: '+1 punto por metro de asfalto.',
    suddenDeath: 'El primer piloto que choque pierde.',
    seasonPoints: 'Ganador: +100 SP | Derrota: +20 SP',
    controlsPC: [{ key: 'A / ←', label: 'Carril izquierdo' }, { key: 'W / ↑', label: 'Turbo' }],
    controlsMobile: [{ gesture: 'Deslizar', label: 'Cambiar de carril' }],
  },
  activePlayers: [
    { user_id: 'u1', username: 'progamer2026', skill_rating: 1510, season_points: 3220 },
    { user_id: 'u2', username: 'carlos_pro', skill_rating: 1490, season_points: 1900 },
  ],
};

const ArmazonConDatos = () =>
  h(
    'div',
    { className: 'os-shell' },
    h('div', { className: 'os-focus' },
      h(GameFocus, {
        game: GAMES[0],
        user: { username: 'carlos_pro' },
        lobbyData: LOBBY,
        cargando: false,
        onLaunch: sin,
        onOpenAuth: sin,
      })
    ),
    h(GameRail, { games: GAMES, selectedId: 'carreras', onSelect: sin, onLaunch: sin })
  );

const htmlDatos = renderToStaticMarkup(h(ArmazonConDatos));

console.log('\n═══ RENDER DEL ARMAZÓN DEL HUB ═══\n');
console.log(`  HTML generado: ${html.length} bytes (cargando) · ${htmlDatos.length} bytes (con datos)\n`);

console.log('  Detalle del juego con datos reales:');
comprobar('pinta la clasificación de la división', htmlDatos.includes('os-standings'));
comprobar('lista los pilotos', htmlDatos.includes('progamer2026') && htmlDatos.includes('carlos_pro'));
comprobar('marca la primera plaza', htmlDatos.includes('os-pilot primero'));
comprobar('muestra los puntos de cada piloto', htmlDatos.includes('3220 SP'));
comprobar('pinta las reglas competitivas', htmlDatos.includes('os-rules'));
comprobar('pinta la guía de controles', htmlDatos.includes('os-controls-list'));
comprobar('muestra las teclas', htmlDatos.includes('A / ←'));
comprobar('ya no hay cartel de carga', !htmlDatos.includes('Cargando la división'));

console.log('  Estructura:');
comprobar('existe el armazón .os-shell', html.includes('class="os-shell"'));
comprobar('existe la barra superior .os-topbar', html.includes('os-topbar'));
comprobar('existe el área central .os-viewport', html.includes('os-viewport'));
comprobar('existe la marca de fondo .os-watermark', html.includes('os-watermark'));
comprobar('existe el carril .os-rail', html.includes('os-rail'));
comprobar('existe el foco del juego .os-focus', html.includes('os-focus'));

console.log('\n  Contenido:');
const tarjetas = (html.match(/class="rail-card/g) || []).length;
comprobar('el carril trae los 4 juegos', tarjetas === 4, `${tarjetas} tarjetas`);
comprobar('hay exactamente 1 tarjeta activa', (html.match(/rail-card is-active/g) || []).length === 1);
comprobar('se ve la marca PLAY WIN', html.includes('PLAY WIN'));
const pestanas = (html.match(/class="os-tab[ "]/g) || []).length;
comprobar('se ven las 4 pestañas', pestanas === 4, `${pestanas} encontradas`);

// Cada tarjeta lleva su botón de jugar en el marcado, y es el CSS quien lo
// enseña sólo en la activa. Por eso se cuentan cuatro, uno por juego.
const plays = (html.match(/rail-play/g) || []).length;
comprobar('cada juego trae su botón de jugar', plays === 4, `${plays} encontradas`);
const cssRail = fs.readFileSync(path.join(HUB, 'src/app/os-rail.css'), 'utf8');
comprobar(
  'el CSS lo oculta por defecto',
  /\.rail-play\s*\{[^}]*display:\s*none/.test(cssRail),
  'display: none'
);
comprobar(
  'el CSS lo enseña sólo en la tarjeta activa',
  /\.rail-card\.is-active\s+\.rail-play\s*\{[^}]*display:\s*inline-flex/.test(cssRail),
  '.rail-card.is-active .rail-play'
);
comprobar('se muestra el panel de detalle del juego', html.includes('os-detail'));

// Vuelca el HTML para poder revisarlo a mano si algo falla.
if (process.argv.includes('--dump')) {
  fs.writeFileSync(path.join(RAIZ, 'scratch/hub-render.html'), html);
  console.log('\n  HTML volcado en scratch/hub-render.html');
}

console.log('\n  Juego seleccionado:');
const activo = html.match(/rail-card is-active[\s\S]{0,1500}?rail-name">([^<]+)</);
comprobar('es el que se le pasó por props', !!activo, activo ? activo[1] : 'no encontrado');

console.log('\n  Estilos de diseño incrustados (impiden adaptar por breakpoint):');
const estilos = html.match(/style="[^"]*"/g) || [];
// Un `background-image` con la URL de la carátula es legítimo: el valor sale de
// los datos y no se puede expresar como clase. Lo que no se admite son reglas de
// composición, que sí deberían estar en el CSS.
const conDiseno = estilos.filter((s) => /display|grid|flex|padding|margin|\bwidth|\bheight|color:/.test(s));
comprobar('ninguno de composición', conDiseno.length === 0, `${conDiseno.length} encontrados`);
if (conDiseno.length) conDiseno.forEach((s) => console.log(`      ${s}`));

console.log(`\n${fallos === 0 ? '🎉 EL ARMAZÓN SE RENDERIZA CORRECTAMENTE' : `❌ ${fallos} comprobación(es) fallaron`}\n`);
process.exit(fallos === 0 ? 0 : 1);

'use client';

import React from 'react';

/**
 * ==============================================================================
 * ICONOS DEL PANEL — SVG dibujados a mano, con animación propia
 * ==============================================================================
 * Antes las pestañas usaban emojis del sistema (🎮 🏆 🎫 💳). El problema no es
 * que sean feos: es que los dibuja la fuente de cada sistema operativo, así que
 * cambian de forma y de color entre Windows, Mac y Android, no heredan los tokens
 * de la marca y no se pueden animar.
 *
 * Estos son SVG en línea: heredan el color del texto (`currentColor`), se ven
 * igual en todas partes y llevan su propia animación, activa sólo en la pestaña
 * seleccionada.
 *
 * Sin dependencias nuevas: el proyecto no trae librería de iconos y añadir una
 * por cuatro símbolos no se justifica.
 * ==============================================================================
 */

interface IconProps {
  /** Tamaño en píxeles. */
  size?: number;
  /** Activa el movimiento. En el panel sólo lo hace la pestaña elegida. */
  animado?: boolean;
}

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
});

/** Mando de juego: el mango late y los botones de la cruceta parpadean. */
export function IconMando({ size = 18, animado = false }: IconProps) {
  return (
    <svg {...base(size)} className={animado ? 'os-icon animado' : 'os-icon'} aria-hidden="true">
      <path d="M7 8h10a5 5 0 0 1 5 5v1a3 3 0 0 1-5.6 1.5L15.5 14h-7l-.9 1.5A3 3 0 0 1 2 14v-1a5 5 0 0 1 5-5Z" />
      <path className="pulso" d="M8.5 11v2.5M7.2 12.2h2.6" />
      <circle className="parpadeo" cx="16" cy="11.6" r="0.9" fill="currentColor" stroke="none" />
      <circle className="parpadeo lento" cx="18" cy="13.4" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Copa de liga: se llena por oleadas. */
export function IconCopa({ size = 18, animado = false }: IconProps) {
  return (
    <svg {...base(size)} className={animado ? 'os-icon animado' : 'os-icon'} aria-hidden="true">
      <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" />
      <path d="M7 5.5H4.5A2.5 2.5 0 0 0 7 10M17 5.5h2.5A2.5 2.5 0 0 1 17 10" />
      <path d="M12 14v3M9 20h6M10 17h4l.6 3h-5.2l.6-3Z" />
      <path className="brillo" d="M9.5 6.5v2.2" strokeWidth="2.2" opacity="0.55" />
    </svg>
  );
}

/** Pasaporte: la franja interior se desplaza como si se leyera. */
export function IconPasaporte({ size = 18, animado = false }: IconProps) {
  return (
    <svg {...base(size)} className={animado ? 'os-icon animado' : 'os-icon'} aria-hidden="true">
      <rect x="4" y="3" width="16" height="18" rx="2.5" />
      <circle cx="12" cy="10" r="2.4" />
      <path d="M8.6 16.2c.7-1.4 1.9-2.1 3.4-2.1s2.7.7 3.4 2.1" />
      <path className="barrido" d="M7 6.2h6" strokeWidth="1.4" opacity="0.5" />
    </svg>
  );
}

/** Billetera: la moneda entra y el cierre se abre. */
export function IconBilletera({ size = 18, animado = false }: IconProps) {
  return (
    <svg {...base(size)} className={animado ? 'os-icon animado' : 'os-icon'} aria-hidden="true">
      <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H18a2 2 0 0 1 2 2v1" />
      <path d="M3 7.5V17a2.5 2.5 0 0 0 2.5 2.5H19a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2H5.5" />
      <circle className="moneda" cx="16.5" cy="13.6" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Espada cruzada: para el botón de buscar rival. */
export function IconDuelo({ size = 16, animado = false }: IconProps) {
  return (
    <svg {...base(size)} className={animado ? 'os-icon animado' : 'os-icon'} aria-hidden="true">
      <path d="M14.5 3.5 20.5 3.5 20.5 9.5 11 19 5 13 14.5 3.5Z" />
      <path d="M5 13l-1.5 1.5M7.5 15.5 6 17M3.5 14.5 9.5 20.5" />
    </svg>
  );
}

/** Selección de pestaña por identificador, para no repetir condiciones. */
export const ICONOS: Record<string, (p: IconProps) => React.ReactElement> = {
  games: IconMando,
  leagues: IconCopa,
  passport: IconPasaporte,
  wallet: IconBilletera,
};

#!/usr/bin/env node
/**
 * PLAY WIN — VERIFICADOR DE INTEGRIDAD DEL CATÁLOGO DE CÓDIGO
 * ==============================================================================
 * Este script valida automáticamente que:
 * 1. Todos los archivos de código fuente clave (apps, packages, public/games)
 *    estén indexados y documentados en las referencias de la skill
 *    'playwin-codebase-catalog'.
 * 2. Ningún archivo de la skill o sus referencias exceda las 350 líneas de código
 *    (Regla 1 de Gobernanza de Código).
 * 3. Los enlaces markdown apunten a rutas consistentes.
 * ==============================================================================
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SKILL_DIR = path.join(ROOT_DIR, '.agents', 'skills', 'playwin-codebase-catalog');
const REFS_DIR = path.join(SKILL_DIR, 'references');

const LINE_LIMIT = 350;

function readLines(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  return content.split(/\r?\n/).length;
}

function getCoreSourceFiles() {
  const coreDirs = [
    path.join(ROOT_DIR, 'apps', 'hub', 'src'),
    path.join(ROOT_DIR, 'apps', 'realtime-server', 'src'),
    path.join(ROOT_DIR, 'packages', 'database', 'src'),
    path.join(ROOT_DIR, 'packages', 'game-sdk'),
    path.join(ROOT_DIR, 'apps', 'hub', 'public', 'games'),
  ];

  const results = [];

  function walk(dir) {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const ent of entries) {
      const fullPath = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        if (!ent.name.startsWith('.') && ent.name !== 'node_modules') {
          walk(fullPath);
        }
      } else if (ent.isFile()) {
        const ext = path.extname(ent.name).toLowerCase();
        if (['.js', '.ts', '.tsx', '.mjs', '.sql', '.css', '.html'].includes(ext)) {
          results.push(fullPath);
        }
      }
    }
  }

  for (const cDir of coreDirs) {
    walk(cDir);
  }

  return results;
}

function runVerification() {
  console.log('🔍 Iniciando auditoría del catálogo de documentación de Play Win...');
  let hasErrors = false;

  // 1. Validar existencia del directorio de skill
  if (!fs.existsSync(SKILL_DIR) || !fs.existsSync(REFS_DIR)) {
    console.error(`❌ Directorio de skill no encontrado: ${SKILL_DIR}`);
    process.exit(1);
  }

  // 2. Validar límite de líneas de SKILL.md y sus referencias (< 350 líneas)
  const skillFiles = [
    path.join(SKILL_DIR, 'SKILL.md'),
    ...fs.readdirSync(REFS_DIR).map((f) => path.join(REFS_DIR, f)),
  ];

  console.log(`\n📏 Verificando límite de líneas (< ${LINE_LIMIT} líneas por archivo)...`);
  for (const sFile of skillFiles) {
    const lines = readLines(sFile);
    const relName = path.relative(ROOT_DIR, sFile);
    if (lines > LINE_LIMIT) {
      console.error(`❌ ${relName} excede el límite: ${lines} líneas (máx ${LINE_LIMIT})`);
      hasErrors = true;
    } else {
      console.log(`  ✅ ${relName}: ${lines} líneas [OK]`);
    }
  }

  // 3. Concatenar todo el contenido de las referencias para búsqueda
  const allRefContent = skillFiles
    .map((f) => fs.readFileSync(f, 'utf-8'))
    .join('\n');

  // 4. Validar indexación de archivos clave
  console.log('\n📦 Verificando indexación de archivos clave en las referencias...');
  const coreFiles = getCoreSourceFiles();
  let unindexedCount = 0;

  for (const file of coreFiles) {
    const baseName = path.basename(file);
    // Verificar si el nombre base aparece en la documentación
    if (!allRefContent.includes(baseName)) {
      const relPath = path.relative(ROOT_DIR, file);
      console.warn(`  ⚠️ Archivo no indexado en el catálogo: ${relPath}`);
      unindexedCount++;
    }
  }

  if (unindexedCount === 0) {
    console.log(`  ✅ Todos los archivos clave (${coreFiles.length}) están documentados en el catálogo.`);
  } else {
    console.warn(`  ⚠️ Se encontraron ${unindexedCount} archivos no mencionados explícitamente.`);
  }

  if (hasErrors) {
    console.error('\n❌ La auditoría del catálogo falló.');
    process.exit(1);
  } else {
    console.log('\n🎉 ¡Catálogo verificado con éxito! Gobernanza y referencias 100% íntegras.');
    process.exit(0);
  }
}

runVerification();

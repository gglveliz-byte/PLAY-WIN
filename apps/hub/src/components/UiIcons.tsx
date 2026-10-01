'use client';

import React from 'react';

/**
 * ==============================================================================
 * ICONOS DE INTERFAZ — acciones y adornos, en SVG
 * ==============================================================================
 * Los símbolos de texto y los emojis del sistema tenían el mismo problema que en
 * las pestañas: los dibuja la fuente de cada equipo, así que cambian de forma y de
 * grosor entre Windows, Mac y Android, y no heredan el color de la marca.
 *
 * Estos heredan `currentColor`, así que se tiñen solos según el botón donde van.
 * ==============================================================================
 */

interface UiIconProps {
  size?: number;
  /** Grosor del trazo. Los iconos pequeños piden algo más para no verse débiles. */
  grosor?: number;
}

const marco = (size: number, grosor: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: grosor,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
});

/** Cruz de cerrar. */
export function IconCerrar({ size = 14, grosor = 2.2 }: UiIconProps) {
  return (
    <svg {...marco(size, grosor)}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

/** Flecha hacia delante: para avanzar, entrar o jugar. */
export function IconFlecha({ size = 14, grosor = 2.2 }: UiIconProps) {
  return (
    <svg {...marco(size, grosor)}>
      <path d="M5 12h13M13 6l6 6-6 6" />
    </svg>
  );
}

/** Flecha de retorno: para volver atrás. */
export function IconVolver({ size = 14, grosor = 2.2 }: UiIconProps) {
  return (
    <svg {...marco(size, grosor)}>
      <path d="M19 12H6M11 6l-6 6 6 6" />
    </svg>
  );
}

/** Recarga: circular con punta. */
export function IconRecargar({ size = 14, grosor = 2 }: UiIconProps) {
  return (
    <svg {...marco(size, grosor)}>
      <path d="M20 11a8 8 0 1 0-2.3 5.7" />
      <path d="M20 5v6h-6" />
    </svg>
  );
}

/** Trofeo pequeño: marca las posiciones de premio en una tabla. */
export function IconTrofeo({ size = 13, grosor = 1.9 }: UiIconProps) {
  return (
    <svg {...marco(size, grosor)}>
      <path d="M8 4h8v4.5a4 4 0 0 1-8 0V4Z" />
      <path d="M8 5.5H6a2 2 0 0 0 2 4M16 5.5h2a2 2 0 0 1-2 4M12 12.5V16M9.5 19h5" />
    </svg>
  );
}

/** Persona: cabecera de perfil. */
export function IconPerfil({ size = 14, grosor = 2 }: UiIconProps) {
  return (
    <svg {...marco(size, grosor)}>
      <circle cx="12" cy="8.5" r="3.4" />
      <path d="M5.5 19.5c.9-3.2 3.4-4.8 6.5-4.8s5.6 1.6 6.5 4.8" />
    </svg>
  );
}

/** Reloj: cuenta atrás de temporada. */
export function IconReloj({ size = 13, grosor = 2 }: UiIconProps) {
  return (
    <svg {...marco(size, grosor)}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  );
}

/** Escudo: división o rango. */
export function IconEscudo({ size = 13, grosor = 1.9 }: UiIconProps) {
  return (
    <svg {...marco(size, grosor)}>
      <path d="M12 3.5 19 6v5.5c0 4.2-2.8 7.4-7 9-4.2-1.6-7-4.8-7-9V6l7-2.5Z" />
    </svg>
  );
}

/** Rayo: energía, velocidad, puntuación alta. */
export function IconRayo({ size = 13, grosor = 1.9 }: UiIconProps) {
  return (
    <svg {...marco(size, grosor)}>
      <path d="M13.5 3 6 13h5l-1 8 7.5-10h-5l1-8Z" />
    </svg>
  );
}

/** Moneda: saldo y premios. */
export function IconMoneda({ size = 13, grosor = 1.9 }: UiIconProps) {
  return (
    <svg {...marco(size, grosor)}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5v9M9.8 9.6h3.4a1.8 1.8 0 0 1 0 3.6H9.8h3.9" />
    </svg>
  );
}

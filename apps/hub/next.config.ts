import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // `pg` es un paquete de servidor: no debe empaquetarse en el bundle de Node.
  serverExternalPackages: ['pg'],

  // Permite acceso en red local (móviles/tablets) durante desarrollo
  allowedDevOrigins: [
    'localhost',
    '127.0.0.1',
    '192.168.0.35',
    '192.168.0.*',
  ],

  // Permite compilar a un directorio alternativo (verificación sin tocar .next).
  // Uso: NEXT_DIST_DIR=.next-verify npx next build
  distDir: process.env.NEXT_DIST_DIR || '.next',
};

export default nextConfig;

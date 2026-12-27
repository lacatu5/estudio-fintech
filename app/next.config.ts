import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // Las secciones antiguas ahora viven en Hoy y en cada asignatura
  redirects: async () => ([
    ["/lecciones", "/asignaturas/cpp?ver=lecciones"], ["/laboratorio", "/asignaturas/cpp?ver=codigo"], ["/diapositivas", "/asignaturas/cpp"],
    ["/simulacros", "/"], ["/progreso", "/"], ["/plan", "/"],
  ].map(([source, destination]) => ({ source, destination, permanent: false }))),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

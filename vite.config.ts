import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { VitePWA } from "vite-plugin-pwa";

// O vite-plugin-pwa injeta o manifest da app em TODOS os HTML; o módulo tem o seu próprio manifest.
const semManifestDaApp = (): Plugin => ({
  name: "obra-certa:orcamentos-sem-manifest-da-app",
  apply: "build",
  enforce: "post",
  // O link é injetado depois dos hooks de HTML, por isso limpa-se no bundle final.
  generateBundle(_opts, bundle) {
    for (const nome of ["orcamentos.html", "orcamentos-extras.html"]) {
      const pagina = bundle[nome];
      if (pagina && pagina.type === "asset" && typeof pagina.source === "string") {
        pagina.source = pagina.source.replace(/<link rel="manifest" href="\/manifest\.webmanifest"\s*\/?>/g, "");
      }
    }
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  build: {
    // Entradas HTML: a app (index.html), o módulo de orçamentos (orcamentos.html) e a página estática dos extras.
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, "index.html"),
        orcamentos: path.resolve(__dirname, "orcamentos.html"),
        extras: path.resolve(__dirname, "orcamentos-extras.html"),
      },
    },
  },
  plugins: [
    react(),
    mode === "development" && componentTagger(),
    VitePWA({
      registerType: "autoUpdate",
      // Sem auto-injeção: o registo do SW é feito em src/main.tsx, só para a app principal
      // (a injeção automática poria o SW da app também em orcamentos.html).
      injectRegister: false,
      includeAssets: ["favicon.png", "favicon.ico", "robots.txt"],
      manifest: {
        name: "Obra Certa - Gestão de Obras Descomplicada",
        short_name: "Obra Certa",
        description: "App de gestão de obras descomplicada",
        theme_color: "#f97316",
        background_color: "#faf8f5",
        display: "standalone",
        orientation: "portrait",
        scope: "/",
        start_url: "/",
        icons: [
          {
            src: "/icon-192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/icon-512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "/icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
        // /orcamentos é outra página: o SW da app não a pré-guarda nem a serve como fallback.
        globIgnores: ["**/orcamentos.html", "**/orcamentos-extras.html"],
        navigateFallbackDenylist: [/^\/orcamentos/, /^\/api\//, /^\/o\//],
        // Garante que o usuário receba o bundle novo rapidamente (evita ficar preso em uma versão antiga do app).
        // Isso é especialmente importante quando há correções de lógica (como datas) e o app está instalado como PWA.
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        // Aumentar limite de tamanho de arquivo para cache (3MB)
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/.*\.supabase\.co\/.*/i,
            handler: "NetworkFirst",
            options: {
              cacheName: "supabase-cache",
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24, // 24 hours
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
    semManifestDaApp(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));

import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import fs from "fs";
import path from "path";

/**
 * After the build, puts the PHP backend next to the website in dist/,
 * so dist/ is exactly what goes into public_html on the server.
 */
function copyBackend(): Plugin {
  return {
    name: "copy-backend",
    apply: "build",
    closeBundle() {
      const from = path.resolve(__dirname, "backend");
      const to = path.resolve(__dirname, "dist/backend");
      fs.cpSync(from, to, {
        recursive: true,
        // Private data never goes into the website folder: it lives in yado-private.
        filter: (src) => !/[\\/]backend[\\/](uploads|logins|config(\.example)?\.php|.*\.(sql|sqlite))($|[\\/])/.test(src),
      });
      fs.copyFileSync(path.resolve(__dirname, "src/data/defaults.json"), path.join(to, "seed.json"));
    },
  };
}

export default defineConfig({
  server: {
    host: "::",
    port: 8080,
    // For local work: php -S localhost:8000 in the project folder
    proxy: { "/backend": "http://localhost:8000" },
  },
  plugins: [react(), copyBackend()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: { react: ["react", "react-dom", "react-router-dom"] },
      },
    },
  },
});

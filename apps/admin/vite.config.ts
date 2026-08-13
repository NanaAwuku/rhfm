import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  base: process.env.ADMIN_BASE ?? "/",

  plugins: [tailwindcss(), reactRouter()],

  resolve: {
    tsconfigPaths: true,
  },

  ssr: {
    noExternal: ["@rhfm/api", "@rhfm/ui"],
  },

  server: {
    port: 5174,
  },
});

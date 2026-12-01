import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const api = "http://localhost:4000";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Allow importing ../shared (types shared with the server)
    fs: { allow: [".."] },
    proxy: { "/api": api, "/uploads": api },
  },
});

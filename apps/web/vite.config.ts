import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  // 開発中は /api をローカルの API へ中継する。同一オリジンになるので CORS の設定が要らない。
  server: { proxy: { "/api": "http://localhost:7071" } },
});

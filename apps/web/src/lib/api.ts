import { Configuration, DefaultApi } from "@todo/api-client";

// 空文字なら同一オリジン（ローカルでは Vite のプロキシ経由）
export const api = new DefaultApi(
  new Configuration({ basePath: import.meta.env.VITE_API_BASE_URL ?? "" }),
);

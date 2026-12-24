import { OpenAPIHono } from "@hono/zod-openapi";
import { bodyLimit } from "hono/body-limit";
import type { TodoRepository } from "./repositories/types";
import { createTodoRoutes } from "./routes/todos";

// OpenAPI Generator が扱いやすいように 3.0 系で出力する
export const openApiConfig = {
  openapi: "3.0.3",
  info: { title: "Todo API", version: "1.0.0" },
};

/**
 * API 本体を組み立てる。保存先を引数で受け取るため、
 * ローカル（メモリ）、Azure（Cosmos DB）、テストで同じコードを使える。
 */
export function createApp(repository: TodoRepository) {
  const app = new OpenAPIHono();

  // 認証のない公開 API なので、大きすぎる本文は読み込む前に拒否する
  app.use(
    bodyLimit({
      maxSize: 4 * 1024,
      onError: (c) => c.json({ message: "リクエストが大きすぎます" }, 413),
    }),
  );
  app.route("/", createTodoRoutes(repository));

  return app;
}

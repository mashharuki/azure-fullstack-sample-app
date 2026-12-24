import { OpenAPIHono } from "@hono/zod-openapi";
import { bodyLimit } from "hono/body-limit";
import type { TodoRepository } from "./repositories/types";
import { createTodoRoutes } from "./routes/todos";

export const openApiConfig = {
  openapi: "3.0.3",
  info: { title: "Todo API", version: "1.0.0" },
};

export function createApp(repository: TodoRepository) {
  const app = new OpenAPIHono();

  app.use(
    bodyLimit({
      maxSize: 4 * 1024,
      onError: (c) => c.json({ message: "リクエストが大きすぎます" }, 413),
    }),
  );
  app.route("/", createTodoRoutes(repository));

  return app;
}

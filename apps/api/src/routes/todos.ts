import { createRoute, OpenAPIHono, z } from "@hono/zod-openapi";
import { createTodoSchema, todoSchema, updateTodoSchema } from "@todo/schema";
import type { TodoRepository } from "../repositories/types";

const Todo = todoSchema.openapi("Todo");
const CreateTodo = createTodoSchema.openapi("CreateTodo");
const UpdateTodo = updateTodoSchema.openapi("UpdateTodo");
const ErrorBody = z.object({ message: z.string() }).openapi("Error");

const params = z.object({ id: z.uuid() });
const json = <T extends z.ZodType>(schema: T, description: string) => ({
  description,
  content: { "application/json": { schema } },
});
const body = <T extends z.ZodType>(schema: T) => ({
  required: true,
  content: { "application/json": { schema } },
});
const badRequest = json(ErrorBody, "入力が不正");
const notFound = json(ErrorBody, "Todo がない");

const routes = {
  list: createRoute({
    method: "get",
    path: "/api/todos",
    operationId: "listTodos",
    responses: { 200: json(z.array(Todo), "一覧") },
  }),
  create: createRoute({
    method: "post",
    path: "/api/todos",
    operationId: "createTodo",
    request: { body: body(CreateTodo) },
    responses: { 201: json(Todo, "作成した Todo"), 400: badRequest },
  }),
  get: createRoute({
    method: "get",
    path: "/api/todos/{id}",
    operationId: "getTodo",
    request: { params },
    responses: { 200: json(Todo, "Todo"), 400: badRequest, 404: notFound },
  }),
  update: createRoute({
    method: "patch",
    path: "/api/todos/{id}",
    operationId: "updateTodo",
    request: { params, body: body(UpdateTodo) },
    responses: { 200: json(Todo, "更新後の Todo"), 400: badRequest, 404: notFound },
  }),
  delete: createRoute({
    method: "delete",
    path: "/api/todos/{id}",
    operationId: "deleteTodo",
    request: { params },
    responses: { 204: { description: "削除した" }, 400: badRequest, 404: notFound },
  }),
};

export function createTodoRoutes(repository: TodoRepository) {
  const app = new OpenAPIHono({
    defaultHook: (result, c) => {
      if (!result.success) {
        return c.json({ message: result.error.issues.map((i) => i.message).join(", ") }, 400);
      }
    },
  });
  const missing = { message: "Todo が見つかりません" };

  app.openapi(routes.list, async (c) => c.json(await repository.list(), 200));
  app.openapi(routes.create, async (c) =>
    c.json(await repository.create(c.req.valid("json")), 201),
  );
  app.openapi(routes.get, async (c) => {
    const todo = await repository.get(c.req.valid("param").id);
    return todo ? c.json(todo, 200) : c.json(missing, 404);
  });
  app.openapi(routes.update, async (c) => {
    const todo = await repository.update(c.req.valid("param").id, c.req.valid("json"));
    return todo ? c.json(todo, 200) : c.json(missing, 404);
  });
  app.openapi(routes.delete, async (c) => {
    const deleted = await repository.delete(c.req.valid("param").id);
    return deleted ? c.body(null, 204) : c.json(missing, 404);
  });

  return app;
}

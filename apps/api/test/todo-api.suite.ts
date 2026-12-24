import type { Todo } from "@todo/schema";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import type { TodoRepository } from "../src/repositories/types";

const unknownId = "00000000-0000-4000-8000-000000000000";

type Target = {
  name: string;
  createRepository: () => TodoRepository | Promise<TodoRepository>;
  skip?: boolean;
};

/** 保存先の実装ごとに、同じ API の振る舞いを確認する */
export function describeTodoApi({ name, createRepository, skip = false }: Target) {
  describe.skipIf(skip)(`Todo API (${name})`, () => {
    const setup = async () => {
      const app = createApp(await createRepository());
      const send = (method: string, path: string, body?: unknown) =>
        app.request(path, {
          method,
          headers: { "content-type": "application/json" },
          body: body === undefined ? undefined : JSON.stringify(body),
        });
      const create = async (title: string) =>
        (await (await send("POST", "/api/todos", { title })).json()) as Todo;
      return { send, create };
    };

    it("作成、取得、更新、削除ができる", async () => {
      const { send, create } = await setup();
      const todo = await create("  牛乳を買う ");
      expect(todo).toMatchObject({ title: "牛乳を買う", completed: false });

      expect(await (await send("GET", "/api/todos")).json()).toEqual([todo]);

      const updated = await send("PATCH", `/api/todos/${todo.id}`, { completed: true });
      expect(await updated.json()).toEqual({ ...todo, completed: true });

      expect((await send("DELETE", `/api/todos/${todo.id}`)).status).toBe(204);
      expect((await send("GET", `/api/todos/${todo.id}`)).status).toBe(404);
    });

    it.each([
      ["POST", "/api/todos", { title: "  " }],
      ["POST", "/api/todos", { title: "a".repeat(101) }],
      ["PATCH", `/api/todos/${unknownId}`, {}],
      ["GET", "/api/todos/not-a-uuid", undefined],
    ])("不正な入力は 400: %s %s", async (method, path, body) => {
      expect((await (await setup()).send(method, path, body)).status).toBe(400);
    });

    it.each([
      ["GET", undefined],
      ["PATCH", { completed: true }],
      ["DELETE", undefined],
    ])("存在しない Todo は 404: %s", async (method, body) => {
      expect((await (await setup()).send(method, `/api/todos/${unknownId}`, body)).status).toBe(
        404,
      );
    });

    it("大きすぎる本文は 413", async () => {
      const response = await (await setup()).send("POST", "/api/todos", {
        title: "a".repeat(5000),
      });
      expect(response.status).toBe(413);
    });
  });
}

import type { Todo } from "@todo/schema";
import { newTodo, type TodoRepository } from "./types";

/** ローカル開発とテスト用。プロセスを終了するとデータは消える。 */
export function createMemoryRepository(): TodoRepository {
  const todos = new Map<string, Todo>();
  return {
    async list() {
      // Map は追加順を保つので、逆順にすると新しい順になる
      return [...todos.values()].reverse();
    },
    async get(id) {
      return todos.get(id) ?? null;
    },
    async create(input) {
      const todo = newTodo(input);
      todos.set(todo.id, todo);
      return todo;
    },
    async update(id, input) {
      const current = todos.get(id);
      if (!current) return null;
      const next = { ...current, ...input };
      todos.set(id, next);
      return next;
    },
    async delete(id) {
      return todos.delete(id);
    },
  };
}

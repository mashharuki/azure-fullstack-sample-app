import type { CreateTodo, Todo, UpdateTodo } from "@todo/schema";

/**
 * 保存先の差し替え口。実装はメモリ版（このフォルダ）と Cosmos DB 版（apps/functions）。
 * 対象がないとき get と update は null、delete は false を返す。
 */
export interface TodoRepository {
  list(): Promise<Todo[]>;
  get(id: string): Promise<Todo | null>;
  create(input: CreateTodo): Promise<Todo>;
  update(id: string, input: UpdateTodo): Promise<Todo | null>;
  delete(id: string): Promise<boolean>;
}

// id と作成日時の決め方を、どの実装でもそろえる
export function newTodo(input: CreateTodo): Todo {
  return {
    id: crypto.randomUUID(),
    title: input.title,
    completed: false,
    createdAt: new Date().toISOString(),
  };
}

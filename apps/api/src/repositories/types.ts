import type { CreateTodo, Todo, UpdateTodo } from "@todo/schema";

export interface TodoRepository {
  list(): Promise<Todo[]>;
  get(id: string): Promise<Todo | null>;
  create(input: CreateTodo): Promise<Todo>;
  update(id: string, input: UpdateTodo): Promise<Todo | null>;
  delete(id: string): Promise<boolean>;
}

export function newTodo(input: CreateTodo): Todo {
  return {
    id: crypto.randomUUID(),
    title: input.title,
    completed: false,
    createdAt: new Date().toISOString(),
  };
}

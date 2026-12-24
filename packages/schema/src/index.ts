import { z } from "zod";

// このファイルが型と入力検証の唯一の定義元。API、画面、OpenAPI 定義はすべてここから派生する。
// 前後の空白を除いてから長さを数えるので、空白だけのタイトルは弾かれる。
export const todoTitleSchema = z.string().trim().min(1).max(100);

// 保存され、API が返す Todo の形
export const todoSchema = z.object({
  id: z.uuid(),
  title: todoTitleSchema,
  completed: z.boolean(),
  createdAt: z.iso.datetime(),
});

// 作成時に受け取るのはタイトルだけ。id などはサーバーが決める。
export const createTodoSchema = z.object({ title: todoTitleSchema });

// 部分更新。空の {} は意味がないのでエラーにする。
export const updateTodoSchema = z
  .object({ title: todoTitleSchema.optional(), completed: z.boolean().optional() })
  .refine((value) => value.title !== undefined || value.completed !== undefined, {
    message: "title か completed のどちらかが必要です",
  });

export type Todo = z.infer<typeof todoSchema>;
export type CreateTodo = z.infer<typeof createTodoSchema>;
export type UpdateTodo = z.infer<typeof updateTodoSchema>;

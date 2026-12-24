import { z } from "zod";

export const todoTitleSchema = z.string().trim().min(1).max(100);

export const todoSchema = z.object({
  id: z.uuid(),
  title: todoTitleSchema,
  completed: z.boolean(),
  createdAt: z.iso.datetime(),
});

export const createTodoSchema = z.object({ title: todoTitleSchema });

export const updateTodoSchema = z
  .object({ title: todoTitleSchema.optional(), completed: z.boolean().optional() })
  .refine((value) => value.title !== undefined || value.completed !== undefined, {
    message: "title か completed のどちらかが必要です",
  });

export type Todo = z.infer<typeof todoSchema>;
export type CreateTodo = z.infer<typeof createTodoSchema>;
export type UpdateTodo = z.infer<typeof updateTodoSchema>;

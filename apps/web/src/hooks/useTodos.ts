import type { Todo } from "@todo/api-client";
import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";

/** Todo の状態と操作をまとめたフック。画面の部品は API を直接呼ばない。 */
export function useTodos() {
  // null は「まだ読み込んでいない」。空配列（0件）と区別する。
  const [todos, setTodos] = useState<Todo[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // 変更のたびに一覧を取り直し、画面とサーバーの状態をそろえる
  const run = useCallback(async (mutate?: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await mutate?.();
      setTodos(await api.listTodos());
      return true;
    } catch {
      setError("通信に失敗しました。時間をおいて再度お試しください。");
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  // 最初の表示で一覧を読み込む
  useEffect(() => {
    void run();
  }, [run]);

  return {
    todos,
    error,
    busy,
    reload: () => run(),
    add: (title: string) => run(() => api.createTodo({ createTodo: { title } })),
    update: (id: string, updateTodo: { title?: string; completed?: boolean }) =>
      run(() => api.updateTodo({ id, updateTodo })),
    remove: (id: string) => run(() => api.deleteTodo({ id })),
  };
}

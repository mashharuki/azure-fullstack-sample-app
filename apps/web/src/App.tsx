import { Heading, Stack, Text, Wrapper } from "lism-css/react";
import { TitleForm } from "./components/TitleForm";
import { TodoItem } from "./components/TodoItem";
import { useTodos } from "./hooks/useTodos";

/** 画面全体。状態は useTodos が持ち、ここは表示の組み立てだけを行う。 */
export function App() {
  const actions = useTodos();
  const { todos, error, busy } = actions;

  return (
    <Wrapper contentSize="s" p="30">
      <Stack as="main" g="20">
        <Heading level="1" fz="2xl">
          Todo
        </Heading>
        <TitleForm label="新しい Todo" submitLabel="追加" disabled={busy} onSubmit={actions.add} />
        {error && (
          <Text role="alert" c="red">
            {error}{" "}
            <button type="button" onClick={actions.reload}>
              再読み込み
            </button>
          </Text>
        )}
        {todos === null && !error && <Text>読み込み中…</Text>}
        {todos?.length === 0 && <Text>Todo はまだありません。</Text>}
        <Stack as="ul" g="10" p="0">
          {todos?.map((todo) => (
            <TodoItem key={todo.id} todo={todo} actions={actions} />
          ))}
        </Stack>
      </Stack>
    </Wrapper>
  );
}

import type { Todo } from "@todo/api-client";
import { Box, Flex, Text } from "lism-css/react";
import { useState } from "react";
import type { useTodos } from "../hooks/useTodos";
import { TitleForm } from "./TitleForm";

type Props = { todo: Todo; actions: ReturnType<typeof useTodos> };

/** Todo 1件分。表示モードと編集モードを切り替える。 */
export function TodoItem({ todo, actions }: Props) {
  const [editing, setEditing] = useState(false);

  return (
    <Box as="li" bd p="15" bdrs="20">
      {editing ? (
        <TitleForm
          label="タイトルを編集"
          submitLabel="保存"
          initialTitle={todo.title}
          disabled={actions.busy}
          onSubmit={async (title) => {
            const saved = await actions.update(todo.id, { title });
            if (saved) setEditing(false);
            return saved;
          }}
        >
          <button type="button" onClick={() => setEditing(false)}>
            取消
          </button>
        </TitleForm>
      ) : (
        <Flex g="10" ai="center">
          <input
            type="checkbox"
            aria-label={`${todo.title} を完了にする`}
            checked={todo.completed}
            disabled={actions.busy}
            onChange={(e) => actions.update(todo.id, { completed: e.target.checked })}
          />
          <Text fx="1" td={todo.completed ? "line-through" : "none"}>
            {todo.title}
          </Text>
          <button type="button" disabled={actions.busy} onClick={() => setEditing(true)}>
            編集
          </button>
          <button type="button" disabled={actions.busy} onClick={() => actions.remove(todo.id)}>
            削除
          </button>
        </Flex>
      )}
    </Box>
  );
}

import { todoTitleSchema } from "@todo/schema";
import { Flex } from "lism-css/react";
import { type FormEvent, type ReactNode, useState } from "react";

// 新規追加と編集で共用するフォーム。initialTitle があれば編集。
type Props = {
  label: string;
  submitLabel: string;
  initialTitle?: string;
  disabled: boolean;
  onSubmit: (title: string) => Promise<boolean>;
  children?: ReactNode;
};

export function TitleForm(props: Props) {
  const [title, setTitle] = useState(props.initialTitle ?? "");
  // API と同じ zod 定義で検証する（最終的な検証はサーバー側で行う）
  const parsed = todoTitleSchema.safeParse(title);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!parsed.success || props.disabled) return;
    // 新規追加は送信と同時に欄を空け、次の入力を受け付ける。編集は今の値を見せたままにする。
    const isNew = props.initialTitle === undefined;
    if (isNew) setTitle("");
    const saved = await props.onSubmit(parsed.data);
    // 失敗したら入力を戻す（次の入力が始まっていれば上書きしない）
    if (!saved && isNew) setTitle((current) => current || title);
  };

  return (
    <form onSubmit={submit}>
      <Flex g="10" ai="center">
        <input
          type="text"
          className="-fx:1"
          aria-label={props.label}
          placeholder={props.label}
          maxLength={100}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button type="submit" disabled={props.disabled || !parsed.success}>
          {props.submitLabel}
        </button>
        {props.children}
      </Flex>
    </form>
  );
}

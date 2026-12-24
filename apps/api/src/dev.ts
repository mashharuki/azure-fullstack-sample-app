import { serve } from "@hono/node-server";
import { createApp } from "./app";
import { createMemoryRepository } from "./repositories/memory";

// ローカル開発はメモリ保存。Azure のリソースがなくても動く。
serve({ fetch: createApp(createMemoryRepository()).fetch, port: 7071 }, (info) => {
  console.log(`API: http://localhost:${info.port}/api/todos`);
});

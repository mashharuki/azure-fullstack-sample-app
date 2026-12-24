import { type Container, ErrorResponse, type PatchOperation } from "@azure/cosmos";
import { newTodo, type TodoRepository } from "@todo/api/repository";
import { type Todo, todoSchema } from "@todo/schema";

// SDK の例外のうち「対象がない」だけを判別する。それ以外の失敗は握りつぶさない。
const isNotFound = (error: unknown) => error instanceof ErrorResponse && error.code === 404;

// Cosmos DB はシステム項目（_etag など）を付けて返すので、境界でドメイン型に絞る。
const toTodo = (resource: unknown): Todo => todoSchema.parse(resource);

async function nullIfNotFound<T>(operation: () => Promise<T>): Promise<T | null> {
  try {
    return await operation();
  } catch (error) {
    if (isNotFound(error)) return null;
    throw error;
  }
}

/** パーティションキーは /id */
export function createCosmosRepository(container: Container): TodoRepository {
  return {
    // 全件取得はパーティションをまたぐクエリになる。件数が少ないサンプルなので許容する。
    async list() {
      const { resources } = await container.items
        .query("SELECT * FROM c ORDER BY c.createdAt DESC")
        .fetchAll();
      return resources.map(toTodo);
    },
    async get(id) {
      // read() は 404 でも例外を投げず、resource が undefined になる
      const { resource } = await container.item(id, id).read();
      return resource ? toTodo(resource) : null;
    },
    async create(input) {
      const { resource } = await container.items.create(newTodo(input));
      return toTodo(resource);
    },
    async update(id, input) {
      // patch はサーバー側で適用されるため、読み込んでから上書きする競合が起きない
      const operations: PatchOperation[] = Object.entries(input).map(([key, value]) => ({
        op: "set",
        path: `/${key}`,
        value,
      }));
      return nullIfNotFound(async () => {
        const { resource } = await container.item(id, id).patch(operations);
        return toTodo(resource);
      });
    },
    // item(id, パーティションキー)。キーが /id なので両方に id を渡す。
    async delete(id) {
      const deleted = await nullIfNotFound(() => container.item(id, id).delete());
      return deleted !== null;
    },
  };
}

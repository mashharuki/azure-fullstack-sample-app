import { type Container, ErrorResponse, type PatchOperation } from "@azure/cosmos";
import { newTodo, type TodoRepository } from "@todo/api/repository";
import { type Todo, todoSchema } from "@todo/schema";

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
    async delete(id) {
      const deleted = await nullIfNotFound(() => container.item(id, id).delete());
      return deleted !== null;
    },
  };
}

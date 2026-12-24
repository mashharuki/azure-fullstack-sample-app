import { z } from "zod";

// 値は Terraform が Function App のアプリ設定（Lambda の環境変数に相当）に入れる。
// 不足していれば起動時に失敗させ、原因が分かるようにする。
const cosmosEnvSchema = z.object({
  COSMOS_ENDPOINT: z.url(),
  COSMOS_DATABASE: z.string().min(1),
  COSMOS_CONTAINER: z.string().min(1),
});

export const readCosmosEnv = (source: NodeJS.ProcessEnv) => cosmosEnvSchema.parse(source);

import { z } from "zod";

const cosmosEnvSchema = z.object({
  COSMOS_ENDPOINT: z.url(),
  COSMOS_DATABASE: z.string().min(1),
  COSMOS_CONTAINER: z.string().min(1),
});

export const readCosmosEnv = (source: NodeJS.ProcessEnv) => cosmosEnvSchema.parse(source);

import { CosmosClient } from "@azure/cosmos";
import { app as functions, type HttpRequest } from "@azure/functions";
import { DefaultAzureCredential } from "@azure/identity";
import { createApp } from "@todo/api";
import { createCosmosRepository } from "./cosmos-repository";
import { readCosmosEnv } from "./env";

// 関数の外で作った値は、同じインスタンスが生きている間は再利用される（Lambda と同じ）
const env = readCosmosEnv(process.env);
// DefaultAzureCredential は AWS SDK の認証情報チェーンに相当する。
// Azure 上ではマネージド ID（IAM ロールに相当）が使われるので、キーは持たない。
const client = new CosmosClient({
  endpoint: env.COSMOS_ENDPOINT,
  aadCredentials: new DefaultAzureCredential(),
});
const app = createApp(
  createCosmosRepository(client.database(env.COSMOS_DATABASE).container(env.COSMOS_CONTAINER)),
);

// Azure Functions のリクエストは Web 標準の Request ではないため、Hono に渡せる形へ変換する
async function toFetchRequest(request: HttpRequest): Promise<Request> {
  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  return new Request(request.url, {
    method: request.method,
    headers: new Headers([...request.headers.entries()]),
    body: hasBody ? await request.arrayBuffer() : null,
  });
}

// ルーティングは Hono に任せるため、全パスを1つの関数で受ける。
// CORS は Function App 側（Terraform の site_config.cors）で処理する。
functions.http("api", {
  route: "{*path}",
  methods: ["GET", "POST", "PATCH", "DELETE"],
  // 関数キーなしで呼べる。Lambda の関数 URL で認証タイプを NONE にするのに近い。
  authLevel: "anonymous",
  handler: async (request) => {
    const response = await app.fetch(await toFetchRequest(request));
    return {
      status: response.status,
      headers: Object.fromEntries(response.headers),
      body: response.status === 204 ? undefined : await response.arrayBuffer(),
    };
  },
});

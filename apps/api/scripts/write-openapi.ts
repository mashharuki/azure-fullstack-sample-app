import { createApp, openApiConfig } from "../src/app";
import { createMemoryRepository } from "../src/repositories/memory";

// 中間形式の JSON を標準出力に書く。YAML への変換は scripts/generate-client.sh が行う。
const document = createApp(createMemoryRepository()).getOpenAPIDocument(openApiConfig);
process.stdout.write(`${JSON.stringify(document, null, 2)}\n`);

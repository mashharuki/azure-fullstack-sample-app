#!/usr/bin/env bash
# zod → packages/api-client/openapi.yaml → TypeScript クライアント。
# OpenAPI Generator は Docker で実行する（Java 不要）。
set -euo pipefail
cd "$(dirname "$0")/.."

# Docker から読めるように、中間ファイルはリポジトリ内に置いて終了時に消す
spec_json=packages/api-client/.openapi.tmp.json
trap 'rm -f "$spec_json"' EXIT
pnpm --silent --filter @todo/api openapi >"$spec_json"

generate() {
  docker run --rm --user "$(id -u):$(id -g)" -v "$PWD:/local" \
    openapitools/openapi-generator-cli:v7.28.0 generate "$@"
}

generate -g openapi-yaml -i "/local/$spec_json" -o /local/packages/api-client \
  --additional-properties outputFile=openapi.yaml \
  --global-property supportingFiles=openapi.yaml

rm -rf packages/api-client/src
generate -g typescript-fetch -i /local/packages/api-client/openapi.yaml \
  -o /local/packages/api-client/src \
  --global-property apiTests=false,modelTests=false,apiDocs=false,modelDocs=false
# YAML 変換時のメタデータは使わない
rm -rf packages/api-client/.openapi-generator

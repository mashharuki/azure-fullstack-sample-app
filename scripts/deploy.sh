#!/usr/bin/env bash
# インフラ作成 → API 配置 → フロントエンド配置をまとめて実行する。
set -euo pipefail
cd "$(dirname "$0")/.."

for command in az terraform pnpm zip; do
  command -v "$command" >/dev/null || { echo "$command が見つかりません" >&2; exit 1; }
done
ARM_SUBSCRIPTION_ID="${ARM_SUBSCRIPTION_ID:-$(az account show --query id --output tsv)}"
export ARM_SUBSCRIPTION_ID

pnpm install --frozen-lockfile
pnpm build

terraform -chdir=infra init
terraform -chdir=infra apply
output() { terraform -chdir=infra output -raw "$1"; }

package="$PWD/apps/functions/dist/api.zip"
rm -f "$package"
(cd apps/functions/dist/app && zip -qr "$package" .)

# 作成直後はマネージド ID のロール割り当てが反映されるまで失敗することがある
for attempt in 1 2 3 4 5; do
  if az functionapp deployment source config-zip \
    --resource-group "$(output resource_group_name)" \
    --name "$(output function_app_name)" \
    --src "$package" --output none; then
    break
  fi
  [ "$attempt" -eq 5 ] && { echo "API の配置に失敗しました" >&2; exit 1; }
  echo "30秒後に再試行します（${attempt}/5）"
  sleep 30
done

api_url="$(output api_url)"
VITE_API_BASE_URL="$api_url" pnpm --filter @todo/web build
node scripts/write-swa-config.mjs "$api_url"

SWA_CLI_DEPLOYMENT_TOKEN="$(output static_web_app_deployment_token)" \
  pnpm dlx @azure/static-web-apps-cli@2.1.0 deploy apps/web/dist --env production

echo "Web: $(output web_url)"
echo "API: $api_url/api/todos"

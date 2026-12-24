#!/usr/bin/env bash
# インフラ作成 → API 配置 → フロントエンド配置をまとめて実行する。
set -euo pipefail
cd "$(dirname "$0")/.."

# 途中で失敗しないように、必要なコマンドを先に確認する
for command in az terraform pnpm zip; do
  command -v "$command" >/dev/null || { echo "$command が見つかりません" >&2; exit 1; }
done
# 指定がなければ、az login で選択中のサブスクリプション（AWS アカウントに相当）を使う
ARM_SUBSCRIPTION_ID="${ARM_SUBSCRIPTION_ID:-$(az account show --query id --output tsv)}"
export ARM_SUBSCRIPTION_ID

pnpm install --frozen-lockfile
pnpm build

# apply は変更内容を表示して、確認を求める
terraform -chdir=infra init
# 画面のホスト名が未確定のまま全体を apply すると、CORS 設定で azurerm プロバイダーがエラーになる。
# そのため Static Web App を先に作る（作成済みなら変更なしで通過し、確認も求めない）。
terraform -chdir=infra apply -target=azurerm_static_web_app.web
terraform -chdir=infra apply
output() { terraform -chdir=infra output -raw "$1"; }

# ビルド結果を zip にまとめる。host.json が zip の直下に来る必要がある。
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

# API の URL は作成するまで決まらないので、ここで画面をビルドし直す
api_url="$(output api_url)"
VITE_API_BASE_URL="$api_url" pnpm --filter @todo/web build
node scripts/write-swa-config.mjs "$api_url"

# CLI は一時的に取得して実行する（依存には加えない）
SWA_CLI_DEPLOYMENT_TOKEN="$(output static_web_app_deployment_token)" \
  pnpm dlx @azure/static-web-apps-cli@2.1.0 deploy apps/web/dist --env production

echo "Web: $(output web_url)"
echo "API: $api_url/api/todos"

# azure-fullstack-sample-app

Azure のサーバーレス構成で作る Todo アプリのサンプルです。要件は [docs/memo.md](docs/memo.md) にあります。

## 構成

```mermaid
flowchart LR
  B[ブラウザ] -->|静的ファイル| S[Static Web Apps Free]
  B -->|/api/todos| F[Functions Flex Consumption<br/>Hono / Node.js 24]
  F -->|マネージド ID| C[(Cosmos DB serverless)]
  F -->|マネージド ID| T[(Storage<br/>デプロイパッケージ)]
```

| Azure                         | AWS でいうと                                |
| ----------------------------- | ------------------------------------------- |
| リソースグループ              | CloudFormation スタックに近い「削除の単位」 |
| サブスクリプション            | AWS アカウント                              |
| Static Web Apps               | Amplify Hosting                             |
| Functions (Flex Consumption)  | Lambda                                      |
| Cosmos DB (NoSQL, serverless) | DynamoDB オンデマンド                       |
| マネージド ID                 | IAM ロール                                  |

## ディレクトリ

| パス                  | 内容                                                                                 |
| --------------------- | ------------------------------------------------------------------------------------ |
| `packages/schema`     | zod スキーマ。型と検証の唯一の定義元                                                 |
| `packages/api-client` | OpenAPI 定義 (`openapi.yaml`) と生成したクライアント (`src`)。どちらも手で編集しない |
| `apps/api`            | Hono の API。repository の定義とメモリ実装。Azure に依存しない                       |
| `apps/functions`      | Azure 専用。Functions の入口と Cosmos DB 実装                                        |
| `apps/web`            | React + Vite + Lism CSS                                                              |
| `infra`               | Terraform                                                                            |

## ローカル開発

Azure のアカウントがなくても動きます。データはメモリに保存され、API を再起動すると消えます。

```bash
pnpm install
pnpm dev     # Web http://localhost:5173 / API http://localhost:7071
pnpm check   # lint, 型チェック, テスト, knip, jscpd, ビルド
```

API の定義を変えたら、クライアントを再生成します（Docker が必要です）。

```bash
pnpm generate
```

Cosmos DB 版のリポジトリは、エミュレータを起動すると同じテストで確認できます。
`COSMOS_EMULATOR_KEY` には、[公式ドキュメント](https://learn.microsoft.com/azure/cosmos-db/emulator)に載っている公開の固定キーを指定します。

```bash
docker run -d --rm --name todo-cosmos -p 8081:8081 \
  mcr.microsoft.com/cosmosdb/linux/azure-cosmos-emulator:vnext-preview
COSMOS_EMULATOR_ENDPOINT=http://localhost:8081 COSMOS_EMULATOR_KEY=YOUR_EMULATOR_KEY pnpm test
docker stop todo-cosmos
```

## Azure へのデプロイ

### 準備（初回だけ）

1. [Azure の無料アカウント](https://azure.microsoft.com/free/)を作成します。
2. Azure CLI をインストールしてログインします。

```bash
brew install azure-cli
az login
az account show   # 使うサブスクリプションを確認する
```

別のサブスクリプションを使う場合は `az account set --subscription <ID>` で切り替えます。

### 作成と削除

```bash
pnpm deploy:azure    # Terraform apply（確認あり）→ API → Web の順に配置
pnpm destroy:azure   # すべて削除（確認あり）
```

`destroy` は `ARM_SUBSCRIPTION_ID` が必要です。

```bash
export ARM_SUBSCRIPTION_ID=$(az account show --query id --output tsv)
pnpm destroy:azure
```

リージョンなどは `infra/variables.tf` の変数で変えられます。
指定したリージョンで作成できないときは、`TF_VAR_location=eastasia pnpm deploy:azure` のように別のリージョンを試してください。

Terraform の state はローカル（`infra/terraform.tfstate`）に置きます。秘密の値を含むのでコミットしないでください。
削除する前に state を失うと、Terraform では消せなくなります。その場合は Azure ポータルで `rg-todo-*` のリソースグループを削除します。

## ログとバックアップ

- Application Insights と Log Analytics は作りません。そのため **Azure 上で API のエラーログは追えません**。調査が必要になったら一時的に追加してください。
- Cosmos DB はバックアップを無効化できません。ローカル冗長・保持8時間の最小構成にしています。
- Storage の論理削除は有効にしていません。

## 注意

**API に認証はありません。** URL を知っていれば誰でも Todo を読み書き・削除できます（CORS はブラウザからの呼び出しを制限するだけです）。
検証が終わったら `pnpm destroy:azure` で削除してください。個人情報や秘密の情報は登録しないでください。

費用は、Static Web Apps が無料プラン、Functions と Cosmos DB と Storage が従量課金です。
少量の検証なら無料枠とクレジットに収まる見込みですが、実際の額はポータルの「コスト管理」で確認してください。

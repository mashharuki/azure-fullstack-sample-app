# 概要

## やりたいこと

Azure上にフルスタックのフルスタックサーバーレスアプリケーションを構築してみたい。

お題はTodoアプリでAzureのサービスを使ってCRUD操作が可能なサービスを作ってみたい。

まずは無料お試し期間中に試してみたい。

リソースは一括デプロイ・削除が可能なようにTerraformで作成したい。
※ 検証目的なのでクラウド上にリソースを残す必要な一才なし。

ログデータやデータベースのバックアップは残さなくてよし

## 背景情報

- Azure初心者(ログインしたことない)
- AWSやGoogle Cloudはわかる
  - AWSについてはプロフェッショナルソリューションアーキテクトを保有済み
- Terraformのある程度詳しい
- ReactやHonoを使っていくつもアプリを作ってきた

## 技術スタック

- 共通
  - Typescript
  - pnpm
  - knip
  - jscpd
  - biome
  - openapi generetor
  - zod
  - monorepo
- フロントエンド
  - react
  - vite
  - voidzero
  - lism-css
- バックエンド
  - hono
- IaC
  - Terrafrom
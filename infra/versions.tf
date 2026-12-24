terraform {
  required_version = ">= 1.11"

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 5.16"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.7"
    }
  }
}

# サブスクリプションは環境変数 ARM_SUBSCRIPTION_ID で指定する
provider "azurerm" {
  # Storage をアクセスキーではなく Entra ID で操作する（キーを無効にしているため）
  storage_use_azuread = true

  # azurerm 5.x は既定で何も登録しないため、使うものを明示する
  resource_providers_to_register = [
    "Microsoft.App",
    "Microsoft.DocumentDB",
    "Microsoft.Storage",
    "Microsoft.Web",
  ]

  features {
    resource_group {
      # 検証用なので、Azure が自動で作ったリソースが残っていてもまとめて消す
      prevent_deletion_if_contains_resources = false
    }
  }
}

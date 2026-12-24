# Functions がデプロイパッケージと内部情報を置く Storage。アプリのデータは入れない。
resource "azurerm_storage_account" "functions" {
  name                     = "st${var.project}${random_string.suffix.result}"
  resource_group_name      = azurerm_resource_group.this.name
  location                 = azurerm_resource_group.this.location
  account_tier             = "Standard"
  account_replication_type = "LRS"
  # アクセスキーを無効にし、Entra ID による認証だけにする
  shared_access_key_enabled       = false
  allow_nested_items_to_be_public = false
  tags                            = local.tags
}

resource "azurerm_storage_container" "deployments" {
  name               = "deployments"
  storage_account_id = azurerm_storage_account.functions.id
}

# Functions の実行環境（料金プラン）。Flex Consumption は使わない間ゼロまで縮む。
resource "azurerm_service_plan" "api" {
  name                = "plan-${local.name}"
  resource_group_name = azurerm_resource_group.this.name
  location            = azurerm_resource_group.this.location
  os_type             = "Linux"
  sku_name            = "FC1" # Flex Consumption
  tags                = local.tags
}

# Application Insights は作らない（ログを残さない要件）
resource "azurerm_function_app_flex_consumption" "api" {
  name                = "func-${local.name}"
  resource_group_name = azurerm_resource_group.this.name
  location            = azurerm_resource_group.this.location
  service_plan_id     = azurerm_service_plan.api.id
  https_only          = true
  tags                = local.tags

  storage_container_type      = "blobContainer"
  storage_container_endpoint  = "${azurerm_storage_account.functions.primary_blob_endpoint}${azurerm_storage_container.deployments.name}"
  storage_authentication_type = "SystemAssignedIdentity"

  runtime_name    = "node"
  runtime_version = "24"
  # 1インスタンスのメモリと、台数の上限。上限は想定外の負荷で費用が膨らむのを抑える。
  instance_memory_in_mb  = 512
  maximum_instance_count = 40

  # この Function App 専用の ID を Azure に発行させる（IAM ロールに近い）。
  # 権限は下のロール割り当てで与える。
  identity {
    type = "SystemAssigned"
  }

  app_settings = {
    # azurerm プロバイダーは、アクセスキーが空の接続文字列を AzureWebJobsStorage に自動で入れる。
    # これが下の __accountName より優先されてホストキーを扱えなくなるため、空文字で打ち消す。
    # プロバイダーはこの値を読み戻さないので、plan には毎回この1件が差分として出る。
    AzureWebJobsStorage              = ""
    AzureWebJobsStorage__accountName = azurerm_storage_account.functions.name
    COSMOS_ENDPOINT                  = azurerm_cosmosdb_account.this.endpoint
    COSMOS_DATABASE                  = azurerm_cosmosdb_sql_database.this.name
    COSMOS_CONTAINER                 = azurerm_cosmosdb_sql_container.todos.name
  }

  # このアプリの画面のオリジンだけに、ブラウザからの呼び出しを許可する
  site_config {
    cors {
      allowed_origins = ["https://${azurerm_static_web_app.web.default_host_name}"]
    }
  }
}

# IAM ポリシーのアタッチに相当。scope で対象をこの Storage だけに絞る。
resource "azurerm_role_assignment" "functions_storage" {
  scope                = azurerm_storage_account.functions.id
  role_definition_name = "Storage Blob Data Owner"
  principal_id         = azurerm_function_app_flex_consumption.api.identity[0].principal_id
}

# Cosmos DB のデータプレーン権限は Azure RBAC とは別の仕組みで割り当てる
resource "azurerm_cosmosdb_sql_role_assignment" "api" {
  resource_group_name = azurerm_resource_group.this.name
  account_name        = azurerm_cosmosdb_account.this.name
  # 組み込みの "Cosmos DB Built-in Data Contributor"
  role_definition_id = "${azurerm_cosmosdb_account.this.id}/sqlRoleDefinitions/00000000-0000-0000-0000-000000000002"
  principal_id       = azurerm_function_app_flex_consumption.api.identity[0].principal_id
  scope              = azurerm_cosmosdb_account.this.id
}

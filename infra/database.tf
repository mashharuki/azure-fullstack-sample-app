# Cosmos DB は「アカウント > データベース > コンテナ」の3階層。コンテナが DynamoDB のテーブルに近い。
resource "azurerm_cosmosdb_account" "this" {
  name                = "cosmos-${local.name}"
  resource_group_name = azurerm_resource_group.this.name
  location            = azurerm_resource_group.this.location
  offer_type          = "Standard"
  kind                = "GlobalDocumentDB"
  tags                = local.tags

  # キー認証を無効にし、Entra ID（マネージド ID）だけを許可する
  local_authentication_enabled = false

  # 使った分だけの課金（DynamoDB のオンデマンドに相当）
  capabilities {
    name = "EnableServerless"
  }

  # Session は、書き込んだクライアント自身が直後に最新を読める整合性レベル
  consistency_policy {
    consistency_level = "Session"
  }

  geo_location {
    location          = azurerm_resource_group.this.location
    failover_priority = 0
  }

  # Cosmos DB はバックアップを無効化できないので、最小構成にする。
  # アカウントを削除すると一緒に使えなくなる。
  backup {
    type                = "Periodic"
    interval_in_minutes = 1440
    retention_in_hours  = 8
    storage_redundancy  = "Local"
  }
}

resource "azurerm_cosmosdb_sql_database" "this" {
  name                = "todo"
  resource_group_name = azurerm_resource_group.this.name
  account_name        = azurerm_cosmosdb_account.this.name
}

resource "azurerm_cosmosdb_sql_container" "todos" {
  name                = "todos"
  resource_group_name = azurerm_resource_group.this.name
  account_name        = azurerm_cosmosdb_account.this.name
  database_name       = azurerm_cosmosdb_sql_database.this.name
  # DynamoDB のパーティションキーに相当。変更するにはコンテナの作り直しが必要。
  partition_key_paths = ["/id"]
}

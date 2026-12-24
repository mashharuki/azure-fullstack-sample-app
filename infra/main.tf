# Storage や Cosmos DB の名前は全世界で一意にする必要があるため、ランダムな接尾辞を付ける
resource "random_string" "suffix" {
  length  = 6
  special = false
  upper   = false
}

locals {
  name = "${var.project}-${random_string.suffix.result}"
  tags = { project = var.project, purpose = "verification" }
}

# すべてのリソースを入れる単位。CloudFormation のスタックのようにまとめて削除できる。
resource "azurerm_resource_group" "this" {
  name     = "rg-${local.name}"
  location = var.location
  tags     = local.tags
}

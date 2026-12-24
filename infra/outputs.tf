# scripts/deploy.sh がここの値を読んで、API と画面を配置する
output "resource_group_name" {
  value = azurerm_resource_group.this.name
}

output "function_app_name" {
  value = azurerm_function_app_flex_consumption.api.name
}

output "api_url" {
  value = "https://${azurerm_function_app_flex_consumption.api.default_hostname}"
}

output "web_url" {
  value = "https://${azurerm_static_web_app.web.default_host_name}"
}

# 画面のアップロードに使う秘密の値。sensitive で plan や apply の表示から隠す。
output "static_web_app_deployment_token" {
  value     = azurerm_static_web_app.web.api_key
  sensitive = true
}

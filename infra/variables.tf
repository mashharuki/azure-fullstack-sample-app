variable "project" {
  description = "リソース名の接頭辞（英小文字と数字、3〜10文字）"
  type        = string
  default     = "todo"

  validation {
    condition     = can(regex("^[a-z][a-z0-9]{2,9}$", var.project))
    error_message = "project は英小文字で始まる 3〜10 文字の英数字にしてください。"
  }
}

variable "location" {
  description = "Functions、Storage、Cosmos DB のリージョン"
  type        = string
  default     = "japaneast"
}

variable "static_web_app_location" {
  description = "Static Web Apps のリージョン（対応リージョンが限られる）"
  type        = string
  default     = "eastasia"
}

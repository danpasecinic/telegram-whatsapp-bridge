variable "tenancy_ocid" {
  description = "Tenancy that owns the resources. Read from ~/.oci/config when empty."
  type        = string
  default     = ""
}

variable "availability_domain_index" {
  description = "Availability domain to use, starting at 0. Change it when Oracle reports no host capacity."
  type        = number
  default     = 0
}

variable "shape" {
  description = "Always Free shape: the 1 GB AMD micro server or the Ampere ARM server."
  type        = string
  default     = "VM.Standard.E2.1.Micro"

  validation {
    condition     = contains(["VM.Standard.E2.1.Micro", "VM.Standard.A1.Flex"], var.shape)
    error_message = "Only the Always Free shapes VM.Standard.E2.1.Micro and VM.Standard.A1.Flex are allowed."
  }
}

variable "ocpus" {
  description = "OCPUs of the ARM server. Always Free covers 2 in total."
  type        = number
  default     = 1

  validation {
    condition     = var.ocpus >= 1 && var.ocpus <= 2
    error_message = "Always Free covers at most 2 OCPUs."
  }
}

variable "memory_gb" {
  description = "Memory of the ARM server in GB. Always Free covers 12 in total."
  type        = number
  default     = 3

  validation {
    condition     = var.memory_gb >= 1 && var.memory_gb <= 12
    error_message = "Always Free covers at most 12 GB of memory."
  }
}

variable "ssh_public_key_path" {
  description = "Public SSH key installed for the ubuntu user."
  type        = string
  default     = "~/.ssh/oracle-twb.pub"
}

variable "ssh_allowed_cidr" {
  description = "Address range allowed to reach SSH."
  type        = string
  default     = "0.0.0.0/0"
}

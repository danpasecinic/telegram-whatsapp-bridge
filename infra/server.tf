locals {
  name           = "telegram-whatsapp-bridge"
  compartment_id = var.tenancy_ocid != "" ? var.tenancy_ocid : regex("(?m)^\\s*tenancy\\s*=\\s*(\\S+)", file(pathexpand("~/.oci/config")))[0]
  region         = regex("(?m)^\\s*region\\s*=\\s*(\\S+)", file(pathexpand("~/.oci/config")))[0]
  home_region    = one([for r in data.oci_identity_region_subscriptions.all.region_subscriptions : r.region_name if r.is_home_region])
}

data "oci_identity_region_subscriptions" "all" {
  tenancy_id = local.compartment_id
}

data "oci_identity_availability_domains" "all" {
  compartment_id = local.compartment_id
}

data "oci_core_images" "ubuntu" {
  compartment_id           = local.compartment_id
  operating_system         = "Canonical Ubuntu"
  operating_system_version = "24.04"
  shape                    = var.shape
  sort_by                  = "TIMECREATED"
  sort_order               = "DESC"
}

resource "oci_core_instance" "bridge" {
  compartment_id      = local.compartment_id
  availability_domain = data.oci_identity_availability_domains.all.availability_domains[var.availability_domain_index].name
  display_name        = local.name
  shape               = var.shape

  dynamic "shape_config" {
    for_each = var.shape == "VM.Standard.A1.Flex" ? [1] : []

    content {
      ocpus         = var.ocpus
      memory_in_gbs = var.memory_gb
    }
  }

  source_details {
    source_type             = "image"
    source_id               = data.oci_core_images.ubuntu.images[0].id
    boot_volume_size_in_gbs = 50
  }

  create_vnic_details {
    subnet_id        = oci_core_subnet.bridge.id
    assign_public_ip = true
  }

  metadata = {
    ssh_authorized_keys = file(pathexpand(var.ssh_public_key_path))
    user_data           = filebase64("${path.module}/../scripts/cloud-init.yaml")
  }

  lifecycle {
    ignore_changes = [source_details[0].source_id]

    precondition {
      condition     = local.region == local.home_region
      error_message = "Always Free servers only exist in the home region, ${local.home_region}."
    }
  }
}

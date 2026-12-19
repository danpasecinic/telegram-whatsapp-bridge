resource "oci_core_vcn" "bridge" {
  compartment_id = local.compartment_id
  display_name   = local.name
  cidr_blocks    = ["10.0.0.0/16"]
}

resource "oci_core_internet_gateway" "bridge" {
  compartment_id = local.compartment_id
  vcn_id         = oci_core_vcn.bridge.id
  display_name   = local.name
}

resource "oci_core_route_table" "bridge" {
  compartment_id = local.compartment_id
  vcn_id         = oci_core_vcn.bridge.id
  display_name   = local.name

  route_rules {
    destination       = "0.0.0.0/0"
    network_entity_id = oci_core_internet_gateway.bridge.id
  }
}

resource "oci_core_security_list" "bridge" {
  compartment_id = local.compartment_id
  vcn_id         = oci_core_vcn.bridge.id
  display_name   = local.name

  egress_security_rules {
    destination = "0.0.0.0/0"
    protocol    = "all"
  }

  ingress_security_rules {
    description = "SSH"
    source      = var.ssh_allowed_cidr
    protocol    = "6"

    tcp_options {
      min = 22
      max = 22
    }
  }

  ingress_security_rules {
    description = "Path MTU discovery"
    source      = "0.0.0.0/0"
    protocol    = "1"

    icmp_options {
      type = 3
      code = 4
    }
  }
}

resource "oci_core_subnet" "bridge" {
  compartment_id    = local.compartment_id
  vcn_id            = oci_core_vcn.bridge.id
  display_name      = local.name
  cidr_block        = "10.0.0.0/24"
  route_table_id    = oci_core_route_table.bridge.id
  security_list_ids = [oci_core_security_list.bridge.id]
}

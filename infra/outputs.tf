output "public_ip" {
  description = "Address to use as DEPLOY_HOST."
  value       = oci_core_instance.bridge.public_ip
}

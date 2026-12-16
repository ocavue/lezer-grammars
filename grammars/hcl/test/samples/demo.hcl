# Web server on AWS
terraform {
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 5.0" }
  }
}

variable "names" {
  type    = list(string)
  default = ["api", "web"]
}

locals {
  prefix = "demo-${terraform.workspace}"
  ports  = { for i, name in var.names : name => 8000 + i }
}

resource "aws_instance" "server" {
  for_each      = local.ports
  ami           = data.aws_ami.ubuntu.id
  instance_type = each.value > 8000 ? "t3.small" : "t3.micro"

  user_data = <<-EOT
    #!/bin/bash
    %{ for p in [each.value, 22] ~}
    ufw allow ${p}
    %{ endfor ~}
  EOT

  tags = {
    Name = "${local.prefix}-${each.key}"
  }
}

output "ids" {
  value = values(aws_instance.server)[*].id
}

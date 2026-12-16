terraform {
  required_version = ">= 1.5.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

variable "instance_count" {
  type        = number
  default     = 2
  description = "Number of instances"

  validation {
    condition     = var.instance_count > 0 && var.instance_count <= 10
    error_message = "Count must be between 1 and 10."
  }
}

variable "tags" {
  type    = map(string)
  default = {}
}

locals {
  name_prefix = "app-${terraform.workspace}"
  common_tags = merge(var.tags, { Environment = terraform.workspace })
}

data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"]

  filter {
    name   = "name"
    values = ["ubuntu/images/*"]
  }
}

resource "aws_instance" "app" {
  count         = var.instance_count
  ami           = data.aws_ami.ubuntu.id
  instance_type = count.index == 0 ? "t3.medium" : "t3.micro"

  user_data = <<-EOT
    #!/bin/bash
    echo "${local.name_prefix}-${count.index}" > /etc/hostname
  EOT

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-${count.index}"
  })

  dynamic "ebs_block_device" {
    for_each = var.volumes
    content {
      device_name = ebs_block_device.value.name
      volume_size = ebs_block_device.value.size
    }
  }
}

output "instance_ids" {
  value = aws_instance.app[*].id
}

output "by_name" {
  value = { for i in aws_instance.app : i.tags.Name => i.id }
}

resource "aws_instance" "web" {
  ami           = "ami-123456"
  instance_type = "t3.micro"

  tags = {
    Name = "web"
  }

  lifecycle {
    create_before_destroy = true
  }
}

provider aws {
  region = "us-east-1"
}

locals { a = 1 }
empty "x" {}

required_providers {
  null = { source = "hashicorp/null" }
}

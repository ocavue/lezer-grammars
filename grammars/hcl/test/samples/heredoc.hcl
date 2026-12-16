policy = <<EOT
{
  "Version": "2012-10-17",
  "Name": "${var.name}"
}
EOT

script = <<-EOF
    #!/bin/bash
    echo "hello ${var.who}"
    %{ for p in var.ports }
    open ${p}
    %{ endfor }
    EOF

literal = <<EOT
$${raw} %%{raw}
EOT
after = 1

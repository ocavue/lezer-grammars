//> using scala 3.7.4
//> using dep com.lihaoyi::os-lib:0.11.4

import os.*

val files = os.list(os.pwd).filter(_.ext == "scala")
println(s"Found ${files.size} files")

def lines(p: Path): Int = os.read.lines(p).size

files.foreach: file =>
  println(f"${file.last}%-30s ${lines(file)}%5d")

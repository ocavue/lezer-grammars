workflow {
    def root = 'a\tb'
    def raw = '''echo "$HOME"
echo done'''
    def label = "${root.toUpperCase()} \$HOME"
    println "${label ?: "empty"}"
}

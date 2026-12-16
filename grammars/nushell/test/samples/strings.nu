let a = "double \"quoted\" \n \u{1F600}"
let b = 'single $no (interpolation)'
let c = `backtick string`
let d = r#'raw 'string' here'#
let e = r##'nested '# here'##
let f = $"hello (name) and ($x + 1)"
let g = $'single (pwd) here'
let h = $"escaped \(not\) interpolated"
let i = "multi
line"
echo bare-word path/to/file.txt
let j = $"nested ($"inner ($x)")"

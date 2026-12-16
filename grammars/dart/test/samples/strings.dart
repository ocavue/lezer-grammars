var a = 'single';
var b = "double";
var c = 'it\'s';
var d = "tab\tnew\nline \u{1F600} \x41 \u0041";
var e = 'Hello, $name!';
var f = "sum: ${a + b}";
var g = '$a$b ${'nested ${c.length}'}';
var h = """
Triple "double" quoted
with $interp and ${call()}
""";
var i = '''
Triple 'single' quoted
''';
var j = r'raw $not \n interpolated';
var k = r"raw \t";
var l = r'''
raw triple $x
''';
var m = 'adjacent ' "strings " r'concat';
var n = '\$escaped dollar';
var o = '$this and $_private';
var p = '';
var q = "";
var r = #symbol;
var s = #foo.bar;

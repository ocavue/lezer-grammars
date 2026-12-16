shader_type spatial;
struct S { int x; };
const lowp vec3 colors[1] = lowp vec3[1](vec3(0.25));
void fragment() {
    S a[1] = S[](S(1));
    S b[1] = S[1](a[0]);
    int i = b[0].x - 1;
    ALBEDO = colors[i] * float(a[i].x);
}

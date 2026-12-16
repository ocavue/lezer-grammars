shader_type canvas_item;
render_mode unshaded;

group_uniforms Rings;
uniform vec4 tint : source_color = vec4(0.2, 0.8, 1.0, 1.0);
uniform float speed : hint_range(0.0, 4.0) = 1.0;
uniform float width : hint_range(0.01, 0.5) = 0.1;
group_uniforms;

float ripple(vec2 point, float phase) {
    float radius = length(point);
    float wave = fract(radius * 6.0 - phase);
    return 1.0 - smoothstep(0.0, width, wave);
}

void fragment() {
    vec2 offset = UV - vec2(0.5);
    float mask = ripple(offset, TIME * speed);
    COLOR.rgb = mix(COLOR.rgb, tint.rgb, mask * tint.a);
}

struct Stop {
    float weight;
    vec3 color;
};
const int ids[] = { 2, 3 };
void paint(inout vec3 result, const in float scale) {
    float weights[2] = float[2](scale, 0.5);
    Stop stop = Stop(weights[0], vec3(1.0));
    result += stop.color * stop.weight;
}

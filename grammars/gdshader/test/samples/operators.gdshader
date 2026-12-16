/* Decode packed flags. */
bool enabled(uint bits) {
    uint mask = (bits >> 2u) & 0xffu;
    return mask != 0u && (bits & 1u) == 1u;
}
float gain(bool active) {
    return active ? -1.5e-2 : .5;
}

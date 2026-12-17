#define SCALE(x) ((x) * \
    0x10)
#ifdef SCALE
/* outer /* inner */ comment */
/proc/scale(value) { return SCALE(value) + 2.5e-3; }
#endif
#undef SCALE

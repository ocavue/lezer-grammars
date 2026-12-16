#include "res://noise.gdshaderinc"
#define RATE 2.0
// Animate only the preview.
#ifdef PREVIEW
const float speed = RATE;
#else
const float speed = 0.0;
#endif

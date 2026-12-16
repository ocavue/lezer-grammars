enable f16;
enable f16, clip_distances,;
requires readonly_and_readwrite_storage_textures;
requires packed_4x8_integer_dot_product, pointer_composite_access;
diagnostic(off, derivative_uniformity);
diagnostic(warning, chromium.unreachable_code);

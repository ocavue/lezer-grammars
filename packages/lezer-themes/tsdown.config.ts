import { defineConfig, type UserConfig } from 'tsdown'

const config: UserConfig = defineConfig({
  entry: ['src/index.ts', 'src/themes/*.gen.ts'],
  dts: true,
  fixedExtension: false,
})

export default config

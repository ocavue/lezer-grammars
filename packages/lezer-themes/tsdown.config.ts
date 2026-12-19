import { defineConfig, type UserConfig } from 'tsdown'

const config: UserConfig = defineConfig({
  entry: ['src/index.ts', 'src/themes/*.ts'],
  dts: true,
  fixedExtension: false,
})

export default config

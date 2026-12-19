import { defineConfig, type UserConfig } from 'tsdown'

const config: UserConfig = defineConfig({
  entry: ['src/index.ts', 'src/textmate.ts', 'src/themes/*.ts'],
  dts: true,
  unbundle: true,
})

export default config

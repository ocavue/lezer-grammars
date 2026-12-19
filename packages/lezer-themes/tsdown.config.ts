import { defineConfig, type UserConfig } from 'tsdown'

const config: UserConfig = defineConfig({
  entry: ['src/index.ts', 'src/themes/*.ts'],
  dts: true,
  // FIXME: since I added fixedExtension, rename mjs to js in package.json
  fixedExtension: false,
})

export default config

import './side-effect.css'
import base from 'module'
import type { Options } from './types'
import { a, b as c, default as d } from './lib'
import * as path from 'path'
import fs, { readFile } from 'fs'

export { a, c as default }
export * from './other'
export * as names from './names'
export const version = '1.0.0'
export default tag App
	<self> version

const worker = import.worker('./worker')
const lazy = await import('./lazy')
let from = 1
let type = from

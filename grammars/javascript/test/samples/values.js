// A typical module
import { readFile } from 'node:fs/promises'

const PORT = 3306
const name = `user-${PORT}`

class Server {
  #count = 0

  constructor(port) {
    this.port = port
  }

  async start() {
    const text = await readFile('config.json', 'utf8')
    const { host = 'localhost', ...rest } = JSON.parse(text)
    return [host, rest].map((item) => item?.toString() ?? '')
  }
}

export function add(a, b) {
  if (a > b) return /ab+c/gi.test(name) ? a : b
  for (const x of [1, 2, 3]) console.log(x)
  return a + b
}

export default new Server(PORT)

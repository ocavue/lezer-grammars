import * as terms from './parser.gen.terms.ts'

const words = new Map<string, number>()

function register(term: number, list: string): void {
  for (const word of list.split(/\s+/)) words.set(word, term)
}

register(terms.Boolean, 'true false on off yes no')
register(
  terms.Type,
  'bool int bytestring bgpmask string ip mac rd enum prefix pair quad path bgppath clist eclist lclist ec lc set',
)
register(terms.Control, 'if then else case for in do return accept reject print printn quit')
register(
  terms.Keyword,
  `router id include table syslog stderr protocols channels states routes filters interfaces events packets info warning error fatal trace
  ipv4 ipv6 vpn4 vpn6 flow4 flow6 roa4 roa6 multicast unicast
  bgp ospf ospfv2 ospfv3 rip ripng babel bfd kernel device direct static pipe rpki
  import export all none where limit keep filtered preference disabled description
  neighbor local as remote source address port multihop passive hold time scan
  route via blackhole unreachable prohibit interface area cost metric net proto
  bgp_path bgp_community bgp_large_community bgp_local_pref bgp_med bgp_next_hop
  next hop self default persist learn graceful restart merge paths password
  add delete prepend len defined roa_check`,
)
export function classify(value: unknown, _stack: unknown): number {
  const word = String(value)
  if (word.length >= 32 && word.length % 2 === 0 && /^[a-f\d]+$/i.test(word)) {
    return terms.CompactBytes
  }
  return words.get(word) ?? -1
}

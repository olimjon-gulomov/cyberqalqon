/** IPv4 and packet-filter arithmetic for the subnet and firewall labs. */
export function parseIp(s: string): number | null {
  const p = s.trim().split('.');
  if (p.length !== 4 || p.some(x => !/^\d{1,3}$/.test(x) || Number(x) > 255)) return null;
  return p.reduce((n, x) => n * 256 + Number(x), 0);
}
export const ipText = (n: number) => [24, 16, 8, 0].map(s => Math.floor(n / 2 ** s) % 256).join('.');
export const bits = (n: number) => n.toString(2).padStart(32, '0');

export interface Subnet { mask: string; network: string; broadcast: string; first: string; last: string; hosts: number }
export function subnet(ip: number, prefix: number): Subnet {
  const size = 2 ** (32 - prefix);
  const network = Math.floor(ip / size) * size;
  const broadcast = network + size - 1;
  // /31 (point-to-point) and /32 (one address) have no separate network and broadcast.
  const small = prefix >= 31;
  return {
    mask: ipText(2 ** 32 - size),
    network: ipText(network),
    broadcast: ipText(broadcast),
    first: ipText(small ? network : network + 1),
    last: ipText(small ? broadcast : broadcast - 1),
    hosts: small ? size : size - 2,
  };
}
export const inCidr = (ip: string, cidr: string) => {
  if (cidr === 'any') return true;
  const [net, p] = cidr.split('/');
  const size = 2 ** (32 - Number(p));
  return Math.floor(parseIp(ip)! / size) === Math.floor(parseIp(net)! / size);
};

export interface Rule { id: string; action: 'allow' | 'deny'; from: string; port: number | 'any' }
export interface Packet { id: string; from: string; port: number; want: 'allow' | 'deny' }

/** First matching rule decides; nothing matched means the default: deny. */
export function decide(rules: Rule[], p: Packet): { action: 'allow' | 'deny'; rule: string | null } {
  const hit = rules.find(r => (r.port === 'any' || r.port === p.port) && inCidr(p.from, r.from));
  return hit ? { action: hit.action, rule: hit.id } : { action: 'deny', rule: null };
}

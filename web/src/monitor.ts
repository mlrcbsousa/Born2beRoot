// What monitoring.sh broadcasts, built from a machine's numbers with the same
// formatting as the script's awk and printf calls.

export type Machine = {
  arch: string; cpus: number; vcpus: number; memUsed: number; memTotal: number;
  diskUsedMb: number; diskTotalGb: number; load: number; lastBoot: string; lvm: number;
  tcp: number; users: number; ip: string; mac: string; sudo: number;
};

export const LINES: { key: string; label: string; command: string }[] = [
  { key: "arch", label: "Architecture", command: "uname -a" },
  { key: "cpu", label: "CPU physical", command: 'grep "physical id" /proc/cpuinfo | sort | uniq | wc -l' },
  { key: "vcpu", label: "vCPU", command: "grep -c ^processor /proc/cpuinfo" },
  { key: "mem", label: "Memory Usage", command: "free -m | awk 'NR==2{printf \"%s/%sMB (%.2f%%)\", $3,$2,$3*100/$2}'" },
  { key: "disk", label: "Disk Usage", command: "df -Bm / df -Bg, every /dev/ partition except /boot, summed with awk" },
  { key: "load", label: "CPU load", command: "top -bn1 | grep load | awk '{printf \"%.2f%%\", $(NF-2)}'" },
  { key: "boot", label: "Last boot", command: "who -b" },
  { key: "lvm", label: "LVM use", command: 'lsblk | grep -c "lvm" (yes when more than 0)' },
  { key: "tcp", label: "Connexions TCP", command: "cat /proc/net/sockstat{,6} | awk '$1 == \"TCP:\" {print $3}'" },
  { key: "users", label: "User log", command: "w -h | wc -l" },
  { key: "net", label: "Network", command: "hostname -I and ip link show (link/ether)" },
  { key: "sudo", label: "Sudo", command: "journalctl _COMM=sudo | grep -c COMMAND" },
];

export function report(m: Machine): string[] {
  const pct = Math.floor((m.diskUsedMb / (m.diskTotalGb * 1024)) * 100);
  const values: Record<string, string> = {
    arch: m.arch,
    cpu: String(m.cpus),
    vcpu: String(m.vcpus),
    mem: `${m.memUsed}/${m.memTotal}MB (${((m.memUsed * 100) / m.memTotal).toFixed(2)}%)`,
    disk: `${m.diskUsedMb}/${m.diskTotalGb}Gb (${pct}%)`,
    load: `${m.load.toFixed(2)}%`,
    boot: m.lastBoot,
    lvm: m.lvm > 0 ? "yes" : "no",
    tcp: `${m.tcp} ESTABLISHED`,
    users: String(m.users),
    net: `IP ${m.ip} (${m.mac})`,
    sudo: `${m.sudo} cmd`,
  };
  return LINES.map((l) => `#${l.label}: ${values[l.key]}`);
}

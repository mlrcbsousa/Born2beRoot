// Two tools for the server notes: a password checker for the configured
// pwquality policy, and a preview of what monitoring.sh broadcasts.
import { checkPassword, expiry } from "./policy";
import { LINES, report, type Machine } from "./monitor";

const $ = <T extends HTMLElement>(s: string) => document.querySelector(s) as T;

// ---- password ------------------------------------------------------------
const user = $<HTMLInputElement>("#user"), oldPw = $<HTMLInputElement>("#old"), pw = $<HTMLInputElement>("#pw"), asRoot = $<HTMLInputElement>("#root");
const rulesEl = $("#rules"), verdict = $("#pw-verdict"), dates = $("#dates");
const show = $<HTMLInputElement>("#show");

function renderPassword() {
  const rules = checkPassword(pw.value, user.value, oldPw.value, asRoot.checked);
  rulesEl.replaceChildren(...rules.map((r) => {
    const li = document.createElement("li");
    li.className = r.skipped ? "skip" : r.ok ? "ok" : "bad";
    li.dataset.rule = r.id;
    const mark = document.createElement("b"); mark.textContent = r.skipped ? "–" : r.ok ? "✓" : "✗";
    const t = document.createElement("span"); t.textContent = r.skipped ? `${r.label} (${asRoot.checked ? "not checked for root" : "no old password given"})` : r.label;
    li.append(mark, t);
    return li;
  }));
  const ok = pw.value.length > 0 && rules.every((r) => r.ok);
  verdict.textContent = !pw.value ? "Type a password to check it." : ok ? "passwd would accept this password." : "passwd would refuse this password.";
  verdict.className = !pw.value ? "" : ok ? "ok" : "bad";
  document.body.dataset.accepted = String(ok);
}
[user, oldPw, pw].forEach((i) => i.addEventListener("input", renderPassword));
asRoot.addEventListener("change", renderPassword);
show.addEventListener("change", () => { pw.type = oldPw.type = show.checked ? "text" : "password"; });

const fmt = (d: Date) => d.toISOString().slice(0, 10);
const e = expiry(new Date());
dates.textContent = `Changed today: can change again from ${fmt(e.earliestChange)}, warned from ${fmt(e.warnFrom)}, expires ${fmt(e.expires)}.`;

// ---- monitoring --------------------------------------------------------------
const machine: Machine = {
  arch: "Linux debian-vm 5.10.0-21-amd64 #1 SMP Debian 5.10.162-1 (2023-01-21) x86_64 GNU/Linux",
  cpus: 1, vcpus: 1, memUsed: 158, memTotal: 987, diskUsedMb: 1009, diskTotalGb: 5, load: 0.0,
  lastBoot: "2023-02-14 09:12", lvm: 7, tcp: 1, users: 1, ip: "10.0.2.15", mac: "08:00:27:51:9b:a5", sudo: 12,
};
const sliders: [keyof Machine, string, number, number][] = [
  ["memUsed", "memory used (MB)", 60, 980], ["diskUsedMb", "disk used (MB)", 500, 5000], ["load", "CPU load (%)", 0, 100],
  ["users", "users logged in", 0, 6], ["tcp", "TCP connections", 0, 12], ["sudo", "sudo commands run", 0, 300],
];
const controls = $("#machine"), wall = $("#wall"), cmds = $("#commands"), clock = $("#clock");
for (const [key, label, min, max] of sliders) {
  const l = document.createElement("label");
  const s = document.createElement("span"); s.textContent = label;
  const i = document.createElement("input"); i.type = "range"; i.min = String(min); i.max = String(max); i.value = String(machine[key]); i.setAttribute("aria-label", label);
  const v = document.createElement("output"); v.textContent = i.value;
  i.addEventListener("input", () => { (machine[key] as number) = Number(i.value); v.textContent = i.value; broadcast(); });
  l.append(s, i, v);
  controls.append(l);
}
cmds.replaceChildren(...LINES.map((l) => { const li = document.createElement("li"); const b = document.createElement("b"); b.textContent = l.label; const c = document.createElement("code"); c.textContent = l.command; li.append(b, c); return li; }));

let minutes = 0;
function broadcast() {
  const now = new Date(Date.UTC(2023, 1, 14, 9, 20 + minutes));
  wall.textContent = `Broadcast message from root@debian-vm (somewhere) (${now.toUTCString().slice(0, 22)}):\n\n` + report(machine).map((l) => "\t" + l).join("\n");
  clock.textContent = `cron: */10 * * * *  ·  next run in ${10 - (minutes % 10)} min`;
}
$("[data-run]").addEventListener("click", () => { minutes += 10; broadcast(); });

broadcast();
renderPassword();
Object.assign(globalThis, { b2br: { checkPassword, report, machine } });
document.body.dataset.ready = "true";

// The password policy from docs/configure: pam_pwquality with
//   minlen=10 ucredit=-1 dcredit=-1 maxrepeat=3 reject_username difok=7 enforce_for_root
// and /etc/login.defs PASS_MAX_DAYS 30, PASS_MIN_DAYS 2, PASS_WARN_AGE 7.
// Each rule is checked the way pam_pwquality reads it. (Its dictionary check,
// cracklib, is not modelled.)

export type Rule = { id: string; label: string; ok: boolean; skipped?: boolean };

export function checkPassword(password: string, username: string, old = "", root = false): Rule[] {
  const rules: Rule[] = [];
  rules.push({ id: "minlen", label: "at least 10 characters", ok: [...password].length >= 10 });
  rules.push({ id: "ucredit", label: "at least 1 uppercase letter", ok: /[A-Z]/.test(password) });
  rules.push({ id: "dcredit", label: "at least 1 digit", ok: /[0-9]/.test(password) });
  rules.push({ id: "maxrepeat", label: "no character more than 3 times in a row", ok: !/(.)\1\1\1/su.test(password) });
  const u = username.trim().toLowerCase(), p = password.toLowerCase();
  rules.push({ id: "reject_username", label: "does not contain the user name, forwards or backwards", ok: !u || (!p.includes(u) && !p.includes([...u].reverse().join(""))) });
  // difok compares with the old password, which root is never asked for
  if (root || !old) rules.push({ id: "difok", label: "at least 7 characters not in the old password", ok: true, skipped: true });
  else rules.push({ id: "difok", label: "at least 7 characters not in the old password", ok: differentChars(old, password) >= 7 });
  return rules;
}

/** pwquality's difok: characters of the new password not found in the old one (as a multiset). */
export function differentChars(old: string, next: string): number {
  const pool = new Map<string, number>();
  for (const c of old) pool.set(c, (pool.get(c) ?? 0) + 1);
  let diff = 0;
  for (const c of next) {
    const n = pool.get(c) ?? 0;
    if (n > 0) pool.set(c, n - 1); else diff++;
  }
  return diff;
}

/** Dates from login.defs for a password changed on `changed`. */
export function expiry(changed: Date) {
  const day = 86_400_000;
  return { earliestChange: new Date(+changed + 2 * day), warnFrom: new Date(+changed + 23 * day), expires: new Date(+changed + 30 * day) };
}

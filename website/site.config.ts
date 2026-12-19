// Per-repo settings. Everything else in website/ is the shared docs template
// (templates/docs-fumadocs in the pipeline repo); keep repo-specific values here.
export const site = {
  name: "debian server",
  repo: "mlrcbsousa/born2beroot",
  branch: "main",
  // label shown as ~/<path> in the header, lowercase like the design system
  path: "debian-server",
  description: "Notes for a hardened Debian server in a virtual machine: encrypted LVM, sudo logging, SSH on a custom port, UFW, a password policy, a monitoring script on cron, a WordPress stack, and browser tools to try the policy and the report.",
  // GitHub Pages project path; overridden by DOCS_BASE_PATH (empty for a custom domain)
  basePath: process.env.DOCS_BASE_PATH ?? "/born2beroot",
  // the browser tools live at <basePath>/demo/ (web/dist copied in by scripts/sync.mjs)
  demo: true,
  portfolio: "https://manuel.software/projects/born2beroot",
  // public URL of the site (for absolute link-preview URLs); no trailing slash
  url: process.env.SITE_URL ?? "https://mlrcbsousa.github.io/born2beroot",
  // 1200×630 link-preview card, rendered by web/scripts/og.mjs into docs/assets/
  ogImage: "assets/og.jpg",
  ogAlt: "Debian server tools: a password policy checker and the monitoring broadcast",
};

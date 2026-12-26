// The headers every response of the Worker carries, and the files Cloudflare serves without it
// (`_headers`): conservative ones that cannot break a page. Stronger ones (HSTS, a
// Content-Security-Policy, frame rules beyond the showcase's embeds) are a recommendation in
// docs/deploy.md, not set here. No imports: deploy/cloudflare/prepare.mjs reads this file in Node.
export const BASELINE: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
}

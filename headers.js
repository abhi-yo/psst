export function securityHeaders(base, { analytics = false } = {}) {
  const scriptSrc = analytics
    ? "'self' https://static.cloudflareinsights.com"
    : "'self'"
  const connectSrc = analytics
    ? `'self' ${base.replace(/^http/, 'ws')} https://cloudflareinsights.com`
    : `'self' ${base.replace(/^http/, 'ws')}`
  return {
    'Cache-Control': 'private, no-store, max-age=0',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'Permissions-Policy':
      'camera=(), geolocation=(), microphone=(), display-capture=(), payment=()',

    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': `default-src 'none'; script-src ${scriptSrc}; worker-src 'none'; style-src 'self'; font-src 'self'; connect-src ${connectSrc}; media-src blob: https:; img-src 'self' blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'`,
  }
}

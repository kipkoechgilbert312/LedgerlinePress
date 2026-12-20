LedgerlinePress — updated deployment package
============================================

NEW in this build:
- SEO Intelligence (/desk/seo) with fixed GSC unique index + SSRF-hardened audit
- Site controls (/desk/site-controls): registration lock, dashboard view-only, maintenance email, troubleshoot
- Maintenance: admin-only desk access while maintenance is on

1. Read DEPLOYMENT.md
2. Configure .env from ledgerline-cms/.env.example
3. npm ci && npm run build && npm run start (or PM2)
4. Desk → Run all pending migrations (includes 0143, 0145)
5. Open /desk/seo and /desk/site-controls

VPS: DigitalOcean 2GB droplet recommended within ~$30/mo budget.

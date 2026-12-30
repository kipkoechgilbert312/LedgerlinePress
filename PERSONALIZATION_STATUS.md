# Personalization blueprint: status (quick code audit, not a full inventory)
Already in v24: preferences, ranking, hide/more/less feedback, reset, career card, homepage rules,
diagnostics, preview, service directory, personalization tests.
Added now: synonym and typo search on Explore services; homepage rule versions with restore.
Next: Phase 1 full source-of-truth map; Phase 2 service status and admin-managed synonyms;
Phase 4-5 account-state checks; Phase 6 SEO engine; Phase 8 privacy, accessibility and speed checks.
Added next: service status and search words (Site copy screen). Retired services are hidden from Explore only.
Added next: career card role switch and account-change reset.
Deploy: run migrations 0255 and 0256.
Phase 6 additions: redirect manager and history, trailing-slash redirect, duplicate title check (migration 0257).
Still open: per-page-type templates, history for page rules, leaving hidden pages out of sitemaps.

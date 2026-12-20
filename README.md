# Golden Path – Next.js + NestJS mit DevSecOps-Pipeline

Vorlage, mit der Web-Projekte standardisiert, sicher und automatisiert live gehen.

```
apps/web   Next.js 16 (App Router, standalone)
apps/api   NestJS 12
```

## Schnellstart

```bash
pnpm install
pnpm dev                     # web :3000, api :3001
pnpm build && pnpm test
docker compose up --build    # gehärtete Container, http://127.0.0.1:3000
```

## Was schon abgesichert ist

| Bereich | Maßnahme |
|---|---|
| Supply Chain | `pnpm-workspace.yaml`: neue Pakete erst nach 7 Tagen, `trustPolicy`, `blockExoticSubdeps`; Install-Skripte sind in pnpm 10 standardmäßig blockiert |
| CI-Actions | Alle Actions/Images auf Commit-SHA bzw. Digest gepinnt, `permissions: contents: read`, `persist-credentials: false` |
| Updates | Renovate mit 7 Tagen Wartezeit, pinnt Digests automatisch |
| Container | Multi-Stage, Distroless (keine Shell), `USER nonroot`, read-only FS, `cap_drop: ALL`, `no-new-privileges`, Port nur auf 127.0.0.1 |
| Web | `poweredByHeader: false`, Basis-Security-Header |
| API | `x-powered-by` aus, Härtung zentral in `src/app.ts` (wird im Test mitgeprüft) |

## Pipeline (`.github/workflows/ci.yml`)

| Job | Tool | Prüft |
|---|---|---|
| build-test | pnpm, tsc, node:test | Build, Typen, Tests |
| gitleaks | gitleaks | Secrets in der gesamten Git-Historie |
| semgrep | Semgrep | SAST: Code + Konfiguration (inkl. pnpm-Supply-Chain-Regeln) |
| trivy | Trivy | Abhängigkeiten (SCA), Dockerfile-Misconfig, Image-CVEs, SBOM (CycloneDX als Artefakt) |

Alle Jobs brechen bei Funden ab (HIGH/CRITICAL).

## Lernpfad

**Woche 1–6 (Gerüst steht – nachvollziehen!)**
- [x] Monorepo, gehärtete Dockerfiles, Compose
- [x] CI: Build, Test, gitleaks, Semgrep, Trivy, SBOM, Renovate
- [ ] Jede Zeile in `Dockerfile`, `ci.yml` und `pnpm-workspace.yaml` erklären können
- [ ] Übungen unten durchspielen

**Woche 7–8 – Nest absichern** (in `apps/api/src/app.ts`, jeweils mit Test)
- [ ] `helmet`
- [ ] `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })` + DTOs
- [ ] Rate Limiting (`@nestjs/throttler`)
- [ ] CORS-Allowlist
- [ ] Auth per OIDC (z. B. Keycloak in Compose) + Guards

**Woche 9–10 – Next absichern**
- [ ] Content-Security-Policy mit Nonce (`proxy.ts`)
- [ ] Autorisierung in jeder Server Action / Route Handler – nicht nur in Middleware/Proxy (vgl. CVE-2025-29927)
- [ ] `server-only` für Code mit Secrets

**Woche 11–12 – DAST & Threat Model**
- [ ] OWASP ZAP Baseline gegen Compose-Stack in der CI
- [ ] Threat Model (STRIDE) als Abschnitt in dieser README

## Übungen: Bricht die Pipeline?

Jeweils in einem Branch einbauen, PR öffnen, schauen welcher Job rot wird, wieder entfernen.

1. **Secret:** Einen erfundenen API-Key (z. B. `ghp_` + 36 Zeichen) in eine Datei schreiben → gitleaks
2. **SAST:** In einem Controller `eval(query.code)` einbauen → Semgrep
3. **SCA:** Eine alte Version mit bekannter CVE installieren, z. B. `pnpm --filter api add lodash@4.17.15` → Trivy
4. **Container:** `USER nonroot` aus einem Dockerfile löschen → Trivy-Misconfig

Wichtig: Ein Secret, das einmal gepusht wurde, gilt als kompromittiert – auch wenn der Commit gelöscht wird. Für Übungen nur erfundene Werte nutzen.

## Auf GitHub bringen

```bash
git init -b main && git add -A && git commit -m "Golden Path Starter"
gh repo create golden-path --private --source . --push
```

Danach in GitHub: Renovate-App installieren und Branch Protection für `main` mit allen CI-Jobs als Pflicht-Checks aktivieren.

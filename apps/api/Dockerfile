# Build-Kontext: Repo-Root  ->  docker build -f apps/api/Dockerfile .
FROM node:24-alpine@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f AS build
WORKDIR /repo
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
RUN pnpm install --frozen-lockfile --filter api
COPY apps/api apps/api
# deploy: nur Produktions-Abhängigkeiten + "files" aus package.json (ohne Tests)
RUN pnpm --filter api build && pnpm --filter api deploy --legacy --prod /out

# Distroless: keine Shell, kein Paketmanager, läuft nicht als root
FROM gcr.io/distroless/nodejs24-debian13:nonroot@sha256:5fdb66b60fd1637afb585b529db7d4a3c58df77d6deecae93e6fb918844497fe
WORKDIR /app
ENV NODE_ENV=production PORT=3001
COPY --from=build /out .
USER nonroot
EXPOSE 3001
CMD ["dist/src/main.js"]

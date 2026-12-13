# Build source from the exact public commit in an isolated builder. No tokens,
# host workspace, runner variables or deploy configuration are forwarded.
FROM oven/bun:1.4.2@sha256:9114c058aeae42162ee16dd5084b95fe9473970bb6bcb5b232ab1630f0546895 AS bun
FROM node:24.18.0-bookworm-slim@sha256:6f7b03f7c2c8e2e784dcf9295400527b9b1270fd37b7e9a7285cf83b6951452d AS site
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
WORKDIR /home/node/site
RUN chown node:node .
USER node
ENV CI=true
COPY --chown=node:node package.json bun.lock ./
RUN bun install --frozen-lockfile --ignore-scripts
COPY --chown=node:node . .
RUN --network=none bun run test && bun run build --base / && test -s build/index.html && test -s build/_headers

FROM scratch
COPY --from=site /home/node/site/build/ /

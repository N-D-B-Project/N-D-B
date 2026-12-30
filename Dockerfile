ARG NODE_VERSION=22.22.3
FROM node:${NODE_VERSION}-alpine AS base

WORKDIR /usr/app

FROM base AS database

COPY .yarn .yarn
COPY .yarnrc.yml ./

WORKDIR /usr/app/Database

COPY Database ./

RUN yarn install --immutable && yarn build

FROM base AS deps-dev

COPY .yarn .yarn
COPY .yarnrc.yml package.json yarn.lock nest-cli.json ./
COPY Database/package.json ./Database/package.json
COPY scripts scripts

RUN --mount=type=cache,target=/usr/app/.yarn/cache \
    yarn install --immutable --inline-builds

FROM deps-dev AS build

COPY . .
COPY --from=database /usr/app/Database/dist ./Database/dist

RUN yarn build

FROM base AS deps-prod

COPY .yarn .yarn
COPY scripts scripts
COPY .yarnrc.yml package.json yarn.lock ./
COPY Database/package.json ./Database/package.json

RUN --mount=type=cache,target=/usr/app/.yarn/cache \
  yarn workspaces focus --production

FROM base AS final

ENV NODE_ENV=production

COPY --from=deps-prod /usr/app/node_modules ./node_modules
COPY --from=deps-prod /usr/app/Database ./Database
COPY --from=database /usr/app/Database/dist ./Database/dist
COPY --from=build /usr/app/dist ./dist
COPY package.json yarn.lock .yarn .yarnrc.yml ./

CMD ["node", "dist/src/main.js"]

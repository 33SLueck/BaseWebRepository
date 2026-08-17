FROM node:20-slim AS build
RUN npm install -g pnpm
WORKDIR /opt/app
COPY apps/cms/package.json ./
ENV PATH=/opt/app/node_modules/.bin:$PATH
ENV NODE_ENV=production
RUN pnpm install --no-frozen-lockfile
COPY apps/cms/src ./src
COPY apps/cms/config ./config
COPY apps/cms/public ./public
COPY apps/cms/favicon.png ./favicon.png
COPY apps/cms/tsconfig.json ./tsconfig.json
COPY apps/cms/jsconfig.json ./jsconfig.json
RUN mkdir -p public/uploads
RUN pnpm run build
# strapi build compiles JS into dist/ but omits content-type schema.json files;
# production `strapi start` loads APIs from dist, so schemas must be copied too.
RUN cp -a src/api/. dist/src/api/

FROM node:20-slim
WORKDIR /opt/app
COPY --from=build /opt/app ./
RUN npm install -g pnpm && mkdir -p /opt/app/public/uploads
ENV PATH=/opt/app/node_modules/.bin:$PATH
ENV NODE_ENV=production
EXPOSE 1337

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:1337/admin', (res) => process.exit(res.statusCode < 400 ? 0 : 1)).on('error', () => process.exit(1))"

CMD ["pnpm", "start"]

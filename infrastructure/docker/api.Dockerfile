FROM node:26-alpine AS build
WORKDIR /workspace
ENV DIRECT_DATABASE_URL=postgresql://postgres:postgres@localhost:5432/cloud_cost_pulse
COPY package.json package-lock.json ./
COPY apps ./apps
COPY packages ./packages
RUN npm ci
RUN npm run db:generate
RUN npm run build --workspace @cloud-cost-pulse/api

FROM node:26-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /workspace
COPY --from=build /workspace/node_modules ./node_modules
COPY --from=build /workspace/apps/api/dist ./apps/api/dist
COPY --from=build /workspace/packages/database/generated ./packages/database/generated
COPY --from=build /workspace/packages/database/package.json ./packages/database/package.json
EXPOSE 4000
CMD ["node", "apps/api/dist/main.js"]

FROM node:26-alpine AS build
WORKDIR /workspace
COPY package.json package-lock.json ./
COPY apps ./apps
COPY packages ./packages
RUN npm ci
WORKDIR /workspace/apps/web
RUN npm run build

FROM node:26-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /workspace
COPY --from=build /workspace/package.json ./package.json
COPY --from=build /workspace/package-lock.json ./package-lock.json
COPY --from=build /workspace/node_modules ./node_modules
COPY --from=build /workspace/apps/web/package.json ./apps/web/package.json
COPY --from=build /workspace/apps/web/.next ./apps/web/.next
COPY --from=build /workspace/apps/web/app ./apps/web/app
COPY --from=build /workspace/apps/web/components ./apps/web/components
COPY --from=build /workspace/apps/web/hooks ./apps/web/hooks
COPY --from=build /workspace/apps/web/lib ./apps/web/lib
EXPOSE 3000
CMD ["npm", "run", "start", "--workspace", "@cloud-cost-pulse/web"]

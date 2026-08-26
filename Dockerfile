FROM node:22-alpine

ARG APP_VERSION=local
ENV APP_VERSION=${APP_VERSION}

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci --omit=dev

COPY app.js ./

ENV NODE_ENV=production

EXPOSE 3000

USER node

CMD ["npm", "start"]

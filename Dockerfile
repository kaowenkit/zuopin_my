FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci --only=production

COPY . .

RUN rm -f .env

RUN mkdir -p logs public/uploads public/xlsxs public/connect

RUN chmod -R 755 logs public

# 安裝 wget
RUN apk add --no-cache wget

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD wget -qO- http://localhost:3000/health || exit 1

CMD ["npm", "start"]

ENV NODE_ENV=production
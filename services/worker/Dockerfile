FROM node:20-alpine

WORKDIR /app

RUN npm install -g pnpm

# ROOT package.json + lock file
COPY ../../package.json ../../pnpm-lock.yaml* ./

# SERVIS package.json
COPY package.json .

# tüm bağımlılıkları kur (devDeps dahil)
RUN pnpm install

COPY . .

CMD ["pnpm", "dev"]
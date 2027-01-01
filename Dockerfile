FROM node:22-bookworm-slim

ENV NODE_ENV=production

# Instalar ffmpeg y python3 para audio de voz (@discordjs/voice, DisTube y yt-dlp)
RUN apt-get update \
    && apt-get install -y --no-install-recommends ffmpeg python3 ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund && npm cache clean --force

COPY . .

EXPOSE 8000

CMD ["node", "src/index.js"]

# Backend API image for Hugging Face Spaces (Docker SDK).
# The GitHub Action copies backend/ next to this file and pushes it to the Space.
FROM node:22-slim

ENV NODE_ENV=production \
    PORT=7860 \
    MODEL_CACHE_DIR=/app/.model-cache

# Spaces run the container as user 1000 — the image's built-in "node" user
RUN mkdir -p /app && chown node:node /app
USER node
WORKDIR /app

COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --omit=dev

COPY --chown=node:node . .

# Download the embedding model at build time, not on every start
RUN npm run download-model

EXPOSE 7860
CMD ["node", "server.js"]

FROM node:24-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends python3 python3-venv ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY backend/package*.json ./backend/
RUN cd backend && npm ci --omit=dev
COPY ai-service/requirements.txt ./ai-service/requirements.txt
RUN python3 -m venv /opt/venv && /opt/venv/bin/pip install --no-cache-dir -r ai-service/requirements.txt
COPY --chown=node:node backend ./backend
COPY ai-service ./ai-service
ENV NODE_ENV=production PYTHON_BIN=/opt/venv/bin/python PYTHONUNBUFFERED=1 PORT=10000
EXPOSE 10000
USER node
CMD ["node", "backend/server.js"]


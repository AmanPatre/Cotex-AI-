FROM node:22-alpine

WORKDIR /app

COPY Services/chat/package*.json ./Services/chat/
COPY Services/chat/prisma ./Services/chat/prisma/
RUN cd Services/chat && npm install

COPY Services/chat ./Services/chat

WORKDIR /app/Services/chat

EXPOSE 8002

CMD ["npm", "start"]

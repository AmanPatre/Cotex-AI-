FROM node:22-alpine

WORKDIR /app

COPY Services/billing/package*.json ./Services/billing/
COPY Services/billing/prisma ./Services/billing/prisma/
RUN cd Services/billing && npm install

COPY Services/billing ./Services/billing

WORKDIR /app/Services/billing

EXPOSE 8004

CMD ["npm", "start"]

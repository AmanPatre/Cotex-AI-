FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY Services/auth/package*.json ./Services/auth/
COPY Services/auth/prisma ./Services/auth/prisma/
RUN cd Services/auth && npm install

COPY Services/auth ./Services/auth
COPY Shared ./Shared

WORKDIR /app/Services/auth

EXPOSE 8001

CMD ["npm", "start"]

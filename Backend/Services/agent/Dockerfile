FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY Services/agent/package*.json ./Services/agent/
RUN cd Services/agent && npm install

COPY Services/agent ./Services/agent
COPY Shared ./Shared

WORKDIR /app/Services/agent

EXPOSE 8003

CMD ["npm", "start"]

FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY ./Gateway/package*.json ./Gateway/
RUN cd Gateway && npm install

COPY Gateway ./Gateway
COPY Shared  ./Shared

WORKDIR /app/Gateway

EXPOSE 8000 

CMD ["npm","start"]








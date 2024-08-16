FROM node:18-alpine
RUN mkdir -p /usr/src/app
WORKDIR /usr/src/app
COPY package*.json ./
COPY tsconfig*json ./
RUN npm install
COPY . .
EXPOSE 3000
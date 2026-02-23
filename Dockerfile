FROM node:20-alpine AS deps
WORKDIR /workspace

COPY . .

RUN npm install

RUN npm build

EXPOSE 3000

CMD ["npm", "start"]
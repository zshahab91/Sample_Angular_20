FROM node:22-alpine

RUN npm install -g yarn --force

WORKDIR /app

COPY package.json yarn.lock ./

RUN yarn install

COPY . .

EXPOSE 3000

CMD [ "node", "api.js" ]
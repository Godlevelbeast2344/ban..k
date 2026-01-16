FROM node:20-alpine
WORKDIR /app
COPY packages/api/package*.json ./
COPY packages/db ./packages/db
COPY packages/shared ./packages/shared
COPY packages/api ./packages/api

RUN npm install -g typescript ts-node
RUN npm install

# Build the packages if necessary, or just run from source with ts-node
WORKDIR /app/packages/api
EXPOSE 8080
CMD ["npm", "run", "dev"]

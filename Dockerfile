# Builder Imagewith node base

FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install --legacy-peer-deps
COPY . .
RUN npm run build

# Build and runtime app

FROM node:18-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
RUN npm install angular-http-server -g
EXPOSE 3001
CMD [ "angular-http-server" , "--path=/app/dist/dalmiaproductionbooking", "-p" , "3001"]
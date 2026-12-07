FROM node:22-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY . .
# Run as an unprivileged user: the shop is vulnerable on purpose, the container should not be.
RUN useradd -m shop && chown -R shop:shop /app/data /app/public/images
USER shop
ENV NODE_ENV=production PORT=3000 NODE_NO_WARNINGS=1
EXPOSE 3000
CMD ["node", "app.js"]

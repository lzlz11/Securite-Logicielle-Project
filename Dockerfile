FROM node:22-slim
WORKDIR /app
# ping is needed by the admin network tool (challenge 3). Its cap_net_raw file capability is
# removed (cp drops it) because the container runs with cap_drop: ALL: ping then uses
# unprivileged ICMP sockets (net.ipv4.ping_group_range) instead.
RUN apt-get update && apt-get install -y --no-install-recommends iputils-ping  && rm -rf /var/lib/apt/lists/*  && cp /bin/ping /tmp/ping && mv /tmp/ping /bin/ping && chmod 755 /bin/ping
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY . .
# Run as an unprivileged user: the shop is vulnerable on purpose, the container should not be.
RUN useradd -m shop && chown -R shop:shop /app/data /app/public/images
USER shop
ENV NODE_ENV=production PORT=3000 NODE_NO_WARNINGS=1
EXPOSE 3000
CMD ["node", "app.js"]

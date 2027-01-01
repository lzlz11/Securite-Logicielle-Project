# The admin-tools container (challenge 3). Only this folder is sent to the build: no shop code and
# no flag can end up in the image.
FROM node:22-slim
WORKDIR /app
# The cap_net_raw file capability of ping is removed (cp drops it) because the container runs with
# cap_drop: ALL: ping then uses unprivileged ICMP sockets (net.ipv4.ping_group_range) instead.
RUN apt-get update && apt-get install -y --no-install-recommends iputils-ping  && rm -rf /var/lib/apt/lists/*  && cp /bin/ping /tmp/ping && mv /tmp/ping /bin/ping && chmod 755 /bin/ping
COPY ping.js server.js ./
RUN useradd -m tools
USER tools
ENV TOOLS_DIR=/tmp KILL_LEFTOVERS=1
EXPOSE 3001
CMD ["node", "server.js"]

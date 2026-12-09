FROM ghcr.io/fatedier/frps:v0.72.0

COPY frps.toml /etc/frp/frps.toml

EXPOSE 7000 8080

CMD ["-c", "/etc/frp/frps.toml"]

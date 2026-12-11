FROM node:22-alpine AS web
WORKDIR /src
COPY notices.json ./
COPY web/ ./web/
COPY tools/package.mjs tools/site.mjs ./tools/
RUN node tools/package.mjs

FROM rust:1.85-alpine AS server
WORKDIR /src
COPY server/ ./server/
COPY --from=web /src/out/site/ ./out/site/
COPY --from=web /src/out/site.headers ./out/site.headers
ENV RUSTFLAGS="-C target-feature=+crt-static"
RUN cargo build --manifest-path server/Cargo.toml --release --locked --offline

FROM scratch
LABEL org.opencontainers.image.version="0.8.2"
COPY --from=server /src/server/target/release/tennis-trace-server /tennis-trace
ENV TENNIS_BIND=0.0.0.0:8795
EXPOSE 8795
USER 65532:65532
ENTRYPOINT ["/tennis-trace"]

# syntax=docker/dockerfile:1
# UAW DevOps template — copy to the confirmed build context as Dockerfile only
# when the project's runtime is containerized. Replace base images and commands
# from confirmed evidence; pin tags or digests and run as non-root.

FROM <CONFIRMED_BUILD_IMAGE_TAG_OR_DIGEST> AS build
WORKDIR /app
# TODO: copy the confirmed manifests/lockfiles first and install reproducibly.
RUN echo "Configure the confirmed reproducible build stage from docs/OPERATIONS.md" >&2 && exit 1

FROM <CONFIRMED_RUNTIME_IMAGE_TAG_OR_DIGEST> AS runtime
WORKDIR /app
# TODO: create/switch to a non-root user and copy only confirmed runtime artifacts.
USER 10001:10001
# Uncomment after confirming the exposed port and healthcheck:
# EXPOSE <CONFIRMED_PORT>
# HEALTHCHECK --interval=<CONFIRMED_INTERVAL> CMD ["<CONFIRMED_HEALTHCHECK_COMMAND>"]
# Never bake secrets or .env files into image layers.
CMD ["sh", "-c", "echo 'Configure the confirmed start command from docs/OPERATIONS.md' >&2; exit 1"]

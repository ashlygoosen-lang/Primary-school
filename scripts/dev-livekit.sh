#!/usr/bin/env bash
# Local LiveKit server for development/testing (dev keys: devkey / secret). NOT for production.
set -euo pipefail
V=1.9.0; BIN=.data/livekit-server
mkdir -p .data
if [ ! -x "$BIN" ]; then
  curl -sL "https://github.com/livekit/livekit/releases/download/v$V/livekit_${V}_linux_amd64.tar.gz" | tar xz -C .data livekit-server
fi
echo "LiveKit dev server on ws://127.0.0.1:7880  (LIVEKIT_API_KEY=devkey LIVEKIT_API_SECRET=secret)"
exec "$BIN" --dev --bind 127.0.0.1 --node-ip 127.0.0.1

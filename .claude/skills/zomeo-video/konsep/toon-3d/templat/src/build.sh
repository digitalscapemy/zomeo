#!/bin/bash
# scene.js dicantum daripada src: bash scene/src/build.sh
cd "$(dirname "$0")"; cat a-asas.js b-dunia.js c-pelakon.js d-babak.js e-player.js > ../scene.js && cp ../scene.js _chk.mjs && node --check _chk.mjs && echo binaan ok; rm -f _chk.mjs

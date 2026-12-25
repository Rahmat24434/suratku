#!/bin/bash
set -euo pipefail
rm pasang.sh
echo 'df3719122afbea1bfb70b538ad6f34a569b97aacb9446cd2cd8b99b89191acd6  kirim.zip' | sha256sum -c
unzip -oq kirim.zip
rm kirim.zip
git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
git add -A
git commit -qm 'Dokumen baru: invoice, cover makalah, dan label undangan'
git push

#!/bin/bash
set -euo pipefail
rm pasang.sh
echo '494ca964406226fd636b721d0ce1f0084b0ac3d575a2b68db880c8176a3f9e0a  kirim.zip' | sha256sum -c
unzip -oq kirim.zip
rm kirim.zip
git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
git add -A
git commit -qm 'Sembilan belas surat baru: SK, berita acara, surat pengantar RT, magang, rekomendasi, dan lainnya'
git push

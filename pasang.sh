#!/bin/bash
set -euo pipefail
rm pasang.sh
echo '1eea44e6b2bf905e699845a18e1f76c2390126677a8f59fc5d11f63e3bf416e2  kirim.zip' | sha256sum -c
unzip -oq kirim.zip
rm kirim.zip
git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
git add -A
git commit -qm 'Tambah 14 dokumen: surat perjanjian, serah terima, dan dokumen usaha'
git push

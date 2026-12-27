#!/bin/sh
# 取思源宋体（SIL OFL 1.1），只保留游戏里用到的字。需要 python3 + fonttools + brotli。台词改过以后重跑一次。
set -e; cd "$(dirname "$0")/.."; T="${TMPDIR:-/tmp}/jx-font"; mkdir -p "$T" assets/fonts
node -e "
const fs=require('fs'),p=require('path');let s='';const w=d=>{for(const f of fs.readdirSync(d,{withFileTypes:true})){const q=p.join(d,f.name);if(f.isDirectory())w(q);else if(/\.(js|css)$/.test(f.name))s+=fs.readFileSync(q,'utf8')}};w('src');s+=fs.readFileSync('index.html','utf8');for(let i=32;i<127;i++)s+=String.fromCharCode(i);
fs.writeFileSync('$T/chars.txt',[...new Set(s)].filter(c=>c>=' ').join(''))"
for w in 600 700; do [ -f "$T/$w.ttf" ] || curl -fsS -A 'Mozilla/5.0' "$(curl -fsS -A 'Mozilla/5.0' "https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@$w" | grep -o 'https://[^)]*' | head -1)" -o "$T/$w.ttf"
python3 -m fontTools.subset "$T/$w.ttf" --text-file="$T/chars.txt" --flavor=woff2 --layout-features='*' --output-file="assets/fonts/jx-$w.woff2"; done; ls -l assets/fonts

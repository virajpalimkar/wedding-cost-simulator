#!/bin/sh
# Wraps the 3D page fragment into full HTML documents: docs/3dgame.html (local preview) and 3d.html (GitHub Pages).
set -e
cd "$(dirname "$0")"
mkdir -p docs
{
  printf '<!doctype html>\n<html lang="hi-Latn">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="description" content="Shaadi ka poora hisaab, 3D game me: tent, khana, sona, honeymoon, loan aur EMI.">\n<style>html,body{margin:0;height:100%%}[hidden]{display:none!important}img{max-width:100%%}</style>\n'
  cat wedding-cost-simulator-3d.html
  printf '\n</html>\n'
} > docs/3dgame.html
cp docs/3dgame.html 3d.html
echo "built 3d.html"

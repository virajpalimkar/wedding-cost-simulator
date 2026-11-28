#!/bin/sh
# Wraps the page fragment into a full HTML document: index.html is what GitHub Pages serves.
set -e
cd "$(dirname "$0")"
mkdir -p docs
{
  printf '<!doctype html>\n<html lang="hi-Latn">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="description" content="Shaadi ka poora hisaab: tent, khana, daaru, sona, honeymoon, loan aur EMI ka calendar. 2 minute ka game.">\n<style>html,body{margin:0;height:100%%}[hidden]{display:none!important}img{max-width:100%%}</style>\n'
  cat wedding-cost-simulator.html
  printf '\n</html>\n'
} > docs/index.html
cp docs/index.html index.html
echo "built index.html (and docs/index.html for local preview)"

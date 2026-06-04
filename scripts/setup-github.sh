#!/usr/bin/env bash
# 首次建立 GitHub 仓库并推送（需已安装 gh 且 gh auth login）
set -euo pipefail
cd "$(dirname "$0")/.."

if ! command -v gh >/dev/null 2>&1; then
  echo "请先安装 GitHub CLI: https://cli.github.com/"
  exit 1
fi

if [ ! -d .git ]; then
  git init
  git branch -M main
fi

git add -A
git status

echo ""
echo "将创建 public 仓库 crossborder-scout 并推送 main …"
read -r -p "继续? [y/N] " ans
if [ "${ans:-}" != "y" ] && [ "${ans:-}" != "Y" ]; then
  echo "已取消。手动命令："
  echo "  gh repo create crossborder-scout --public --source=. --remote=origin --push"
  exit 0
fi

gh repo create crossborder-scout --public --source=. --remote=origin --push

echo ""
echo "GitHub Pages: 在仓库 Settings → Pages → Source: GitHub Actions"
echo "隐私页: https://stevenchen0110.github.io/crossborder-scout/"

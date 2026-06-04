# GitHub Pages 一次性設定（CrossBorder Scout）

> 目标站点：`https://stevenchen0110.github.io/crossborder-scout/`  
> 隐私政策锚点：`https://stevenchen0110.github.io/crossborder-scout/#privacy`

## 1. 仓库命名

请将 GitHub 仓库命名为 **`crossborder-scout`**，并放在用户 **`stevenchen0110`** 下，以便 Pages URL 与 `extension/manifest.json` 中的 `homepage_url` / `privacy_policy` 一致。

若使用组织账号，请同步修改 manifest 与本文 URL。

## 2. 启用 GitHub Pages（推荐：GitHub Actions）

1. 打开仓库 **Settings → Pages**
2. **Build and deployment → Source** 选择 **GitHub Actions**（不要选 legacy 的 `gh-pages` 分支，除非您改用手动上传）
3. 将本仓库推送到 **`main`** 分支
4. 工作流 [`.github/workflows/deploy-privacy.yml`](../.github/workflows/deploy-privacy.yml) 会在 push 后自动：
   - 将 `privacy/` 目录作为站点根目录发布
   - `privacy/index.html` → 站点首页
   - 页内 `#privacy` → 隐私政策章节（Chrome 商店 `privacy_policy` 字段）

首次部署可在 **Actions** 页签查看 **Deploy privacy to GitHub Pages** 是否成功。

## 3. 验证

部署完成后在浏览器打开：

| URL | 用途 |
|-----|------|
| https://stevenchen0110.github.io/crossborder-scout/ | 扩展主页 / 商店 `homepage_url` |
| https://stevenchen0110.github.io/crossborder-scout/#privacy | 隐私政策（`privacy_policy`） |

## 4. Chrome 商店字段（已写入 manifest，上架前再确认可访问）

```text
homepage_url:     https://stevenchen0110.github.io/crossborder-scout/
privacy_policy:   https://stevenchen0110.github.io/crossborder-scout/#privacy
```

GitHub 源码链接仍可使用：`https://github.com/stevenchen0110/crossborder-scout`

## 5. 常见问题

| 问题 | 处理 |
|------|------|
| 404 | 确认 Pages Source 为 **GitHub Actions**；检查 Actions 是否绿 |
| 仓库名不是 crossborder-scout | URL 会变成 `.../你的仓库名/`，需改 manifest 或重命名仓库 |
| 只想更新隐私文案 | 编辑 `privacy/index.html` 或 `docs/privacy-policy.md` 后 push main |

## 6. 手动发布（备选）

若不用 Actions，可将 `privacy/` 内容推送到 `gh-pages` 分支根目录，并在 Pages 设置中选择 **Deploy from branch → gh-pages / (root)**。本仓库默认以 Actions 为准。

---

**最后更新**：2026-06-04

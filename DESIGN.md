# 双语文档显示与构建检查设计

## 模块边界

| 模块 | 职责 |
| --- | --- |
| `docs/assets/stylesheets/site.css` | 顶栏、导航断点、长公式及图像布局 |
| `overrides/` | 双语错误页、按需加载本地渲染脚本 |
| `hooks/` | 根据语言生成搜索索引，设置图片尺寸与延迟加载属性 |
| `docs/{zh,en}/products/zeroth-arm/tutorial/` | 同步修正公式、标注编写状态与缺少的配图 |
| `scripts/` 与 GitHub Actions | 校验构建结果及浏览器交互 |

## 行为与验收

- 宽度小于 960 px 使用抽屉，960 px 起固定左栏。1220 px 以下可在当前章节展开目录，1220 px 起使用右栏。
- 顶栏只显示一个搜索入口，语言列表位于视口内。窄屏保留仓库入口。
- 搜索结果使用当前语言，错误页提供两个语言版本的首页入口。保留站点的部署子路径。
- 公式及流程图按页面内容加载本地依赖。长公式允许局部滚动。图片保留原图，长章节延迟加载非首图并预留显示空间。
- 中英文内容同步标明未完成部分，保留现有章节路径和锚点。
- 执行双语覆盖检查、严格构建和浏览器测试，覆盖断点、搜索、错误页、公式、流程图与图片加载。

## 本地依赖

`docs/assets/vendor/` 保存 npm 发布包中的 MathJax 3.2.2（`es5/tex-chtml.js`、`es5/input/tex/extensions/boldsymbol.js`、`es5/output/chtml/fonts/woff-v2/`）和 Mermaid 11.12.2（`dist/mermaid.min.js`）。各目录附带原始许可。更新时校验 npm 发布包的 SHA-512 完整性并执行浏览器测试。

## 本地验证

在仓库根目录安装 `requirements.txt` 中的依赖。浏览器检查使用 Node.js、npm 和 Google Chrome，Playwright 安装在虚拟环境目录下。

```bash
.venv/bin/python scripts/check_translations.py
.venv/bin/python -m mkdocs build --strict
npm install --prefix .venv/docs-check --no-save --ignore-scripts --no-audit --no-fund playwright@1.56.1
NODE_PATH="$PWD/.venv/docs-check/node_modules" node scripts/check_site.cjs
```

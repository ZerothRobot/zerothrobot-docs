# Copyright (c) 2026-2027 zh
"""设置错误页的语言入口，按语言生成 Material 搜索索引。"""

import json
from pathlib import Path
from xml.sax.saxutils import escape

from mkdocs.plugins import event_priority


def on_template_context(context, template_name, config):
    if template_name == "404.html":
        # 仅修改错误页上下文，避免沿用最后一个文档页面的翻译链接。
        alternate = [
            {"name": "中文", "lang": "zh", "link": "index.html"},
            {"name": "English", "lang": "en", "link": "en/index.html"},
        ]
        context["config"] = dict(config, extra=dict(config.extra, alternate=alternate))
    return context


def on_post_page(output, page, config):
    # Material queries sitemap.xml below each hreflang URL. Here each URL is
    # a translated product page, and the two guides share the same section IDs.
    if page.meta.get("roborigo_product") and page.canonical_url and page.url.endswith("/"):
        sitemap = Path(page.file.abs_dest_path).with_name("sitemap.xml")
        sitemap.parent.mkdir(parents=True, exist_ok=True)
        sitemap.write_text(
            '<?xml version="1.0" encoding="UTF-8"?>\n'
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
            f"  <url><loc>{escape(page.canonical_url)}</loc></url>\n"
            "</urlset>\n",
            encoding="utf-8",
        )
    return output


@event_priority(-110)
def on_post_build(config):
    # 等待 i18n 完成所有语言的嵌套构建并合并索引。
    if config.plugins["i18n"].building:
        return
    root = Path(config.site_dir)
    index = Path("search/search_index.json")
    data = json.loads((root / index).read_text(encoding="utf-8"))
    entries = {"zh": [], "en": []}
    for entry in data["docs"]:
        location = entry["location"]
        if location.startswith("en/"):
            entries["en"].append(dict(entry, location=location.removeprefix("en/")))
        else:
            entries["zh"].append(entry)

    for language, docs in entries.items():
        path = root / ("en" if language == "en" else "") / index
        path.parent.mkdir(parents=True, exist_ok=True)
        payload = dict(data, docs=docs)
        path.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

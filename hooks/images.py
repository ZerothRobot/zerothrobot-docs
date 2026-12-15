# Copyright (c) 2026-2027 zh
"""为本地正文图片预留显示空间，延迟加载首图以外的图片。"""

import re
from pathlib import Path
from urllib.parse import unquote

import imagesize

IMAGE = re.compile(r'<img\b[^>]*?\bsrc="(?:\.\./)*(assets/[^"?#]+)"[^>]*>')


def on_page_content(html, page, config, files):
    root = Path(config.docs_dir).resolve()
    first = True

    def attributes(match):
        nonlocal first
        tag = match.group()
        path = (root / unquote(match[1])).resolve()
        if not path.is_relative_to(root) or not path.is_file():
            return tag

        attrs = []
        if not re.search(r'\s(?:width|height)=', tag):
            width, height = imagesize.get(path)
            if width > 0 and height > 0:
                attrs.extend([f'width="{width}"', f'height="{height}"'])
        if not first and ' loading=' not in tag:
            attrs.append('loading="lazy"')
        first = False
        return tag.replace("<img", "<img " + " ".join(attrs), 1) if attrs else tag

    return IMAGE.sub(attributes, html)

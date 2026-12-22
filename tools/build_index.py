#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""build_index.py —— 把目录里的文件（默认 .html）扫描成一张导航站风格的静态页面 index.html

设计参考常见「网址导航页」的做法：
  * 分类分区 + 卡片墙：一级目录 = 分类分区，页面 = 色块图标 + 标题 + 描述 的卡片，整卡可点；
  * 层级克制：导航站一般 3 层内，这里用 max_depth 控制（默认 2，更深的目录内容自动拉平进上层卡片墙）；
  * 搜索前置 + 吸顶工具栏：顶部固定搜索框 + 分类锚点 chips，滚动时高亮当前分类；
  * 卡片样式可按规则配置：rules.path 支持 icon / color / badge 等样式字段。

特性
  1. 多级目录分类：按文件夹层级生成 分类分区 → （子分组）→ 卡片，层级深度可配；
  2. 扫描格式可配置：默认 html / htm，可在配置文件里改（md、pdf、png 都行）；
  3. 规则可配置：按「相对路径」设置 priority、pin、visible、title、note、icon、color、badge；
  4. 零第三方依赖，只用标准库；生成的 index.html 内联 CSS/JS，离线双击可用。

用法
  python build_index.py                      # 扫脚本所在目录 → 同目录 index.html
                                             # 首次运行会自动生成带注释的 index.config.json
  python build_index.py -r ./notes           # 指定扫描根目录
  python build_index.py -c my.json --open    # 自定义配置并自动打开浏览器
  python build_index.py --init-config        # 生成配置模板 index.config.json
  python build_index.py --serve 8000         # 生成后启动本地 HTTP 服务

配置为 JSON（支持 // 与 /* */ 注释、末尾多余逗号），字段说明见 --help 或自动生成的
index.config.json 里的注释。
"""

from __future__ import annotations

import argparse
import copy
import fnmatch
import html
import json
import os
import re
import sys
import webbrowser
import zlib
from dataclasses import dataclass, field
from datetime import datetime
from pathlib import Path
from urllib.parse import quote

# --------------------------------------------------------------------------- #
# 默认配置（可被 index.config.json 覆盖；json 不支持注释，字段说明见 --help）
# --------------------------------------------------------------------------- #
DEFAULT_CONFIG: dict = {
    "title": "",                 # 页面标题，留空 = 用扫描根目录名
    "root": ".",                 # 扫描根目录，相对脚本目录；"." 表示脚本所在目录
    "output": "index.html",      # 输出文件名，相对 root（也可以写子目录，如 "dist/index.html"）
    "extensions": ["html", "htm"],
    "exclude": [".git", "node_modules", "__pycache__", ".idea", ".vscode", ".DS_Store"],
    "include_hidden": False,     # 是否扫描以 . 开头的文件 / 目录
    "dirs_first": True,          # 目录是否始终排在文件前面（影响分区 / 卡片的排序）
    "default_sort": "name",      # name | mtime | size（name 自然排序；mtime 新的在前；size 大的在前）
    "keep_empty_dirs": False,    # 是否保留扫描后没有任何可见文件的空目录
    "default_priority": 999,     # 没被规则命中时的默认 priority（越小越靠前）
    "max_depth": 2,              # 分组层级上限：1=只有一级分类分区；2=分类分区+二级子分组；更深内容自动拉平
    "root_group_title": "根目录",  # 根目录下直接放的散文件，归到哪个分类分区里
    "show_meta": True,           # 卡片底部是否显示 路径 / 大小 / 修改时间
    "rules": [],                 # 规则列表，见 --help 的 EPILOG
}

# --------------------------------------------------------------------------- #
# 配置文件模板（带注释；配置文件不存在时自动写出，--init-config 也写这份）
# 说明：这是 JSON 的超集写法（JSONC）——支持 // 行注释、/* */ 块注释、末尾多余逗号，
#       读取时由 strip_jsonc / strip_trailing_commas 清洗后再交给标准 json 解析。
#       模板里的示例规则全部以注释形式给出，不会真的生效，取消注释即可使用。
# --------------------------------------------------------------------------- #
CONFIG_TEMPLATE = """// index.config.json —— build_index.py 的配置文件
// 本质是 JSON，支持 // 行注释、/* */ 块注释，也允许对象/数组末尾多一个逗号。
// 改完保存，重新运行 python build_index.py 即可生效；删掉本文件会在下次运行时自动重新生成。
{
  // ── 页面与扫描范围 ──────────────────────────────────────────────
  "title": "",                 // 页面标题；留空 = 用扫描根目录名
  "root": ".",                 // 扫描根目录（相对脚本所在目录）；"." = 脚本所在目录
  "output": "index.html",      // 输出文件名（相对 root），如 "dist/list.html"

  // ── 扫描哪些文件 ────────────────────────────────────────────────
  "extensions": ["html", "htm"],   // 要扫描的后缀，不带点（如 ["html", "htm", "md"]）
  "exclude": [                     // 命中的目录 / 文件整棵跳过，支持通配符
    ".git",
    "node_modules",
    "__pycache__",
    ".idea",
    ".vscode",
    ".DS_Store"
  ],
  "include_hidden": false,     // 是否扫描以 . 开头的隐藏文件 / 目录

  // ── 层级与排序 ──────────────────────────────────────────────────
  "max_depth": 2,              // 分组层级上限：1=只有分类分区；2=分区+二级子分组；3+=继续嵌套
                               // 超过上限的目录不生成标题，文件自动拉平到上一层卡片墙
  "root_group_title": "根目录", // 根目录下散文件归入的分区名
  "dirs_first": true,          // 目录是否始终排在文件前面
  "default_sort": "name",      // 默认排序：name 自然排序 / mtime 新的在前 / size 大的在前
  "keep_empty_dirs": false,    // 是否保留扫描后没有可见文件的空目录
  "default_priority": 999,     // 没被规则命中时的默认优先级（越小越靠前）
  "show_meta": true,           // 卡片底部是否显示 路径 / 大小 / 修改时间

  // ── 规则 rules（按需取消注释使用）──────────────────────────────
  // 规则按书写顺序匹配，后写的规则覆盖前面规则的「同名字段」。
  // path 写法：
  //   "docs/a.html"     精确匹配某个文件
  //   "docs" 或 "docs/" 该目录本身及其下全部内容
  //   "docs/*.html"     glob 通配（* 会跨目录层级）
  // 字段：
  //   priority  整数，越小越靠前；visible: false 隐藏（目录则整棵不扫描）
  //   pin       置顶；title 展示别名；note 展示描述
  //   icon      图标字符（1~4 个字，默认取标题首字）
  //   color     主色 #rrggbb（可省略 #，控制图标底色 / 角标 / hover 描边）
  //   badge     角标文字，如 "推荐"、"NEW"
  // 注意：title / note / icon / color / badge 只作用于目标本身，不会传给子文件；
  //       priority / visible 对目录下的后代同样生效。
  "rules": [
    // 示例 1：置顶 + 改名 + 自定义图标配色角标
    // {
    //   "path": "docs/report.html",
    //   "pin": true,
    //   "priority": 1,
    //   "title": "月度报告",
    //   "note": "置顶 + 自定义样式示例",
    //   "icon": "报",
    //   "color": "#2563eb",
    //   "badge": "推荐"
    // },
    // 示例 2：隐藏整个目录
    // {
    //   "path": "archive/",
    //   "visible": false
    // }
  ]
}
"""

EPILOG = """
配置文件（index.config.json，JSON 格式，支持 // 与 /* */ 注释和末尾多余逗号）：
  配置文件不存在时会自动生成一份带注释的模板（-c 指定的路径不存在时同样会生成）；
  --init-config [PATH] 可随时把模板另存到指定位置；删掉配置文件后重跑即重新生成。

  字段：title / root / output / extensions / exclude / include_hidden /
  dirs_first / default_sort(name|mtime|size) / keep_empty_dirs / default_priority /
  max_depth / root_group_title / show_meta

  max_depth：分组层级上限，默认 2。
      1 → 只渲染一级「分类分区」，子目录里的文件全部拉平进该分区的卡片墙
      2 → 分类分区 + 二级「子分组」（默认）
      3+ → 继续嵌套子分组
      超过上限的目录不再生成标题，其下文件直接以卡片展示（卡片底部带完整路径）

  rules：规则列表，按书写顺序依次匹配，后面的规则覆盖前面规则的「同名字段」。
     path      相对 root 的 posix 路径（用 / 分隔，不带开头斜杠），支持四种写法：
                  "docs/a.html"   精确匹配某个文件
                  "docs"          该目录本身 + 其下所有内容（目录前缀）
                  "docs/"         同上，显式目录写法
                  "docs/*.html"   glob 通配（* 会跨目录层级，等价于匹配任意深度）
     priority  整数，越小越靠前，默认取 default_priority(999)；目录规则对其下后代同样生效
     visible   false 时隐藏该文件；路径指向目录时，整个目录不扫描、子内容也不展示
     pin       true 时在该组（分类 / 子分组 / 卡片）内无条件排到最前（只作用于目标本身）

     以下字段只作用于「目标本身」（不会把目录的展示样式带到子文件上）：
     title     展示用别名（卡片标题 / 分类分区名）
     note      展示用描述（卡片标题下的一行灰字 / 分区标题右侧的说明）
     icon      图标字符，1~4 个字符（如 "报"、"API"）；不配置时默认取标题首字
     color     主色，hex：#rgb / #rrggbb / #rrggbbaa（可省略 #）；控制图标底色、角标、hover 描边
     badge     角标文字（如 "推荐"、"NEW"），显示在卡片标题后

排序规则（优先级从高到低）：
  1) 置顶 pin=true 的排在组内最前；
  2) priority 小的在前；
  3) default_sort 指定的默认排序；
  4) dirs_first=true 时，目录（分类/子分组）排在文件（卡片）之前。
"""

# --------------------------------------------------------------------------- #
# 图标调色板：规则没配 color 时，按相对路径稳定取色（取深色系，保证图标白字可读）
# --------------------------------------------------------------------------- #
PALETTE = ["#2563eb", "#7c3aed", "#db2777", "#ea580c",
           "#059669", "#0891b2", "#4f46e5", "#65a30d"]

# 规则里 color 的合法写法：#rgb / #rrggbb / #rrggbbaa（允许不带 #）
_HEX_RE = re.compile(r"^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$")

# --------------------------------------------------------------------------- #
# 页面样式（导航站风格：卡片墙 + 吸顶搜索栏 + 分类锚点；内联进 index.html）
# --------------------------------------------------------------------------- #
PAGE_CSS = """
:root {
  --bg: #f4f6f9;
  --panel: #ffffff;
  --fg: #111827;
  --muted: #6b7280;
  --line: #e5e7eb;
  --accent: #2563eb;
  --pin-bg: #fff1e2;
  --pin-fg: #b45309;
  --shadow: 0 1px 2px rgba(16, 24, 40, .05), 0 1px 3px rgba(16, 24, 40, .05);
  --shadow-hover: 0 10px 24px rgba(16, 24, 40, .10);
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #0b0f15;
    --panel: #141a22;
    --fg: #e6edf3;
    --muted: #8b949e;
    --line: #26303b;
    --accent: #58a6ff;
    --pin-bg: #3a2a12;
    --pin-fg: #f0b45c;
    --shadow: 0 1px 2px rgba(0, 0, 0, .35);
    --shadow-hover: 0 10px 24px rgba(0, 0, 0, .45);
  }
}
* { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
body {
  margin: 0;
  background: var(--bg);
  color: var(--fg);
  font: 14px/1.55 -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
}
a { color: inherit; }
.wrap { max-width: 1120px; margin: 0 auto; padding: 0 20px; }

/* 顶部标题区 */
.hero { padding: 38px 0 14px; text-align: center; }
.hero h1 { margin: 0; font-size: 26px; font-weight: 700; letter-spacing: .3px; }
.hero .sub { margin: 6px 0 0; color: var(--muted); font-size: 13px; }

/* 吸顶工具栏：搜索框 + 分类锚点 */
.bar {
  position: sticky;
  top: 0;
  z-index: 20;
  background: var(--panel);
  border-bottom: 1px solid var(--line);
  box-shadow: var(--shadow);
}
.bar-inner {
  max-width: 1120px;
  margin: 0 auto;
  padding: 10px 20px;
  display: flex;
  align-items: center;
  gap: 14px;
}
.search { position: relative; flex: 0 1 380px; min-width: 0; }
.search svg {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  width: 16px;
  height: 16px;
  color: var(--muted);
  pointer-events: none;
}
.search input {
  width: 100%;
  padding: 9px 12px 9px 36px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--bg);
  color: var(--fg);
  font-size: 14px;
  outline: none;
}
.search input:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(37, 99, 235, .15); }
.chips { display: flex; gap: 6px; flex: 1; min-width: 0; overflow-x: auto; scrollbar-width: none; }
.chips::-webkit-scrollbar { display: none; }
.chip {
  flex: none;
  padding: 6px 12px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--panel);
  color: var(--fg);
  font-size: 13px;
  text-decoration: none;
  white-space: nowrap;
  transition: border-color .15s, color .15s, background .15s;
}
.chip:hover { border-color: var(--accent); color: var(--accent); }
.chip.active { background: var(--accent); border-color: var(--accent); color: var(--panel); }

/* 分类分区 */
main { padding-top: 6px; padding-bottom: 36px; }
.section { margin: 26px 0 30px; scroll-margin-top: 76px; }
.sec-head { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; margin: 0 0 12px; }
.sec-ico {
  width: 34px;
  height: 34px;
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: var(--c, var(--accent));
  color: #fff;
  font-weight: 700;
  font-size: 15px;
}
.sec-title { margin: 0; font-size: 18px; font-weight: 650; }
.cnt {
  flex: none;
  padding: 0 7px;
  border: 1px solid var(--line);
  border-radius: 999px;
  color: var(--muted);
  font-size: 11.5px;
  line-height: 18px;
}
.pin-badge {
  flex: none;
  padding: 0 7px;
  border-radius: 999px;
  background: var(--pin-bg);
  color: var(--pin-fg);
  font-size: 11.5px;
  line-height: 18px;
}
.sec-note { color: var(--muted); font-size: 12.5px; }

/* 卡片墙 */
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 12px; }
.card {
  display: flex;
  gap: 12px;
  padding: 12px 14px;
  min-height: 66px;
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 12px;
  text-decoration: none;
  box-shadow: var(--shadow);
  transition: transform .15s ease, box-shadow .15s ease, border-color .15s ease;
}
.card:hover { transform: translateY(-2px); border-color: var(--c, var(--accent)); box-shadow: var(--shadow-hover); }
.ico {
  width: 40px;
  height: 40px;
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: var(--c, var(--accent));
  color: #fff;
  font-weight: 700;
  font-size: 16px;
}
.body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.name-row { display: flex; align-items: center; gap: 6px; min-width: 0; }
.name { font-weight: 650; font-size: 14px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.badge {
  flex: none;
  padding: 0 7px;
  border-radius: 999px;
  background: var(--c, var(--accent));
  color: #fff;
  font-size: 11px;
  line-height: 18px;
}
.desc { color: var(--muted); font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.meta { display: flex; align-items: center; gap: 8px; margin-top: 2px; color: var(--muted); font-size: 11.5px; }
.meta .path { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.meta .tail { flex: none; white-space: nowrap; }

/* 二级及更深的分组 */
.subgroup { margin-top: 14px; padding-left: 14px; border-left: 2px solid var(--line); }
.sub-head { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin: 0 0 10px; font-size: 14.5px; font-weight: 650; }
.sub-name { font-size: 14.5px; }
.dot { width: 8px; height: 8px; flex: none; border-radius: 50%; background: var(--c, var(--accent)); }

.empty { padding: 40px 0; text-align: center; color: var(--muted); }
footer { padding: 0 0 30px; text-align: center; color: var(--muted); font-size: 12px; }
.hidden { display: none !important; }

@media (max-width: 720px) {
  .wrap { padding: 0 16px; }
  .hero { padding: 24px 0 10px; }
  .hero h1 { font-size: 21px; }
  .bar-inner { flex-wrap: wrap; gap: 8px; padding: 8px 16px; }
  .search { flex: 1 1 100%; }
  .chips { flex: 1 1 100%; }
  .grid { grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px; }
  .section { margin: 20px 0 24px; scroll-margin-top: 118px; }
}
@media (max-width: 460px) {
  .grid { grid-template-columns: 1fr; }
}
"""

# --------------------------------------------------------------------------- #
# 页面脚本：搜索过滤 + 分类锚点高亮（scrollspy）
# --------------------------------------------------------------------------- #
PAGE_JS = """
(function () {
  'use strict';
  var input = document.getElementById('q');
  var emptyTip = document.getElementById('empty');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var sections = Array.prototype.slice.call(document.querySelectorAll('.section'));

  // 搜索：按 data-search（路径 + 标题 + 描述）过滤卡片，空的子分组 / 分区级联隐藏
  function applyFilter() {
    var q = input.value.trim().toLowerCase();
    var cards = document.querySelectorAll('.card');
    var i, shown = 0;
    for (i = 0; i < cards.length; i++) {
      var hit = !q || (cards[i].dataset.search || '').indexOf(q) !== -1;
      cards[i].classList.toggle('hidden', !hit);
      if (hit) shown++;
    }
    var groups = document.querySelectorAll('.subgroup');
    for (i = 0; i < groups.length; i++) {
      groups[i].classList.toggle('hidden', !groups[i].querySelector('.card:not(.hidden)'));
    }
    for (i = 0; i < sections.length; i++) {
      var emptySec = !sections[i].querySelector('.card:not(.hidden)');
      sections[i].classList.toggle('hidden', emptySec);
      var chip = document.querySelector('.chip[data-for="' + sections[i].id + '"]');
      if (chip) chip.classList.toggle('hidden', emptySec);
    }
    emptyTip.hidden = !q || shown > 0;
  }
  input.addEventListener('input', applyFilter);

  // 滚动时高亮当前所在分区的锚点
  if ('IntersectionObserver' in window && sections.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        chips.forEach(function (c) { c.classList.toggle('active', c.dataset.for === en.target.id); });
      });
    }, { rootMargin: '-80px 0px -70% 0px', threshold: 0 });
    sections.forEach(function (s) { io.observe(s); });
  }
})();
"""


# --------------------------------------------------------------------------- #
# 数据模型与规则匹配
# --------------------------------------------------------------------------- #
@dataclass
class Entry:
    """树上的一个节点：文件或目录。"""

    rel: str                                   # 相对 root 的 posix 路径，根目录为 ""
    name: str                                  # 真实名字
    is_dir: bool = False
    size: int = 0
    mtime: float = 0.0
    children: list["Entry"] = field(default_factory=list)  # 仅目录使用
    # ---- 由 rules 计算出来的字段 ----
    pin: bool = False
    priority: int = 999
    visible: bool = True
    title: str = ""
    note: str = ""
    # ---- 由 rules 计算出来的样式字段（只作用于目标本身）----
    icon: str = ""
    color: str = ""
    badge: str = ""


def normalize_color(value: object) -> str:
    """校验 #rgb / #rrggbb / #rrggbbaa（可省略 #）；非法返回空串，避免任意样式注入。"""
    text = str(value or "").strip()
    if not text:
        return ""
    if not text.startswith("#"):
        text = "#" + text
    return text if _HEX_RE.match(text) else ""


def _classify(rel: str, pattern: str) -> str:
    """判断 rel 与规则 pattern 的关系，返回 'exact' / 'prefix' / ''。

    exact ：rel 就是规则目标本身（精确路径或 glob 命中）
    prefix：rel 是规则目标（目录）的后代
    pattern 写法：精确路径 "docs/a.html"、目录 "docs" 或 "docs/"、glob "docs/*.html"。
    """
    pattern = pattern.replace("\\", "/").strip()
    while pattern.startswith("./"):
        pattern = pattern[2:]
    if pattern in ("", "."):
        return "exact"
    is_dir_style = pattern.endswith("/")
    base = pattern.rstrip("/")
    if rel == base:
        return "exact"
    if not is_dir_style and fnmatch.fnmatch(rel, pattern):
        return "exact"
    if rel.startswith(base + "/"):
        return "prefix"
    return ""


def apply_rules(entry: Entry, rules: list, default_priority: int) -> None:
    """把 rules 依次套到 entry 上；后写的规则覆盖前面规则的字段。

    注意作用范围：
      * 命中目标本身（exact）时，pin / priority / visible / title / note / icon / color / badge 全部生效；
      * 只是目标的「后代」（prefix）时，只应用 priority / visible，
        避免目录规则里的展示字段污染到目录下所有子文件。
    """
    entry.priority = default_priority
    for rule in rules:
        if not isinstance(rule, dict):
            continue
        kind = _classify(entry.rel, str(rule.get("path", "")))
        if not kind:
            continue
        if "priority" in rule:
            try:
                entry.priority = int(rule["priority"])
            except (TypeError, ValueError):
                pass
        if "visible" in rule:
            entry.visible = bool(rule["visible"])
        if kind != "exact":
            continue
        if "pin" in rule:
            entry.pin = bool(rule["pin"])
        if "title" in rule:
            entry.title = str(rule["title"])
        if "note" in rule:
            entry.note = str(rule["note"])
        if "icon" in rule:
            entry.icon = str(rule["icon"]).strip()[:4]
        if "color" in rule:
            entry.color = normalize_color(rule["color"])
        if "badge" in rule:
            entry.badge = str(rule["badge"]).strip()[:12]


_NUM_SPLIT = re.compile(r"(\d+)")


def natural_key(text: str) -> list:
    """自然排序 key：让 file2 排在 file10 前面。"""
    parts: list = []
    for chunk in _NUM_SPLIT.split(text.lower()):
        if chunk.isdigit():
            parts.append((0, int(chunk), ""))
        elif chunk:
            parts.append((1, 0, chunk))
    return parts


def sort_entries(entries: list[Entry], cfg: dict) -> list[Entry]:
    """三层稳定排序：默认排序 → 置顶/priority → 目录优先。"""
    mode = str(cfg.get("default_sort", "name")).lower()

    def base_key(e: Entry):
        if mode == "mtime":
            return -e.mtime            # 新的在前
        if mode == "size":
            return -e.size             # 大的在前
        return natural_key(e.name)

    ordered = sorted(entries, key=base_key)
    ordered.sort(key=lambda e: (0 if e.pin else 1, e.priority))
    if cfg.get("dirs_first", True):
        ordered.sort(key=lambda e: 0 if e.is_dir else 1)
    return ordered


# --------------------------------------------------------------------------- #
# 扫描目录
# --------------------------------------------------------------------------- #
def count_files_under(path: Path, exts: set, include_hidden: bool) -> int:
    """快速统计某目录下符合扩展名的文件数（只用于被隐藏目录的计数，不建树）。"""
    total = 0
    for dirpath, dirnames, filenames in os.walk(path):
        if not include_hidden:
            dirnames[:] = [d for d in dirnames if not d.startswith(".")]
        for fname in filenames:
            if not include_hidden and fname.startswith("."):
                continue
            ext = fname.rsplit(".", 1)[-1].lower() if "." in fname else ""
            if ext in exts:
                total += 1
    return total


def scan_tree(root: Path, cfg: dict, output_rel: str) -> tuple[Entry, int]:
    """递归扫描 root，返回 (根节点, 被 visible=false 隐藏的文件数)。"""
    exts = {str(x).lower().lstrip(".") for x in (cfg.get("extensions") or [])}
    excludes = [str(x) for x in (cfg.get("exclude") or [])]
    rules = cfg.get("rules") or []
    include_hidden = bool(cfg.get("include_hidden", False))
    keep_empty = bool(cfg.get("keep_empty_dirs", False))
    default_priority = int(cfg.get("default_priority", 999))
    hidden_count = 0

    def ignored(name: str, rel: str) -> bool:
        # exclude 里写目录名或相对路径都可以，命中即整棵剪掉
        return any(fnmatch.fnmatch(name, p) or fnmatch.fnmatch(rel, p) for p in excludes)

    def build(path: Path, rel: str) -> Entry:
        nonlocal hidden_count
        node = Entry(rel=rel, name=path.name, is_dir=True)
        try:
            node.mtime = path.stat().st_mtime
        except OSError:
            node.mtime = 0.0
        apply_rules(node, rules, default_priority)
        if not node.visible:
            return node                               # 整个目录被隐藏：不递归、不扫描

        children: list[Entry] = []
        try:
            with os.scandir(path) as it:
                items = list(it)
        except OSError as exc:
            print(f"[warn] 无法读取目录 {path}: {exc}", file=sys.stderr)
            items = []

        for item in sorted(items, key=lambda x: x.name.lower()):
            name = item.name
            crel = f"{rel}/{name}" if rel else name
            if name.startswith(".") and not include_hidden:
                continue
            if ignored(name, crel):
                continue
            try:
                if item.is_dir(follow_symlinks=False):
                    sub = build(Path(item.path), crel)
                    if not sub.visible:
                        hidden_count += count_files_under(Path(item.path), exts, include_hidden)
                        continue                      # 目录被规则隐藏：整棵剪掉（但仍计入隐藏数量）
                    if not sub.children and not keep_empty:
                        continue                      # 扫描完是空目录：默认不展示
                    children.append(sub)
                elif item.is_file(follow_symlinks=False):
                    if crel == output_rel:
                        continue                      # 索引页自身不列进去
                    ext = name.rsplit(".", 1)[-1].lower() if "." in name else ""
                    if ext not in exts:
                        continue
                    st = item.stat()
                    leaf = Entry(rel=crel, name=name, is_dir=False,
                                 size=st.st_size, mtime=st.st_mtime)
                    apply_rules(leaf, rules, default_priority)
                    if not leaf.visible:
                        hidden_count += 1
                        continue
                    children.append(leaf)
            except OSError as exc:
                print(f"[warn] 跳过无法访问的条目 {crel}: {exc}", file=sys.stderr)

        node.children = sort_entries(children, cfg)
        return node

    return build(root, ""), hidden_count


# --------------------------------------------------------------------------- #
# HTML 渲染（导航站风格：分类分区 → 子分组 → 卡片）
# --------------------------------------------------------------------------- #
def esc(value: object) -> str:
    return html.escape(str(value), quote=True)


def human_size(num: int) -> str:
    if num < 1024:
        return f"{num} B"
    value = float(num)
    for unit in ("KB", "MB", "GB", "TB"):
        value /= 1024
        if value < 1024 or unit == "TB":
            return f"{value:.1f} {unit}"
    return f"{num} B"


def fmt_time(ts: float) -> str:
    """卡片上用的短时间格式（月-日 时:分），完整时间放不到窄卡片里。"""
    if not ts:
        return ""
    return datetime.fromtimestamp(ts).strftime("%m-%d %H:%M")


def count_files(entry: Entry) -> int:
    """目录下（递归）可见文件数。"""
    if not entry.is_dir:
        return 1
    return sum(count_files(c) for c in entry.children)


def collect_files(entry: Entry) -> list[Entry]:
    """递归收集目录下所有可见文件，保持当前排序顺序（用于超过 max_depth 时拉平）。"""
    out: list[Entry] = []
    for child in entry.children:
        if child.is_dir:
            out.extend(collect_files(child))
        else:
            out.append(child)
    return out


def card_title(entry: Entry) -> str:
    """卡片标题：优先用别名 title，否则用去掉扩展名的文件名。"""
    if entry.title:
        return entry.title
    if entry.is_dir:
        return entry.name
    if "." in entry.name:
        return entry.name.rsplit(".", 1)[0]
    return entry.name


def auto_color(entry: Entry) -> str:
    """规则没配 color 时，按相对路径稳定地取一个调色板颜色。"""
    if entry.color:
        return entry.color
    return PALETTE[zlib.crc32(entry.rel.encode("utf-8")) % len(PALETTE)]


def auto_icon(entry: Entry) -> str:
    """规则没配 icon 时，用标题首字当图标（中文取首字、英文取首字母大写）。"""
    if entry.icon:
        return entry.icon
    label = card_title(entry).strip()
    return label[:1].upper() if label else "·"


def get_max_depth(cfg: dict) -> int:
    """读取层级上限配置，非法值回退到默认 2，最小 1。"""
    try:
        value = int(cfg.get("max_depth", 2))
    except (TypeError, ValueError):
        value = 2
    return max(1, value)


def make_href_fn(root: Path, out_dir: Path):
    """生成「从 index.html 所在目录到目标文件」的相对链接（逐段 URL 编码）。"""
    def href(rel: str) -> str:
        target = root / rel
        try:
            relpath = os.path.relpath(target, out_dir)
        except ValueError:                       # Windows 跨盘符时无法相对，退回 file://
            return target.as_uri()
        return "/".join(quote(part) for part in relpath.replace(os.sep, "/").split("/"))
    return href


def render_card(entry: Entry, href_fn, show_meta: bool, extra_search: str = "") -> str:
    """一张导航卡片：色块图标 + 标题（+角标/置顶）+ 描述 + 底部路径/大小/时间。"""
    color = esc(auto_color(entry))
    icon = esc(auto_icon(entry))
    title = esc(card_title(entry))
    rel = esc(entry.rel)
    badge = f'<span class="badge">{esc(entry.badge)}</span>' if entry.badge else ""
    pin = '<span class="pin-badge">置顶</span>' if entry.pin else ""
    desc = f'<span class="desc">{esc(entry.note)}</span>' if entry.note else ""
    meta = ""
    if show_meta:
        tail = f"{human_size(entry.size)} · {fmt_time(entry.mtime)}"
        meta = (f'<span class="meta"><span class="path">{rel}</span>'
                f'<span class="tail">{esc(tail)}</span></span>')
    # 搜索用文本：路径 + 标题 + 描述 + 祖先分类名（小写），这样搜分类名也能筛出整个分类
    search = esc(" ".join([entry.rel, card_title(entry), entry.note, extra_search]).lower())
    return (
        f'<a class="card" href="{esc(href_fn(entry.rel))}" style="--c:{color}" '
        f'data-path="{rel}" data-search="{search}" title="{rel}">'
        f'<span class="ico" aria-hidden="true">{icon}</span>'
        f'<span class="body">'
        f'<span class="name-row"><span class="name">{title}</span>{badge}{pin}</span>'
        f'{desc}{meta}'
        f'</span></a>'
    )


def render_subgroup(dir_entry: Entry, depth: int, cfg: dict, href_fn,
                    parent_search: str = "") -> str:
    """二级及更深目录：显示为小标题分组；depth 超过 max_depth 的目录内容会被拉平到上一层卡片墙。"""
    max_depth = get_max_depth(cfg)
    show_meta = bool(cfg.get("show_meta", True))
    color = esc(auto_color(dir_entry))
    name = esc(dir_entry.title or dir_entry.name)
    pin = '<span class="pin-badge">置顶</span>' if dir_entry.pin else ""
    note = f'<span class="sec-note">{esc(dir_entry.note)}</span>' if dir_entry.note else ""
    # 拼上本层目录名，供卡片搜索用（搜子分组名也能筛选出该组内容）
    here_search = f"{parent_search} {card_title(dir_entry)}".strip()

    cards: list[str] = []
    subs: list[str] = []
    for child in dir_entry.children:
        if child.is_dir:
            if depth + 1 <= max_depth:
                subs.append(render_subgroup(child, depth + 1, cfg, href_fn, here_search))
            else:
                # 超出层级上限：不生成标题，把里面的文件全部拉平成卡片
                cards.extend(render_card(f, href_fn, show_meta, here_search)
                             for f in collect_files(child))
        else:
            cards.append(render_card(child, href_fn, show_meta, here_search))

    grid = f'<div class="grid">{"".join(cards)}</div>' if cards else ""
    return (
        f'<div class="subgroup">'
        f'<h3 class="sub-head"><span class="dot" style="--c:{color}"></span>'
        f'<span class="sub-name">{name}</span>'
        f'<span class="cnt">{count_files(dir_entry)}</span>{pin}{note}</h3>'
        f'{grid}{"".join(subs)}'
        f'</div>'
    )


def render_section(dir_entry: Entry, sid: str, cfg: dict, href_fn) -> str:
    """一级目录 = 一个分类分区：标题行（色块图标 + 名称 + 数量 + 描述）+ 卡片墙 + 子分组。"""
    max_depth = get_max_depth(cfg)
    show_meta = bool(cfg.get("show_meta", True))
    color = esc(auto_color(dir_entry))
    icon = esc(auto_icon(dir_entry))
    name = esc(dir_entry.title or dir_entry.name)
    pin = '<span class="pin-badge">置顶</span>' if dir_entry.pin else ""
    note = f'<span class="sec-note">{esc(dir_entry.note)}</span>' if dir_entry.note else ""
    sec_search = card_title(dir_entry)

    cards: list[str] = []
    subs: list[str] = []
    for child in dir_entry.children:
        if child.is_dir:
            if max_depth >= 2:
                subs.append(render_subgroup(child, 2, cfg, href_fn, sec_search))
            else:
                # max_depth=1：子目录内容全部拉平进本分区卡片墙
                cards.extend(render_card(f, href_fn, show_meta, sec_search)
                             for f in collect_files(child))
        else:
            cards.append(render_card(child, href_fn, show_meta, sec_search))

    grid = f'<div class="grid">{"".join(cards)}</div>' if cards else ""
    return (
        f'<section class="section" id="{sid}">'
        f'<header class="sec-head">'
        f'<span class="sec-ico" style="--c:{color}">{icon}</span>'
        f'<h2 class="sec-title">{name}</h2>'
        f'<span class="cnt">{count_files(dir_entry)}</span>{pin}{note}'
        f'</header>{grid}{"".join(subs)}'
        f'</section>'
    )


SEARCH_ICON = (
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '
    'stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/>'
    '<path d="M20 20l-3.5-3.5"/></svg>'
)


def render_page(root_entry: Entry, cfg: dict, stats: dict, href_fn) -> str:
    title = cfg.get("title") or root_entry.name or "目录索引"
    files = [c for c in root_entry.children if not c.is_dir]
    dirs = [c for c in root_entry.children if c.is_dir]

    # 根目录下的散文件单独归到一个分类分区（"根目录"），其余一级目录各一个分区
    blocks: list[tuple[str, str, str]] = []
    if files:
        root_name = str(cfg.get("root_group_title") or "根目录")
        fake = Entry(rel="", name=root_name, is_dir=True, children=files)
        blocks.append(("sec-root", root_name, render_section(fake, "sec-root", cfg, href_fn)))
    for i, d in enumerate(dirs, start=1):
        sid = f"sec-{i}"
        blocks.append((sid, d.title or d.name, render_section(d, sid, cfg, href_fn)))

    tree_html = "".join(b[2] for b in blocks)
    chips = "".join(
        f'<a class="chip" href="#{sid}" data-for="{sid}">{esc(name)}</a>'
        for sid, name, _ in blocks
    )
    chips_html = f'<nav class="chips" aria-label="分类">{chips}</nav>' if blocks else ""
    empty_attr = " hidden" if blocks else ""

    sub = (
        f"共 {stats['files']} 个文件 · {stats['dirs']} 个分类 · 隐藏 {stats['hidden']} 个"
        f" · 生成于 {stats['generated']}"
    )
    return f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<style>
{PAGE_CSS}
</style>
</head>
<body>
<header class="hero">
  <div class="wrap">
    <h1>{esc(title)}</h1>
    <p class="sub">{esc(sub)}</p>
  </div>
</header>
<div class="bar">
  <div class="bar-inner">
    <div class="search">
      {SEARCH_ICON}
      <input id="q" type="search" placeholder="搜索文件、路径或描述…" autocomplete="off" aria-label="搜索">
    </div>
    {chips_html}
  </div>
</div>
<main class="wrap" id="list">
{tree_html}
<p id="empty" class="empty"{empty_attr}>没有匹配的结果</p>
</main>
<footer>由 build_index.py 生成</footer>
<script>
{PAGE_JS}
</script>
</body>
</html>
"""


# --------------------------------------------------------------------------- #
# 配置加载与入口
# --------------------------------------------------------------------------- #
def strip_jsonc(text: str) -> str:
    """去掉 JSONC 里的 // 行注释与 /* */ 块注释（字符串内的 // 不动），保留换行以便报错行号准确。"""
    out: list[str] = []
    i, n = 0, len(text)
    in_str = False
    while i < n:
        ch = text[i]
        if in_str:
            out.append(ch)
            if ch == "\\" and i + 1 < n:          # 转义字符，原样带过
                out.append(text[i + 1])
                i += 2
                continue
            if ch == '"':
                in_str = False
            i += 1
            continue
        if ch == '"':
            in_str = True
            out.append(ch)
            i += 1
            continue
        nxt = text[i + 1] if i + 1 < n else ""
        if ch == "/" and nxt == "/":              # 行注释：吃到行尾（换行留着）
            i += 2
            while i < n and text[i] not in "\r\n":
                i += 1
            continue
        if ch == "/" and nxt == "*":              # 块注释：保留其中的换行
            i += 2
            while i + 1 < n and not (text[i] == "*" and text[i + 1] == "/"):
                if text[i] in "\r\n":
                    out.append(text[i])
                i += 1
            i += 2
            continue
        out.append(ch)
        i += 1
    return "".join(out)


def strip_trailing_commas(text: str) -> str:
    """去掉对象 / 数组末尾多余的逗号（如 [1, 2,] ），字符串内的内容不动。"""
    out: list[str] = []
    i, n = 0, len(text)
    in_str = False
    while i < n:
        ch = text[i]
        if in_str:
            out.append(ch)
            if ch == "\\" and i + 1 < n:
                out.append(text[i + 1])
                i += 2
                continue
            if ch == '"':
                in_str = False
            i += 1
            continue
        if ch == '"':
            in_str = True
            out.append(ch)
            i += 1
            continue
        if ch == ",":
            j = i + 1
            while j < n and text[j] in " \t\r\n":
                j += 1
            if j < n and text[j] in "}]":         # 逗号后面直接是 } 或 ] → 多余的
                i += 1
                continue
        out.append(ch)
        i += 1
    return "".join(out)


def parse_config_text(text: str) -> dict:
    """解析配置文件文本：先剥注释、去尾随逗号，再按标准 JSON 解析。"""
    data = json.loads(strip_trailing_commas(strip_jsonc(text)))
    if not isinstance(data, dict):
        raise ValueError("配置文件顶层必须是 JSON 对象")
    return data


def load_config(path: Path) -> dict:
    """读取配置：内置默认 + 用户 JSON（顶层字段覆盖，rules 整体替换）。

    配置文件不存在时自动写出一份带注释的模板（模板值即默认值，不影响本次运行）。
    """
    cfg = copy.deepcopy(DEFAULT_CONFIG)
    if path.is_file():
        try:
            data = parse_config_text(path.read_text(encoding="utf-8-sig"))
        except (OSError, json.JSONDecodeError, ValueError) as exc:
            raise SystemExit(f"[err] 配置文件解析失败 {path}: {exc}")
        cfg.update(data)
        print(f"[cfg] 使用配置: {path}")
        return cfg

    # 不存在：自动生成带注释的模板，失败也不阻塞运行
    try:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(CONFIG_TEMPLATE, encoding="utf-8")
        print(f"[cfg] 未找到配置文件，已自动生成带注释的模板: {path}")
        print("[cfg] 本次按默认配置运行；改完模板后重跑即可生效")
    except OSError as exc:
        print(f"[warn] 配置模板生成失败（按默认配置继续）: {path}: {exc}", file=sys.stderr)
    return cfg


def collect_stats(root_entry: Entry, hidden: int, cfg: dict, root: Path) -> dict:
    files = 0
    dirs = 0

    def walk(entry: Entry) -> None:
        nonlocal files, dirs
        for child in entry.children:
            if child.is_dir:
                dirs += 1
                walk(child)
            else:
                files += 1

    walk(root_entry)
    return {
        "files": files,
        "dirs": dirs,
        "hidden": hidden,
        "exts": [str(x).lower().lstrip(".") for x in (cfg.get("extensions") or [])],
        "generated": datetime.now().strftime("%Y-%m-%d %H:%M"),
        "root": str(root),
    }


def serve_dir(directory: Path, index_name: str, port: int) -> None:
    """生成后起一个本地 HTTP 服务，方便预览（Ctrl+C 停止）。"""
    import functools
    import http.server

    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(directory))
    try:
        httpd = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
    except OSError as exc:
        print(f"[err] 端口 {port} 启动失败: {exc}", file=sys.stderr)
        return
    url = f"http://127.0.0.1:{port}/{quote(index_name)}"
    print(f"[serve] {url}  （Ctrl+C 停止）")
    webbrowser.open(url)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n[serve] 已停止")
    finally:
        httpd.server_close()


def write_config_template(target: Path) -> int:
    """把带注释的配置模板写到指定路径（已存在则拒绝覆盖，避免冲掉用户改过的配置）。"""
    if target.exists():
        print(f"[err] 文件已存在，拒绝覆盖: {target}", file=sys.stderr)
        return 1
    try:
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(CONFIG_TEMPLATE, encoding="utf-8")
    except OSError as exc:
        print(f"[err] 模板写入失败: {target}: {exc}", file=sys.stderr)
        return 1
    print(f"[ok] 已生成配置模板: {target.resolve()}")
    return 0


def main(argv: list | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="build_index.py",
        description="扫描目录，把指定格式的文件生成一张导航站风格、可搜索的 index.html 索引页",
        epilog=EPILOG,
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    parser.add_argument("-r", "--root", help="扫描根目录（默认：配置里的 root，否则脚本所在目录）")
    parser.add_argument("-c", "--config", help="JSON 配置文件（默认找脚本目录下的 index.config.json）")
    parser.add_argument("-o", "--output", help="输出文件，相对 root（默认 index.html）")
    parser.add_argument("--init-config", nargs="?", const="index.config.json", metavar="PATH",
                        help="写出默认配置模板后退出（默认写到 ./index.config.json）")
    parser.add_argument("--open", action="store_true", help="生成后用默认浏览器打开")
    parser.add_argument("--serve", nargs="?", const="8000", metavar="PORT",
                        help="生成后启动本地 HTTP 服务并打开浏览器（默认 8000 端口）")
    args = parser.parse_args(argv)

    # 1) 生成配置模板后直接退出
    if args.init_config:
        return write_config_template(Path(args.init_config))

    script_dir = Path(__file__).resolve().parent

    # 2) 读配置：-c 指定 > 脚本目录下的 index.config.json > 内置默认
    cfg_path = Path(args.config).expanduser() if args.config else script_dir / "index.config.json"
    cfg = load_config(cfg_path)

    # 3) 确定扫描根目录：-r > 配置 root（相对脚本目录）> 脚本目录
    if args.root:
        root = Path(args.root).expanduser()
    elif cfg.get("root") and str(cfg["root"]) != ".":
        root = Path(str(cfg["root"])).expanduser()
        if not root.is_absolute():
            root = script_dir / root
    else:
        root = script_dir
    root = root.resolve()
    if not root.is_dir():
        print(f"[err] 扫描根目录不存在: {root}", file=sys.stderr)
        return 1

    # 4) 输出路径（默认 root/index.html）
    output_name = args.output or str(cfg.get("output") or "index.html")
    out_path = Path(output_name).expanduser()
    if not out_path.is_absolute():
        out_path = root / out_path
    out_path = out_path.resolve()
    try:
        output_rel = out_path.relative_to(root).as_posix()   # 用于跳过索引页自身
    except ValueError:
        output_rel = ""

    # 5) 扫描 + 渲染 + 写文件
    root_entry, hidden = scan_tree(root, cfg, output_rel)
    root_entry.visible = True                                 # 根节点始终视为可见
    stats = collect_stats(root_entry, hidden, cfg, root)
    href_fn = make_href_fn(root, out_path.parent)
    page = render_page(root_entry, cfg, stats, href_fn)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(page, encoding="utf-8")
    print(f"[ok] 索引已生成: {out_path}")
    print(f"     扫描根目录: {root}")
    print(f"     文件 {stats['files']} 个 / 分类 {stats['dirs']} 个 / 隐藏 {stats['hidden']} 个")

    # 6) 可选：起服务或直接打开
    if args.serve is not None:
        try:
            port = int(args.serve)
        except ValueError:
            print(f"[err] 端口不合法: {args.serve}", file=sys.stderr)
            return 2
        try:
            index_name = out_path.relative_to(root).as_posix()
        except ValueError:
            index_name = out_path.name
        serve_dir(root, index_name, port)
    elif args.open:
        webbrowser.open(out_path.as_uri())
    return 0


if __name__ == "__main__":
    sys.exit(main())

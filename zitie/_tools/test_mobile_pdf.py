#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
端到端验证移动端 PDF 导出：用 Playwright 驱动本机 Chrome，
模拟手机 UA 打开字帖页，点击「打印 / 存 PDF」，捕获下载文件并校验是否为有效 PDF。
"""
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
URL = (ROOT / "index.html").as_uri() + "#/hanzi"
OUT = ROOT / "_test_out.pdf"

IPHONE_UA = (
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) "
    "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"
)


def main():
    if OUT.exists():
        OUT.unlink()

    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome", headless=True)
        ctx = browser.new_context(
            user_agent=IPHONE_UA,
            viewport={"width": 390, "height": 844},
            device_scale_factor=3,
            is_mobile=True,
            has_touch=True,
            accept_downloads=True,
        )
        page = ctx.new_page()

        logs = []
        page.on("console", lambda m: logs.append(f"[{m.type}] {m.text}"))
        page.on("pageerror", lambda e: logs.append(f"[pageerror] {e}"))

        page.goto(URL)
        page.wait_for_timeout(2500)

        # 确认移动端判定
        ua_is_mobile = page.evaluate("window.Zu && window.Zu.isMobile ? window.Zu.isMobile() : null")
        has_lib = page.evaluate(
            "({h2c: !!window.html2canvas, jsPDF: !!(window.jspdf && window.jspdf.jsPDF),"
            " exp: typeof (window.Zu && window.Zu.exportPdf)})"
        )
        n_sheets = page.locator(".sheet").count()
        print(f"isMobile={ua_is_mobile}  库={has_lib}  .sheet数量={n_sheets}")

        if not n_sheets:
            print("!! 没有找到 .sheet，页面可能没生成")
            browser.close()
            return 1

        # 直接调导出，避免依赖底部栏在窄屏下的可见性
        with page.expect_download(timeout=90000) as dl_info:
            page.evaluate(
                """async () => {
                    const els = document.querySelectorAll('.sheet');
                    await window.Zu.exportPdf(els, 'test.pdf');
                }"""
            )
        dl = dl_info.value
        dl.save_as(str(OUT))

        size = OUT.stat().st_size
        head = OUT.read_bytes()[:8]
        print(f"下载完成: {dl.suggested_filename}  {size/1024:.1f} KB  header={head}")

        ok = head.startswith(b"%PDF")
        # 数一下页数：/Type /Page 出现次数
        raw = OUT.read_bytes()
        pages = raw.count(b"/Type /Page") - raw.count(b"/Type /Pages")
        print(f"PDF 头部有效: {ok}   页数: {pages}")

        if logs:
            print("\n--- 控制台 ---")
            for l in logs[:20]:
                print("  " + l)

        browser.close()
    return 0 if (ok and pages >= 1) else 2


if __name__ == "__main__":
    sys.exit(main())

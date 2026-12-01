/* 移动端 PDF 导出
   ----------------
   手机上点「打印」走的是 window.print()，而移动浏览器基本不给「另存为 PDF」
   这个选项，等于点了没反应。这里换一条路：把每张 .sheet 用 html2canvas
   截成位图，再用 jsPDF 按 A4 拼页，最后触发下载 —— 全程不依赖系统打印。

   两个要点：
   1. 预览是靠 CSS 变量 --sheet-zoom 的 zoom 属性缩放的。截图前必须临时把它
      还原成 1，否则拿到的是按屏幕缩放后的小图，打印会糊。那张变量只在
      @media screen 里生效，所以打印路径本来不受影响，不用管。
   2. 实时预览的纸有圆角和阴影，那是屏幕上的视觉效果，PDF 里不该有，
      截图期间一并摘掉。

   依赖：static/lib/html2canvas.min.js、static/lib/jspdf.umd.min.js（均已本地化） */
(function () {
  const Z = window.Zu;
  const A4_W = 210;   // mm
  const A4_H = 297;

  /* iPadOS 13+ 的 UA 伪装成 Macintosh，只看 UA 会漏判，补一个触摸点数判断。
     真 Mac 的 maxTouchPoints 是 0、iPad 是 5，所以 > 0 就够区分；
     写成 > 1 的话 iPad 会漏（部分浏览器/模拟环境只报 1）。 */
  function isMobile() {
    const ua = navigator.userAgent || '';
    if (/Android|iPhone|iPad|iPod|HarmonyOS|Windows Phone|Mobile/i.test(ua)) return true;
    return /Macintosh/.test(ua) && navigator.maxTouchPoints > 0;
  }

  /* ---------------- color() 兼容 ----------------
     app.css 里大量用了 color-mix()（田字格虚线、拼音行、卡片阴影都靠它）。
     Chrome 会把它算成 color(srgb 0.31 0.43 0.97 / 0.32) 这种现代颜色函数，
     而 html2canvas 1.4.1 只认 rgb()/rgba()/hsl()，一碰到就直接抛
     "Attempting to parse an unsupported color function"。
     改 CSS 显然不划算（几十处，且会破坏屏幕上的显示），所以在这里把
     getComputedStyle 包一层，把 color() 现算成 rgba() 再交出去。
     作用范围只限截图期间，结束立刻还原。 */
  const RE_COLOR_FN = /color\(\s*srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\s*\)/gi;

  function toRgba(str) {
    if (typeof str !== 'string' || str.indexOf('color(') < 0) return str;
    return str.replace(RE_COLOR_FN, (m, r, g, b, a) => {
      const R = Math.round(parseFloat(r) * 255);
      const G = Math.round(parseFloat(g) * 255);
      const B = Math.round(parseFloat(b) * 255);
      if (a == null) return 'rgb(' + R + ',' + G + ',' + B + ')';
      const A = a.slice(-1) === '%' ? parseFloat(a) / 100 : parseFloat(a);
      return 'rgba(' + R + ',' + G + ',' + B + ',' + A + ')';
    });
  }

  /* 返回还原函数 */
  function patchComputedStyle() {
    const orig = window.getComputedStyle;
    window.getComputedStyle = function (el, pseudo) {
      const cs = orig.call(window, el, pseudo);
      // 普通对象拷贝太重，用 Proxy 按需转换
      return new Proxy(cs, {
        get(target, prop) {
          const v = target[prop];
          if (typeof v === 'string') return toRgba(v);
          if (typeof v === 'function') return v.bind(target);
          return v;
        },
      });
    };
    return function restore() {
      window.getComputedStyle = orig;
    };
  }

  /* 生成期间盖一层遮罩：既挡住缩放还原那一下的跳动，也给出页数进度，
     否则多页时用户会以为卡死又点一次 */
  function makeMask() {
    const el = document.createElement('div');
    el.style.cssText =
      'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;' +
      'background:rgba(15,23,42,.55);-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px)';
    el.innerHTML =
      '<div style="background:#fff;border-radius:14px;padding:22px 26px;min-width:190px;text-align:center;' +
      "font-family:'PingFang SC','Microsoft YaHei',sans-serif;color:#1e293b;box-shadow:0 12px 40px rgba(0,0,0,.25)\">" +
      '<div style="font-weight:600;font-size:15px;margin-bottom:6px">正在生成 PDF</div>' +
      '<div data-tip style="font-size:13px;color:#64748b">准备中…</div>' +
      '<div style="margin-top:14px;height:4px;border-radius:2px;background:#e2e8f0;overflow:hidden">' +
      '<i data-bar style="display:block;height:100%;width:0;background:#4f6ef7;transition:width .18s"></i></div></div>';
    document.body.appendChild(el);
    return {
      set(text, p) {
        el.querySelector('[data-tip]').textContent = text;
        el.querySelector('[data-bar]').style.width = Math.min(100, p * 100).toFixed(1) + '%';
      },
      close() {
        el.remove();
      },
    };
  }

  /**
   * @param {Element[]|NodeList} sheets 每张纸的 DOM（.sheet）
   * @param {string} filename 下载文件名
   */
  Z.exportPdf = async function (sheets, filename) {
    const list = Array.prototype.slice.call(sheets || []);
    if (!list.length) {
      Z.toast('先生成字帖', 'warn');
      return;
    }
    if (!window.html2canvas || !window.jspdf) {
      Z.toast('PDF 组件没加载成功，刷新页面再试', 'warn');
      return;
    }

    const mask = makeMask();
    const root = document.documentElement;
    const prevZoom = root.style.getPropertyValue('--sheet-zoom');
    // 手机上留点内存余量：2 倍约 192dpi，打印足够清楚；桌面给到 2.6 倍更锐
    const scale = isMobile() ? 2 : 2.6;

    // 截图前把纸的圆角/阴影摘掉，PDF 里不该有这些屏幕效果
    const patched = list.map((el) => ({
      el,
      boxShadow: el.style.boxShadow,
      borderRadius: el.style.borderRadius,
    }));
    patched.forEach(({ el }) => {
      el.style.boxShadow = 'none';
      el.style.borderRadius = '0';
    });

    let restoreGCS = null;
    try {
      // 字体没就绪就截图，出来是默认字体
      try {
        await document.fonts.ready;
      } catch (e) {}

      // 手机停在「设置」tab 时预览区是 display:none，纸的宽高都是 0，截出来一片空白。
      // 正常点按钮已经会切过去，这里兜一次底（也覆盖直接调 API 的情况）。
      if (!list[0].getBoundingClientRect().width) {
        document.documentElement.dataset.mpane = 'preview';
        await new Promise((r) => setTimeout(r, 250));
      }

      // color(srgb …) → rgba(…)，见文件上方说明
      restoreGCS = patchComputedStyle();

      // 还原真实 A4 像素尺寸（详见文件头第 1 点）
      root.style.setProperty('--sheet-zoom', '1');
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });

      for (let i = 0; i < list.length; i++) {
        mask.set('第 ' + (i + 1) + ' / ' + list.length + ' 页', i / list.length);
        const el = list[i];
        const canvas = await window.html2canvas(el, {
          scale,
          backgroundColor: getComputedStyle(el).backgroundColor || '#ffffff',
          useCORS: true,
          logging: false,
        });
        if (i > 0) pdf.addPage();
        pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, A4_W, A4_H);
        // 主动缩小，让浏览器尽早回收这块内存（多页时很关键）
        canvas.width = canvas.height = 0;
      }

      mask.set('正在保存…', 1);
      pdf.save(filename || '字帖.pdf');
      mask.close();
      Z.toast('PDF 已生成，去「下载」里找', 'info');
    } catch (err) {
      mask.close();
      console.error('[exportPdf]', err);
      Z.toast('生成失败：' + (err && err.message ? err.message : err), 'warn');
    } finally {
      if (restoreGCS) restoreGCS();
      patched.forEach(({ el, boxShadow, borderRadius }) => {
        el.style.boxShadow = boxShadow;
        el.style.borderRadius = borderRadius;
      });
      if (prevZoom) root.style.setProperty('--sheet-zoom', prevZoom);
      else root.style.removeProperty('--sheet-zoom');
      if (Z.fitSheet) Z.fitSheet();   // 缩放比恢复后重新适配一次
    }
  };

  Z.isMobile = isMobile;
})();

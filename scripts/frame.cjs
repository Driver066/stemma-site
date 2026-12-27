const fs = require('node:fs')
const path = require('node:path')
const { repo, section } = require('./ingest.cjs')
const html = (x) =>
  String(x).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const num = (n) => String(n).padStart(2, '0')
const paths = {
  north: 'M5 19 19 5M6 5h13v13',
  next: 'M3 12h18m-7-7 7 7-7 7',
  back: 'M21 12H3m7-7-7 7 7 7',
  down: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
  plus: 'M5 12h14M12 5v14',
  lang: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'M5 5l14 14M19 5 5 19',
  zoom: 'M8 3H3v5M16 3h5v5M8 21H3v-5m13 5h5v-5',
  tick: 'M3 13l6 6L21 5',
  angle: 'M9 6l6 6-6 6',
  file: 'M5 3h9l5 5v13H5V3m9 0v6h5m-10 4h6m-6 4h4',
  code: 'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  screen: 'M3 4h18v13H3zM8 21h8m-4-4v4',
  atom: 'M13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0M3 3C8-2 26 16 21 21S-2 8 3 3M21 3C16-2-2 16 3 21S26 8 21 3',
}
const icon = (k, w = 18) =>
  `<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`
const write = (file, content) => {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, content)
}
function site(ctx, lang) {
  const zh = lang === 'zh-CN',
    t = (cn, en) => (zh ? cn : en)
  const { manual, sandbox } = ctx.data[lang],
    { tag, release, stats } = ctx
  const other = zh ? 'en/' : '',
    local = zh ? '' : 'en/'
  const first = 'manual/' + manual[0].id + '.html'
  const guide = (n, s = '') => {
    const m = manual.find((x) => x.num === n)
    return 'manual/' + m.id + '.html' + (s ? '#' + section(ctx, lang, n, s).anchor : '')
  }
  const change = repo + '/blob/' + tag + (zh ? '/CHANGELOG.zh-CN.md' : '/CHANGELOG.md')
  const out = 'dist/' + local
  const external = (url, title) =>
    `<a href="${html(url)}" target="_blank" rel="noopener">${html(title)} ${icon('north', 14)}</a>`
  const large = (id, alt, leading = false) =>
    `<button type="button" class="shot" aria-label="${t('放大查看', 'Enlarge')} · ${html(alt)}"><img width="2160" height="1350" src="${zh ? '' : '../'}assets/${lang}/${id}.png" alt="${html(alt)}" ${leading ? 'fetchpriority="high"' : 'loading="lazy"'}><span>${icon('zoom', 17)}</span></button>`
  function page(file, title, description, content, kind = '') {
    const nested = file.startsWith('manual/'),
      rel = nested ? '../' : '',
      root = rel + (zh ? '' : '../')
    const alt = root + other + file
    const logo = `<a href="${rel}index.html" class="brand"><img src="${root}assets/icon.png" width="41" height="41" alt="">Stemma</a>`
    const links = [
      ['features.html', t('功能', 'Features'), 'features'],
      [first, t('使用手册', 'Manual'), 'manual'],
    ]
    const output = `<!doctype html>
<html lang="${lang}"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${html(title)}</title><meta name="description" content="${html(description)}">
<link rel="icon" href="${root}assets/icon.png"><link rel="alternate" hreflang="${zh ? 'en' : 'zh-CN'}" href="${alt}">
<meta property="og:title" content="${html(title)}"><meta property="og:description" content="${html(description)}">
<meta name="theme-color" content="#f9fbff">
${nested ? '<link rel="stylesheet" href="' + root + 'assets/katex.min.css"><script defer src="' + root + 'assets/index-' + lang + '.js"></script>' : ''}
<link rel="stylesheet" href="${root}assets/site.css"><script defer src="${root}assets/site.js"></script>
</head><body class="${kind}">
<a class="skip" href="#content">${t('跳到正文', 'Skip to content')}</a>
<header class="top"><div class="wrap bar">${logo}
<nav id="nav" aria-label="${t('主导航', 'Main navigation')}">
${links.map(([link, label, k]) => `<a href="${rel + link}" ${kind === k ? 'aria-current="page"' : ''}>${label}</a>`).join('')}
${external(repo, 'GitHub')}</nav>
<div class="actions"><a class="language" href="${alt}" hreflang="${t('en', 'zh-CN')}" lang="${t('en', 'zh-CN')}">${icon('lang', 17)} ${t('English', '中文')}</a>
<a class="btn compact" href="${rel}download.html">${icon('down', 16)}${t('下载', 'Download')}</a>
<button class="toggle" aria-label="${t('菜单', 'Menu')}" aria-controls="nav" aria-expanded="false">${icon('menu', 21)}</button></div>
</div></header>
<main id="content">${content}</main>
<footer><div class="wrap end"><div>${logo}<p>© 2026 Xiaocheng Zhu · <a href="${root}assets/LICENSE.txt">GPL-3.0-or-later</a></p></div><div class="endlinks">
<a href="${rel}features.html">${t('功能目录', 'Features')}</a><a href="${rel + first}">${t('使用手册', 'Manual')}</a>
<a href="${rel}practice.html">${t('沙盒练习', 'Exercises')}</a> ${external(change, t('更新日志', 'Changelog'))} ${external(repo + '/issues', t('反馈问题', 'Report an issue'))}
${external(repo + '/tree/' + tag, t('软件源码', 'App source'))}<a href="${root}assets/notices.txt">${t('第三方许可', 'Notices')}</a>
</div></div></footer>
<dialog class="lightbox" aria-label="${t('应用截图', 'Screenshot')}"><form method="dialog"><button aria-label="${t('关闭', 'Close')}">${icon('close', 24)}</button></form><div class="zoomview"></div></dialog>
</body></html>`
    write(out + file, output)
  }
  return { ctx, manual, sandbox, other, lang, zh, t, guide, page, external, large, first, stats, release, tag, change }
}
module.exports = { html, icon, write, num, site }

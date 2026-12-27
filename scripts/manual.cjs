const { html, icon, write, num } = require('./frame.cjs')
const assert = require('node:assert/strict')
function manualPages({ ctx, lang, t, tag, manual, page, external }) {
  const { a } = ctx
  const target = (m, anchor) => m.id + '.html' + (anchor ? '#' + anchor : '')
  const index = []
  for (let i = 0; i < manual.length; i++) {
    const m = manual[i]
    const other = ctx.data[lang === 'en' ? 'zh-CN' : 'en'].manual[i]
    const lines = m.text.split('\n')
    const groups = [{ line: 1, text: '', anchor: '' }, ...m.sections]
    groups.forEach((h, j) => {
      const content = lines.slice(h.line - 1, groups[j + 1]?.line - 2 || undefined)
      const body = a.plainText(content.join(' ')).replace(/\s+/g, ' ').trim()
      if (h.text || body) index.push({ url: target(m, h.anchor), title: m.title, heading: h.text, body })
    })
    // Resolve anchors with the same rules as the manual in Stemma.
    let pos = 0
    const text = a
      .renderNote(m.text, {
        notePath: '',
        files: [],
        translate: a.createTranslator(lang),
        calloutLook: (k) => ({
          color: k === 'warning' ? 'gold' : 'blue',
          icon: 'M8 11V7 M8 4v.5 M15 8A7 7 0 1 1 1 8a7 7 0 0 1 14 0',
        }),
        calloutTitle: (k) => k,
      })
      .replace(
        /<h([2-6])>/g,
        (_, level) =>
          `<h${level} id="${html(m.sections[pos].anchor)}" data-translation="${html(other.sections[pos++].anchor)}">`,
      )
      .replace(/<a href="([^"]+)"/g, (all, url) => {
        if (/^(?:https?:|mailto:)/.test(url)) return all
        const link = a.manualTarget(url, m.id)
        const to = manual.find((x) => x.id === link?.chapter)
        assert.ok(to && (!link.anchor || to.sections.some((s) => s.anchor === link.anchor)), m.id + ' → ' + url)
        return '<a href="' + html(target(to, link.anchor)) + '"'
      })
      .replace(/<table(\s[^>]*)?>/g, '<div class="scroll-table" tabindex="0"><table$1>')
      .replaceAll('</table>', '</table></div>')
    assert.equal(pos, m.sections.length)
    assert.ok(!text.includes('katex-error') && !text.includes('src="stemma:'), m.id)
    const title = t('使用手册', 'Manual')
    const chapters = manual
      .map(
        (x, j) =>
          `<a href="${target(x)}" ${j === i ? 'aria-current="page"' : ''}><span>${num(x.num)}</span>${html(x.title)}</a>`,
      )
      .join('')
    const toc = m.sections
      .map((x) => `<a class="level-${x.level}" href="#${html(x.anchor)}">${html(x.text)}</a>`)
      .join('')
    const pageNav = (x, label) =>
      x ? `<a href="${target(x)}"><small>${label}</small>${html(x.title)}</a>` : '<span></span>'
    const body = `<div class="docs-grid">
      <aside class="library">
        <div class="manual-head"><b>${title}</b><small>${tag}</small>
        <button id="open-list" aria-controls="chapters" aria-expanded="false">${t('目录', 'Contents')} ${icon('menu', 16)}</button></div>
        <label class="field">${icon('search', 17)}<input type="search" id="find" aria-label="${t('搜索全部手册', 'Search manual')}" placeholder="${t('搜索全部手册', 'Search manual')}"><kbd>/</kbd></label>
        <div id="result" hidden aria-live="polite"></div>
        <nav id="chapters" aria-label="${title}">${chapters}</nav>
      </aside>
      <article class="reader"><div class="kicker">${title}　 /　${num(m.num)}</div><h1>${html(m.title)}</h1>
        <details class="toc-mobile"><summary>${t('本章目录', 'On this page')}</summary><div class="toc">${toc}</div></details>
        <div class="prose">${text}</div>
        <nav class="pager">${pageNav(manual[i - 1], t('← 上一章', '← Previous'))}${pageNav(manual[i + 1], t('下一章 →', 'Next →'))}</nav>
        <div class="source">${external(ctx.repo + '/blob/' + tag + '/manual/' + lang + '/' + m.file, t('手册原文', 'Chapter source'))} · ${t('桌面版按 F1 也能查阅', 'Press F1 to read in the desktop app')}</div></article>
      <aside class="onpage"><b>${t('本章目录', 'On this page')}</b><nav class="toc">${toc}</nav></aside>
    </div>`
    page(
      'manual/' + target(m),
      m.title + ' · Stemma ' + title,
      'Stemma ' +
        tag +
        ' · ' +
        m.title +
        ' · ' +
        m.sections
          .map((x) => x.text)
          .join(' / ')
          .slice(0, 130),
      body,
      'manual',
    )
  }
  write(
    'dist/assets/index-' + lang + '.js',
    'window.chapterIndex = ' + JSON.stringify(index).replaceAll('<', '\\u003c') + '\n',
  )
}
module.exports = { manualPages }

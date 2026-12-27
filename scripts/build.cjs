const fs = require('node:fs')
const path = require('node:path')
const { read, collect } = require('./ingest.cjs')
const { site, write } = require('./frame.cjs')
const { home, features, download, practice } = require('./pages.cjs')
const { manualPages } = require('./manual.cjs')
const root = path.resolve(process.argv[2] || 'upstream')
const release = JSON.parse(read(process.argv[3] || 'release.json'))
const ctx = collect(root, release)
const assets = 'dist/assets/'
fs.mkdirSync(assets, { recursive: true })
const copy = (src, dst) => fs.copyFileSync(src, assets + dst)
copy('ui/site.css', 'site.css')
copy('ui/site.js', 'site.js')
copy(path.join(root, 'build/icon.png'), 'icon.png')
copy(path.join(root, 'LICENSE'), 'LICENSE.txt')
const katex = path.dirname(require.resolve('katex'))
copy(katex + '/katex.min.css', 'katex.min.css')
fs.cpSync(katex + '/fonts', assets + 'fonts', { recursive: true })
write(
  assets + 'notices.txt',
  'Stemma © 2026 Xiaocheng Zhu · GPL-3.0-or-later\n' +
    'Manual, logo, coursework screenshots and rendered examples from ' +
    ctx.repo +
    '/tree/' +
    ctx.tag +
    '\nOriginal bilingual essay and writing screenshots from Stemma 0.16.1 for this website.' +
    '\n\nKaTeX\n' +
    read(katex + '/../LICENSE') +
    '\n\n' +
    read(path.join(root, 'THIRD-PARTY-NOTICES.md')),
)
if (ctx.files.every((f) => f.sha256)) {
  write('dist/SHA256SUMS.txt', ctx.files.map((f) => f.sha256 + '  ' + f.name + '\n').join(''))
}
for (const lang of ['zh-CN', 'en']) {
  fs.mkdirSync(assets + lang, { recursive: true })
  for (const id of ['overview', 'plot-features', 'lagrangian', 'chemistry-electrons', 'notebook', 'pdf-export']) {
    copy(path.join(root, 'docs/images', lang, id + '.png'), lang + '/' + id + '.png')
  }
  for (const file of ['essay.md', 'writing.png', 'writing-preview.png']) {
    copy(path.join('examples', lang, file), lang + '/' + file)
  }
  const view = site(ctx, lang)
  home(view)
  features(view)
  download(view)
  practice(view)
  manualPages(view)
}
const siteCommit = process.env.SITE_COMMIT
write(
  'dist/version.json',
  JSON.stringify({ version: ctx.tag, commit: ctx.sha, siteCommit, published: release.published_at, ...ctx.stats }, null, 2),
)
console.log('Built', ctx.tag, ctx.sha, ctx.stats)

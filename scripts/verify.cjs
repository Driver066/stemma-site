const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const { downloads, read } = require('./ingest.cjs')
const metadata = JSON.parse(read(process.argv[2] || 'release.json'))
const assets = downloads(metadata)
const stats = JSON.parse(read('dist/version.json'))
assert.equal(stats.version, metadata.tag_name)
assert.equal(stats.siteCommit, process.env.SITE_COMMIT)
if (stats.siteCommit !== undefined) assert.match(stats.siteCommit, /^[a-f0-9]{40}$/)
const base = new URL('https://test.invalid/stemma-site/')
const pages = fs.readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('.html'))
const texts = new Map(pages.map((f) => [f, read(path.join('dist', f))]))
assert.equal(pages.length, (stats.chapters + 4) * 2)
const refs = new Map([...texts].map(([f, s]) => [f, new Set([...s.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]))
let links = 0
function check(from, href) {
  if (/^(https?:\/\/|mailto:)/.test(href)) return
  const url = new URL(href, new URL(from, base))
  assert.ok(url.href.startsWith(base.href), from + ' links outside project: ' + href)
  const file = decodeURIComponent(url.pathname.slice(base.pathname.length))
  assert.ok(fs.existsSync(path.join('dist', file)), from + ' → ' + href)
  const anchor = decodeURIComponent(url.hash.slice(1))
  if (anchor) assert.ok(refs.get(file)?.has(anchor), from + ' → ' + file + ' missing #' + anchor)
  links++
}
for (const [file, s] of texts) {
  assert.equal((s.match(/<h1[ >]/g) || []).length, 1, file)
  assert.doesNotMatch(s, /class="katex-error"|href="(?:javascript:|file:)|src="(?:data:|https?:|file:)/i)
  for (const m of s.matchAll(/\s(?:href|src)="([^"]+)"/g)) check(file, m[1])
  if (file.includes('manual/')) {
    const other = file.startsWith('en/') ? file.slice(3) : 'en/' + file
    const translations = [...s.matchAll(/<h[2-6] id="([^"]+)" data-translation="([^"]+)"/g)]
    assert.equal(new Set(translations.map((m) => m[1])).size, translations.length, file + ' duplicate heading')
    for (const [, from, to] of translations) {
      assert.ok(
        texts.get(other).includes('id="' + to + '" data-translation="' + from + '"'),
        file + ' → ' + other + '#' + to,
      )
    }
  }
  if (file.endsWith('download.html')) {
    assert.deepEqual(
      [...s.matchAll(/data-install href="([^"]+)"/g)].map((m) => m[1]),
      assets.map((a) => a.url),
    )
    for (const f of assets) assert.ok(s.includes(f.name))
    if (assets.every((f) => f.sha256)) {
      assert.ok(s.includes('SHA256SUMS.txt'))
      assert.deepEqual(
        read('dist/SHA256SUMS.txt').trimEnd().split('\n'),
        assets.map((f) => f.sha256 + '  ' + f.name),
      )
    }
  }
}
for (const locale of ['zh-CN', 'en']) {
  const prefix = locale === 'en' ? 'en/' : ''
  const home = texts.get(prefix + 'index.html')
  const sampleURL = (prefix ? '../' : '') + 'assets/' + locale + '/essay.md'
  assert.ok(home.includes('href="#writing"'))
  assert.ok(home.includes('href="' + sampleURL + '" download="'))
  assert.equal(read('dist/assets/' + locale + '/essay.md'), read('examples/' + locale + '/essay.md'))
  for (const name of ['writing', 'writing-preview']) assert.ok(home.includes('/' + locale + '/' + name + '.png'))
  const idx = JSON.parse(read('dist/assets/index-' + locale + '.js').slice('window.chapterIndex = '.length))
  assert.equal(idx.filter((hit) => hit.heading).length, stats.sections)
  for (const item of idx) check(prefix + 'manual/01-getting-started.html', item.url)
  const exercises = texts.get(prefix + 'practice.html')
  assert.equal((exercises.match(/<details class="lesson"/g) || []).length, stats.topics)
  assert.equal((exercises.match(/<li><a href=/g) || []).length, stats.questions)
  const features = texts.get(prefix + 'features.html')
  assert.equal((features.match(/data-keywords="/g) || []).length, 10)
  assert.equal(
    new Set([...features.matchAll(/class="task-name" href="manual\/([\w-]+)\.html/g)].map((m) => m[1])).size,
    stats.chapters,
  )
  assert.equal(new Set([...features.matchAll(/class="practice"[^>]*>([^<]+)/g)].map((m) => m[1])).size, stats.topics)
  assert.ok(texts.get(prefix + 'manual/10-plotting.html').includes('class="plot"'))
  assert.ok(texts.get(prefix + 'manual/18-chemistry.html').includes('class="katex"'))
}
for (const f of ['assets/katex.min.css', 'assets/site.css']) {
  for (const m of read('dist/' + f).matchAll(/url\(([^)]+)\)/g)) check(f, m[1].replace(/['"]/g, ''))
}
for (const patch of [
  { tag_name: 'v1.2.3-beta' },
  { draft: true },
  { assets: metadata.assets.map((a) => ({ ...a, digest: 'invalid' })) },
  { prerelease: true },
  { published_at: null },
  { assets: metadata.assets.slice(0, 2) },
  { assets: metadata.assets.map((a) => ({ ...a, state: 'new' })) },
  { assets: metadata.assets.map((a) => ({ ...a, browser_download_url: 'https://wrong.invalid/' })) },
]) {
  assert.throws(() => downloads({ ...metadata, ...patch }))
}
assert.ok(!fs.readdirSync('dist', { recursive: true }).some((f) => /\.(exe|dmg|deb|AppImage)$/.test(f)))
console.log(
  stats.version,
  pages.length,
  'pages,',
  links,
  'internal references, both download pages and release guard tests passed',
)

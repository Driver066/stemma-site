const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const { registerHooks } = require('node:module')
const { pathToFileURL } = require('node:url')
const { execFileSync } = require('node:child_process')

const repo = 'https://github.com/Driver066/stemma'
const read = (file) => fs.readFileSync(file, 'utf8')
const list = (dir) => fs.readdirSync(dir).sort()
const lines = (s) => s.split(/\r?\n/)

// The list and every URL must come from the same published stable release.
function downloads(r) {
  assert.match(r.tag_name, /^v\d+\.\d+\.\d+$/)
  assert.ok(r.published_at && r.prerelease === false && r.draft === false)
  const v = r.tag_name.slice(1)
  assert.equal(r.html_url, repo + '/releases/tag/' + r.tag_name)
  const names = [
    'Stemma-' + v + '-arm64.dmg',
    'Stemma.Setup.' + v + '.exe',
    'Stemma-' + v + '-x86_64.AppImage',
    'stemma_' + v + '_amd64.deb',
  ]
  return names.map((name) => {
    const a = r.assets.find((a) => a.name === name)
    assert.ok(a && a.size > 0 && a.state === 'uploaded', 'Missing installer ' + name)
    const url = repo + '/releases/download/' + r.tag_name + '/' + name
    assert.equal(a.browser_download_url, url)
    if (a.digest) assert.match(a.digest, /^sha256:[0-9a-f]{64}$/)
    return { name, size: a.size, url, sha256: a.digest?.slice(7) }
  })
}

// Resolve only imports made by the desktop project's TS sources. Use the
// website's own small lockfile, not an Electron installation.
function loadApp(root) {
  const src = pathToFileURL(path.join(root, 'src') + path.sep).href
  registerHooks({
    resolve(id, ctx, next) {
      if (!ctx.parentURL?.startsWith(src)) return next(id, ctx)
      if (id.startsWith('.')) return next(id + '.ts', ctx)
      if (id === 'lz-string') return { shortCircuit: true, url: pathToFileURL(path.join(__dirname, 'lz.mjs')).href }
      return { shortCircuit: true, url: pathToFileURL(require.resolve(id)).href }
    },
  })
  const app = (id) => require(path.join(root, 'src', id + '.ts'))
  return {
    ...app('shared/manual'),
    ...app('shared/exercises'),
    ...app('shared/formulas/pack'),
    ...app('shared/lab/catalog'),
    ...app('shared/constants/table'),
    ...app('shared/colorThemes'),
    ...app('shared/i18n'),
    ...app('renderer/src/print/renderNote'),
  }
}

function collect(root, release, study = false) {
  const git = (...args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8' }).trim()
  const sha = git('rev-parse', 'HEAD')
  const files = downloads(release)
  const tag = release.tag_name
  if (!study) {
    assert.equal('v' + JSON.parse(read(path.join(root, 'package.json'))).version, tag)
    assert.equal(git('rev-parse', 'refs/tags/' + tag + '^{commit}'), sha)
    assert.equal(git('status', '--porcelain', '--untracked-files=no'), '')
  }
  const a = loadApp(root)
  const packs = list(path.join(root, 'formulas'))
    .filter((f) => f.endsWith('.yaml'))
    .map((f) => a.parsePack(read(path.join(root, 'formulas', f)), f))
  const constants = a.PHYSICAL_CONSTANTS
  const labs = a.labKinds.map((k) => [k, ...a.labTitles[k]])
  const themes = a.COLOR_THEMES
  const data = {}
  for (const lang of ['zh-CN', 'en']) {
    const dir = path.join(root, 'manual', lang)
    const manual = list(dir)
      .filter((f) => f.endsWith('.md'))
      .map((file) => {
        const md = read(path.join(dir, file))
        const chapter = a.readChapter(file, md)
        const sections = a.chapterHeadings(chapter)
        let cursor = 0
        const lns = lines(md)
        for (const section of sections) {
          const ln = lns.findIndex(
            (l, i) => i > cursor && /^#{2,6} /.test(l) && a.headingAnchor(l.replace(/^#+ /, '')) === section.anchor,
          )
          assert.ok(ln > 0, file + ' / ' + section.text)
          section.line = ln + 1
          cursor = ln
        }
        return { ...chapter, num: parseInt(file), sections, file }
      })
    const box = path.join(root, 'sandbox', lang)
    const sandbox = list(box)
      .filter((name) => /^\d\d /.test(name))
      .map((name) => {
        const files = list(path.join(box, name))
        const guide = files.find((f) => f.startsWith(lang === 'en' ? 'Guide - ' : '说明 - '))
        assert.ok(guide, name)
        const lessons = files
          .filter((f) => f.endsWith('.md'))
          .map((file) => {
            const s = read(path.join(box, name, file))
            const exercises = a.findExercises(s)
            const questions = exercises.map((q) => {
              assert.ok(!q.broken.length && q.checks.length, name + '/' + file + ' ' + q.title)
              return { title: q.title, line: lines(s.slice(0, q.lineFrom)).length }
            })
            return { file, questions }
          })
          .filter((x) => x.questions.length)
        assert.ok(lessons.length, name)
        return { num: parseInt(name), name, guide, lessons }
      })
    data[lang] = { manual, sandbox }
  }
  const sizes = (x) => x.sandbox.map((s) => [s.num, s.lessons.map((l) => l.questions.length).sort()])
  assert.deepEqual(sizes(data.en), sizes(data['zh-CN']))
  const structure = ({ manual }) => manual.map((c) => [c.id, c.sections.map((h) => h.level)])
  assert.deepEqual(structure(data.en), structure(data['zh-CN']), 'Check bilingual section order before publishing')
  const stats = {
    sections: data['zh-CN'].manual.flatMap((c) => c.sections).length,
    chapters: data.en.manual.length,
    topics: data.en.sandbox.length,
    lessons: data.en.sandbox.flatMap((s) => s.lessons).length,
    questions: data.en.sandbox.flatMap((s) => s.lessons.flatMap((l) => l.questions)).length,
    packs: packs.length,
    entries: packs.flatMap((x) => x.formulas).length,
    labs: labs.length,
    constants: constants.length,
    themes: themes.length,
  }
  return { a, data, stats, root, repo, sha, tag, candidate: study, files, release, packs, constants, labs, themes }
}
// The bilingual manuals have matching chapter ids and heading structure.
// Resolve stable editorial links by anchor even if an earlier section moves.
function section(ctx, lang, number, anchor) {
  const chapter = ctx.data[lang].manual.find((m) => m.num === number)
  assert.ok(chapter, 'Unknown manual chapter ' + number)
  if (!anchor) return { text: chapter.title, line: 1, anchor: '' }
  const source = ctx.data.en.manual.find((m) => m.id === chapter.id)
  const index = source.sections.findIndex((s) => s.anchor === anchor)
  assert.notEqual(index, -1, 'Check link to ' + source.id + '#' + anchor)
  return chapter.sections[index]
}
module.exports = { collect, read, downloads, repo, section }

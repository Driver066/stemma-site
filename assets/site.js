'use strict'
const $ = (query) => document.querySelector(query)
const all = (query) => Array.from(document.querySelectorAll(query))
const zh = document.documentElement.lang === 'zh-CN'
const words = (input) => input.value.trim().toLowerCase().split(/\s+/).filter(Boolean)
const setExpanded = (button, active) => button.setAttribute('aria-expanded', String(active))
const toggle = $('.toggle')
const closeNav = () => {
  setExpanded(toggle, false)
  $('#nav').classList.remove('open')
}
toggle.onclick = () => setExpanded(toggle, $('#nav').classList.toggle('open'))
document.addEventListener('click', (e) => {
  if (!e.target.closest('.bar')) closeNav()
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeNav()
})

// Only load images already in the page. In the large view click again to
// inspect small print on phones without shrinking the page itself.
const dialog = $('.lightbox')
const view = $('.zoomview')
all('.shot').forEach(
  (btn) =>
    (btn.onclick = () => {
      const img = btn.querySelector('img').cloneNode()
      img.loading = 'eager'
      view.replaceChildren(img)
      dialog.showModal()
      view.scrollTo(0, 0)
    }),
)
if ($('.morezoom')) $('.morezoom').onclick = () => $('.showcase .shot').click()
dialog.onclick = (e) => {
  if (e.target === dialog || e.target === view) dialog.close()
  else if (e.target.tagName === 'IMG') {
    const x = e.offsetX / e.target.width,
      y = e.offsetY / e.target.height
    e.target.classList.toggle('actual')
    view.scrollTo(x * e.target.width - view.clientWidth / 2, y * e.target.height - view.clientHeight / 2)
  }
}
const subjects = all('.subject')
if (subjects.length) {
  const tabs = all('.subject-btn')
  const language = $('.language')
  const languagePage = language.getAttribute('href')
  function choose(index) {
    subjects.forEach((item, i) => {
      item.classList.toggle('chosen', index === i)
      setExpanded(tabs[i], index === i)
      $('[data-screen="' + i + '"]').hidden = index !== i
    })
    language.href = languagePage + '#' + tabs[index].id
  }
  function followTopic() {
    const index = tabs.findIndex((tab) => '#' + tab.id === location.hash)
    if (index < 0) return
    choose(index)
    requestAnimationFrame(() => $('.section-title').scrollIntoView())
  }
  tabs.forEach((tab, i) => {
    tab.onclick = () => {
      choose(i)
      if (location.hash && location.hash !== '#' + tab.id) history.replaceState(null, '', '#' + tab.id)
    }
  })
  $('.essay-link').addEventListener('click', () => {
    if (location.hash === '#writing') followTopic()
  })
  window.addEventListener('hashchange', followTopic)
  followTopic()
  const toggleOrder = $('#try-order')
  toggleOrder.onclick = () => {
    const preview = $('#trial-image').hidden
    for (const key of ['image', 'text']) {
      $('#draft-' + key).hidden = preview
      $('#trial-' + key).hidden = !preview
    }
    setExpanded(toggleOrder, preview)
    toggleOrder.textContent = zh ? (preview ? '返回原稿' : '查看试排') : (preview ? 'View draft' : 'Preview order')
  }
}

const field = $('#filter')
if (field) {
  const buttons = all('[data-cat]')
  const groups = all('.group')
  const count = $('#matches')
  const empty = $('#nothing')
  const items = groups.map((group) => ({
    group,
    rows: Array.from(group.querySelectorAll('article'), (node) => ({
      node,
      search: (group.querySelector('h2').textContent + ' ' + node.textContent + ' ' + (node.dataset.keywords || '')).toLowerCase(),
    })),
  }))
  function filter() {
    const terms = words(field)
    const id = buttons.find((b) => b.getAttribute('aria-pressed') === 'true').dataset.cat
    let n = 0
    for (const { group, rows } of items) {
      let hits = 0
      for (const { node, search } of rows) {
        node.hidden = !terms.every((w) => search.includes(w))
        if (!node.hidden) hits++
      }
      group.hidden = hits === 0 || (id !== '' && group.id !== id)
      if (!group.hidden) n += hits
    }
    count.textContent = zh ? '共 ' + n + ' 项' : n + (n === 1 ? ' entry' : ' entries')
    empty.hidden = n !== 0
  }
  const language = $('.language')
  const to = language.getAttribute('href')
  function pick(b) {
    language.href = to + (b.dataset.cat ? '#' + b.dataset.cat : '')
    for (const other of buttons) other.setAttribute('aria-pressed', String(other === b))
    filter()
    if ($('.filter-row').getBoundingClientRect().y < 80) $('.filter-row').scrollIntoView()
  }
  field.addEventListener('input', filter)
  buttons.forEach((b) => (b.onclick = () => pick(b)))
  $('#clear').onclick = () => {
    field.value = ''
    pick(buttons[0])
    field.focus()
  }
  pick(buttons.find((b) => '#' + b.dataset.cat === location.hash) || buttons[0])
  window.addEventListener('pageshow', filter)
}

const find = $('#find')
if (find) {
  const nav = $('#chapters')
  const panel = $('#result')
  const listBtn = $('#open-list')
  const aside = $('.library')
  const close = () => {
    setExpanded(listBtn, false)
    nav.classList.remove('open')
  }
  listBtn.onclick = () => {
    if (find.value) {
      find.value = ''
      search()
    }
    setExpanded(listBtn, nav.classList.toggle('open'))
  }
  const index = window.chapterIndex.map((o) => ({
    ...o,
    name: (o.title + ' ' + o.heading).toLowerCase(),
    text: o.body.toLowerCase(),
  }))
  const el = (tag, text) => {
    const node = document.createElement(tag)
    node.textContent = text
    return node
  }
  function search() {
    const q = words(find)
    nav.hidden = !!q.length
    panel.hidden = q.length === 0
    panel.replaceChildren()
    if (!q.length) return
    close()
    const hits = index.filter((o) => q.every((w) => (o.name + ' ' + o.text).includes(w)))
    const rank = (o) =>
      q.every((w) => o.heading.toLowerCase().includes(w)) ? 0 : q.every((w) => o.name.includes(w)) ? 1 : 2
    hits.sort((a, b) => rank(a) - rank(b))
    if (!hits.length) {
      panel.append(el('p', zh ? '没有找到匹配的小节。' : 'No matching sections.'))
      return
    }
    for (const hit of hits) {
      const row = document.createElement('a')
      row.href = hit.url
      row.append(el('b', hit.heading ? hit.title + ' › ' + hit.heading : hit.title))
      const word = q.find((w) => hit.text.includes(w))
      const i = word ? hit.text.indexOf(word) : 0,
        start = Math.max(0, i - 18)
      const copy = el('span', (start ? '…' : '') + hit.body.slice(start, i))
      if (word) copy.append(el('mark', hit.body.slice(i, i + word.length)))
      copy.append(document.createTextNode(hit.body.slice(i + (word?.length || 0), i + 64)))
      row.append(copy)
      row.onclick = () => {
        find.value = ''
        search()
        close()
        find.blur()
      }
      panel.append(row)
    }
    panel.scrollTop = 0
  }
  find.oninput = search
  find.onkeydown = (e) => {
    if (e.isComposing) return
    if (e.key === 'Enter') panel.querySelector('a')?.click()
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      panel.querySelector('a')?.focus()
    }
  }
  panel.onkeydown = (e) => {
    if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return
    e.preventDefault()
    const row = e.target.closest('a')
    if (e.key === 'ArrowDown') row.nextElementSibling?.focus()
    else (row.previousElementSibling || find).focus()
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      find.value = ''
      search()
      close()
      find.blur()
    }
    if (e.key === '/' && e.target !== find && !dialog.open && !e.ctrlKey && !e.metaKey) {
      e.preventDefault()
      if (aside.getBoundingClientRect().top < 0) aside.scrollIntoView()
      find.focus()
    }
  })
  document.querySelector('.toc-mobile').addEventListener('click', (e) => {
    if (e.target.closest('a')) e.currentTarget.open = false
  })
  const active = nav.querySelector('[aria-current]')
  if (active && nav.clientHeight) nav.scrollTop = Math.max(0, active.offsetTop - nav.clientHeight / 2)
  const sections = all('.prose [data-translation]')
  const language = $('.language')
  const translatedPage = language.getAttribute('href')
  function translateLink() {
    const hash = location.hash
    const heading = sections.find((h) => '#' + encodeURIComponent(h.id) === hash)
    language.href = translatedPage + (heading ? '#' + heading.dataset.translation : '')
  }
  translateLink()
  window.addEventListener('hashchange', translateLink)
  const side = all('.onpage .toc a')
  let last = -1
  function update() {
    const i = sections.findLastIndex((heading) => heading.getBoundingClientRect().top <= 135)
    if (i === last) return
    side[last]?.removeAttribute('aria-current')
    side[i]?.setAttribute('aria-current', 'location')
    if (side[i] && side[i].offsetHeight) {
      const parent = $('.onpage')
      if (side[i].offsetTop < parent.scrollTop + 35 || side[i].offsetTop > parent.scrollTop + parent.clientHeight - 40)
        parent.scrollTop = side[i].offsetTop - parent.clientHeight / 2
    }
    last = i
  }
  document.addEventListener('scroll', update, { passive: true })
  window.addEventListener('pageshow', () => {
    search()
    update()
  })
}
const taskQuery = $('#lesson-query')
if (taskQuery) {
  const topics = all('#topics details')
  const link = $('.language')
  const reveal = () => {
    const topic = topics.find((d) => '#' + d.id === location.hash)
    link.hash = topic ? topic.id : ''
    if (!topic) return
    topic.open = true
    requestAnimationFrame(() => topic.scrollIntoView())
  }
  function showQuestions() {
    const terms = words(taskQuery)
    let count = 0
    for (const d of topics) {
      const name = d.querySelector('summary span').textContent
      let visible = 0
      for (const group of d.querySelectorAll('.exercise-group')) {
        const heading = group.querySelector('h3').textContent
        let size = 0
        for (const item of group.querySelectorAll('li')) {
          const content = (name + ' ' + heading + ' ' + item.textContent).toLowerCase()
          item.hidden = !terms.every((term) => content.includes(term))
          if (!item.hidden) size++
        }
        group.hidden = !size
        visible += size
      }
      d.hidden = !visible
      d.open = terms.length ? Boolean(visible) : '#' + d.id === location.hash
      count += visible
    }
    $('#found').textContent = zh ? '找到 ' + count + ' 题' : count + (count === 1 ? ' result' : ' results')
  }
  taskQuery.oninput = showQuestions
  window.addEventListener('hashchange', reveal)
  // The script is deferred. Open the linked exercise before the initial scroll,
  // without waiting for images, fonts, or a pageshow event on a slow connection.
  showQuestions()
  reveal()
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      showQuestions()
      reveal()
    }
  })
}

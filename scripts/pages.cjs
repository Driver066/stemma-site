const { html, icon, num } = require('./frame.cjs')
const { repo } = require('./ingest.cjs')

function home({ t, zh, page, guide, large, stats, tag, release }) {
  const lead = t(
    'Stemma 是一款免费的桌面编辑器。你可以查公式、画图、运行代码。',
    'Stemma is a free desktop editor for coursework. Check equations, plot functions and run code. ',
  )
  const essay = t('写课程论文', 'Writing an essay?')
  const writing = t('时，还能重排段落，导出带脚注的 Word 文档。', ' Rearrange paragraphs and export to Word with editable footnotes.')
  const intro = lead + essay + writing
  const sample = zh ? '谁还记得孔乙己.md' : 'Who remembers Kong Yiji.md'
  const sampleURL = (zh ? '' : '../') + 'assets/' + (zh ? 'zh-CN' : 'en') + '/essay.md'
  const subjects = [
    [
      t('数学', 'Math'),
      'plot-features',
      t('用公式画出一块区域', 'Plot a region from equations'),
      t(
        '写下不等式，看看哪些点同时满足它们。拖动参数改变曲线，沿图读出交点。安装 SymPy 后，还可以查看支持的精确解。',
        'Shade the points that satisfy several inequalities. Adjust a parameter and inspect an intersection. Install SymPy for exact answers where available.',
      ),
      10,
      'regions',
      t(
        '不等式区域、曲线族，以及正弦和余弦的交点',
        'A feasible region, a family of curves and a trigonometric intersection',
      ),
    ],
    [
      t('文科写作', 'Humanities'),
      'writing',
      t('先写掌柜，还是先写小伙计？', 'Whose story comes first?'),
      t(
        '用 300 字写一篇《孔乙己》短评。在大纲里试试两种段落顺序，满意再应用。统计字数时可以排除参考文献，导出 Word 后还能改脚注。',
        'Writing about Lu Xun’s “Kong Yiji”? Try putting the tavern boy before the shopkeeper in Outline. Exclude references from your word count and keep footnotes editable in Word.',
      ),
      16,
      'outline',
      t('《谁还记得孔乙己》里的段落摘要和字数目标', 'Paragraph summaries and a word goal for “Who remembers Kong Yiji”'),
    ],
    [
      t('物理', 'Physics'),
      'lagrangian',
      t('从拉格朗日量推到运动方程', 'Go from a Lagrangian to motion'),
      t(
        '在已知里声明变量和单位，推导时核对量纲。选好广义坐标，用本机的 SymPy 求出运动方程和哈密顿量。',
        'Declare variables and units and check dimensions along the way. Select generalized coordinates and use local SymPy to derive equations of motion and a Hamiltonian.',
      ),
      9,
      'lagrangians',
      t('由拉格朗日量求运动方程', 'Equations of motion from a Lagrangian'),
    ],
    [
      t('化学', 'Chemistry'),
      'chemistry-electrons',
      t('标出电子往哪里走', 'Show where the electrons go'),
      t(
        '画出孤对电子，从键或原子拉出弯箭头。移动原子时，箭头会跟着走。回到笔记，还能核对反应式中的原子数和电荷。',
        'Add lone pairs and pull curved arrows from bonds or atoms. Move an atom and its arrows follow. Back in the note, check whether atoms and charge balance.',
      ),
      18,
      'lone-pairs-charges-and-curved-arrows',
      t('有机反应机理中的电子和弯箭头', 'Lone pairs and curved arrows in a reaction mechanism'),
    ],
    [
      t('编程', 'Coding'),
      'notebook',
      t('让代码和说明挨在一起', 'Keep a result beside its code'),
      t(
        '把计算分到不同的 Notebook 单元格，逐格运行并保留图表。可以按课程选用 Python、Java、C 或 C++，运行需要对应的本地环境。',
        'Split a calculation into notebook cells, run them one at a time and keep the output. Choose Python, Java, C or C++ with the appropriate local tools.',
      ),
      12,
      'running',
      t('Jupyter 笔记本中的代码单元和输出', 'Code cells and their output in a Jupyter notebook'),
    ],
    [
      t('交作业', 'Submission'),
      'pdf-export',
      t('交稿前，先看每题在哪一页', 'Know where every answer starts'),
      t(
        '每道题从新页开始，先看分页预览，再复制题号和页码对照表。要让别人继续改稿，也能导出带脚注和常用可编辑公式的 Word 文档。',
        'Start each problem on a fresh page, preview breaks and copy a page map for Gradescope. For revisions, export a Word file with editable footnotes and common equations.',
      ),
      15,
      'handing-in-homework',
      t('PDF 导出中的分页预览', 'A PDF preview with page breaks'),
    ],
  ]
  const caption = t(
    '射程公式漏了个 2，右边用 Python 验算。',
    'Stemma flags a missing 2 in the range formula. Python checks the result.',
  )
  const cards = [
    [
      stats.entries,
      t('个公式库条目', 'library entries'),
      t(
        '在公式库搜「射程」，填入初速度和仰角，把结果连同单位写进笔记。',
        'Look up projectile range, substitute the launch speed and angle and insert the result with units.',
      ),
      7,
      'putting-numbers-into-a-formula',
      t('了解公式库', 'Formula library'),
    ],
    [
      stats.labs,
      t('个虚拟实验', 'virtual labs'),
      t(
        '以相同的初速，分别用 30° 和 60° 发射。比较落点和飞行时间，再把模拟读数放进表格。',
        'Launch at 30° and 60° with the same speed and height. Compare range and time in the air, then insert the simulated readings as a table.',
      ),
      26,
      'projectile-motion',
      t('查看抛体实验', 'Projectile lab'),
    ],
    [
      stats.questions,
      t('道沙盒练习', 'guided exercises'),
      t(
        '在「文件 → 打开测试沙盒」里找到「33 运动、场与波」。样例可以放心改，离开时会重置，做题进度会保留。',
        'Choose File → Open Sandbox and find 33 Motion, fields and waves. Practice files reset when you leave. Your progress stays.',
      ),
      23,
      'exercises-in-the-sandbox',
      t('查看这组练习', 'Browse these exercises'),
    ],
  ]
  const trial = t('先写小伙计，再写掌柜。应用前，正文顺序不变。', 'Try a new order before applying it to the draft')
  const body = `<section class="hero"><div class="gridpaper"></div>
<div class="wrap hero-inner">
<div class="pitch">
<a class="version" href="${release.html_url}"><span>${tag}</span> ${t('查看更新', 'Release notes')} ${icon('angle', 14)}</a>
<h1>${t('写下推导，<br><em>随手验算。</em>', 'Write it out.<br><em>Check as<br class="eng-break"> you go.</em>')}</h1>
<p>${lead}<a href="#writing" class="essay-link">${essay}</a>${writing}</p>
<div class="hero-cta"><a class="btn" href="download.html">${icon('down', 20)}${t('下载 Stemma', 'Get Stemma')}</a><a href="${guide(1)}" class="plain">${icon('book', 18)} ${t('使用手册', 'Manual')}</a></div>
<div class="platforms">macOS <span>·</span> Windows <span>·</span> Linux</div>
</div>
<div class="showcase">
<svg class="arc" viewBox="0 0 750 100" aria-hidden="true"><path d="M10 93Q270 -62 530 93" stroke="currentColor" fill="none" stroke-dasharray="4 6" stroke-width="1.6"/><path d="M10 93 121 27m-6 13 6-13-15-2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="270" cy="15.5" r="4.8" fill="currentColor"/><text x="244" y="50" fill="currentColor" font-family="Georgia,serif" font-style="italic" font-size="21">v<tspan baseline-shift="sub" font-size="14">y</tspan> = 0</text><path d="M7 93h80m-34 0q0-14-8-21" stroke="currentColor" stroke-width="1.5" fill="none"/><text x="60" y="81" fill="currentColor" font-family="Georgia,serif" font-style="italic" font-size="22">θ</text></svg>
${large('overview', caption, true)}
<div class="caption"><b>01</b> ${caption}<button class="morezoom">${t('放大', 'Enlarge')} ${icon('zoom', 13)}</button></div>
</div></div></section>
<div class="wrap proof"><div>${icon('file', 21)}<b>${t('文件留在本机', 'Local files')}</b><span>${t('直接打开普通文件夹或 Obsidian 库', 'Open a folder or an Obsidian vault')}</span></div>
<div>${icon('code', 21)}<b>${t('免费开源', 'Free and open source')}</b><span>GPL-3.0-or-later</span></div>
<div>${icon('screen', 21)}<b>${t('无需注册', 'No account required')}</b><span>${t('写笔记、画图和导出 PDF 都能离线完成', 'Write, plot and export PDFs offline')}</span></div></div>
<section id="subjects" class="wrap block">
<div class="section-title"><div><div class="kicker">${t('按学科看', 'By subject')}</div>
<h2>${t('这门课，用得上什么？', 'What are you working on?')}</h2></div>
<a href="features.html" class="readmore">${t('浏览全部功能', 'See all features')} ${icon('next')}</a></div>
<div class="subjects"><div class="sublist">
${subjects
  .map(
    (
      [tab, id, title, copy, ch, sec, alt],
      i,
    ) => `<div class="subject ${i ? '' : 'chosen'}"><button class="subject-btn" id="${id}" aria-expanded="${!i}" aria-controls="sub${i}"><span>${tab}</span> ${icon('angle', 17)}</button>
<div id="sub${i}" class="subbody"><h3>${title}</h3><p>${copy}</p>
<div class="subject-links"><a class="readmore" href="${guide(ch, sec)}">${id === 'writing' ? t('如何重排段落', 'Reorder paragraphs') : t('查看用法', 'Read the guide')} ${icon('next', 16)}</a>
${id === 'writing' ? `<a class="readmore" href="${sampleURL}" download="${sample}">${icon('down', 16)}${t('下载样稿（.md）', 'Sample essay .md')}</a>` : ''}</div></div></div>`,
  )
  .join('')}
</div><div class="subshots">${subjects.map(([, id, , , , , alt], i) => {
    const image = id === 'writing'
      ? `<div id="draft-image">${large(id, alt)}</div><div id="trial-image" hidden>${large('writing-preview', trial)}</div>`
      : large(id, alt)
    const caption = id === 'writing'
      ? `<span aria-live="polite"><span id="draft-text">${alt}</span><span id="trial-text" hidden>${trial}</span></span>
        <button id="try-order" aria-controls="trial-image" aria-expanded="false">${t('查看试排', 'Preview order')}</button>`
      : alt
    return `<div data-screen="${i}" ${i ? 'hidden' : ''}>${image}<div class="caption"><b>${num(i + 2)}</b> ${caption}</div></div>`
  }).join('')}</div></div></section>
<section class="pathway"><div class="wrap block">
<div class="kicker">${t('第一份作业', 'First assignment')}</div>
<h2>${t('同一个落点，两段飞行时间', 'One landing spot, two flight times')}</h2>
<p>${t('同一高度起落，忽略空气阻力。换个角度，球会飞得更远吗？', 'Launch and land at the same height, ignoring air resistance. Does a steeper angle always mean a longer flight?')}</p>
<div class="steps">${cards.map(([n, label, p, c, s, l]) => `<div><h3><strong>${n}</strong> ${label}</h3><p>${p}</p><a href="${c === 23 ? 'practice.html#topic-33' : guide(c, s)}" class="readmore">${l} ${icon('next', 17)}</a></div>`).join('')}</div>
</div></section>`
  page(
    'index.html',
    t('Stemma · 理工作业与论文写作', 'Stemma · A desktop editor for STEM coursework and essays'),
    intro,
    body,
    'home',
  )
}

function features({ t, lang, guide, page, ctx }) {
  const groups = require('./catalog.cjs').catalog(ctx, lang)
  const intro = t(
    '按任务找功能，点击标题查看用法。每项下方给出了桌面版中相关的沙盒主题。',
    'Find a task and select its title for instructions. Each entry includes a related topic in the desktop sandbox.',
  )
  const body = `<div class="wrap block catalog"><div class="kicker">Stemma ${ctx.tag}</div><h1>${t('功能目录', 'Features')}</h1><p class="lead">${intro}</p>
<div class="filter-row"><label class="field">${icon('search', 19)}<input id="filter" type="search" aria-label="${t('查找功能', 'Search features')}" placeholder="${t('搜索功能，如 量纲、论文、滴定…', 'Search dimensions, essays, titration…')}"></label>
<span id="matches" role="status"></span></div>
<div class="catalog-grid"><aside class="group-list"><button data-cat="" aria-pressed="true">${t('全部功能', 'All features')}</button>
${groups.map((g) => `<button data-cat="${g.id}" aria-pressed="false">${g.name}<small>${g.rows.length}</small></button>`).join('')}
</aside><div id="rows">
<div id="nothing" hidden>${t('没有找到相关功能。试试其他关键词，或', 'No matches. Try a different search or ')}<button class="readmore" id="clear">${t('清空筛选', 'reset filters')}</button></div>
${groups
  .map(
    (g) => `<section id="${g.id}" class="group"><h2>${g.name}</h2>
${g.rows
  .map(
    (
      r,
    ) => `<article${r.keywords ? ' data-keywords="' + html(r.keywords) + '"' : ''}><a class="task-name" href="manual/${r.chapter}.html${r.anchor ? '#' + r.anchor : ''}">${html(r.title)} ${icon('next', 16)}</a><div><p>${html(r.text)}</p>
${r.needs ? '<small class="needs">' + html(r.needs) + '</small>' : ''}
<a class="practice" href="practice.html#topic-${r.sample.slice(0, 2)}" title="${t('文件 → 打开测试沙盒', 'File → Open Sandbox')}">${t('沙盒', 'Sandbox')} · ${html(r.sample)}</a></div></article>`,
  )
  .join('')}</section>`,
  )
  .join('')}
</div></div></div>`
  page('features.html', t('功能目录 · Stemma', 'Features · Stemma'), intro, body, 'features')
}
function download({ ctx, t, zh, tag, release, guide, page, external, change }) {
  const [mac, win, linux, deb] = ctx.files
  const intro = t(
    '选择电脑对应的安装包。四个文件均由 Stemma 的 GitHub Releases 提供。',
    'Choose an installer for your computer. All four downloads come from Stemma’s GitHub Releases.',
  )
  const platforms = [
    [
      'mac',
      'macOS',
      'Apple silicon · DMG',
      mac,
      t(
        '仅适用于 Apple 芯片。打开磁盘映像，把 Stemma 拖到「应用程序」。',
        'For Apple silicon. Open the disk image and drag Stemma to Applications.',
      ),
    ],
    [
      'win',
      'Windows',
      t('安装程序 · EXE', 'Installer · EXE'),
      win,
      t('运行安装程序，按屏幕提示完成安装。', 'Run the installer and follow its prompts.'),
    ],
    [
      'linux',
      'Linux',
      'x86_64 · AppImage',
      linux,
      t(
        '赋予 AppImage 执行权限后打开。需要 FUSE 2 和 glibc 2.35 或更新版本。',
        'Make the AppImage executable, then open it. Requires FUSE 2 and glibc 2.35 or newer.',
      ),
    ],
    [
      'deb',
      'Debian / Ubuntu',
      'amd64 · DEB',
      deb,
      t(
        '用系统的软件安装器打开，或在下载目录使用 apt 安装。需要 glibc 2.35 或更新版本。',
        'Open in the system installer or use apt in your downloads folder. Requires glibc 2.35 or newer.',
      ),
    ],
  ]
  const body = `<div class="wrap block downloads"><div class="kicker">${t('桌面版', 'Desktop')} · ${tag}</div>
  <h1>${t('下载 Stemma', 'Download Stemma')}</h1>
  <p class="lead">${intro}</p>
  <div class="release-row">${release.published_at.slice(0, 10)} · ${external(release.html_url, t('发布说明', 'Release notes'))} ${external(change, t('更新日志', 'Changelog'))} ${external(repo + '/releases', t('历史版本', 'All versions'))}
  ${ctx.files.every((f) => f.sha256) ? `<a href="${zh ? '' : '../'}SHA256SUMS.txt">${t('SHA-256 校验值', 'SHA-256 checksums')}</a>` : ''}</div>
  <p class="notice">${t('macOS 和 Windows 安装包尚未经注册开发者签名。请先核实下载来源，再决定是否打开。', 'The macOS and Windows builds are not signed by a registered developer. Verify the download source before opening a file.')}</p>
  <div class="platform-list">${platforms
    .map(
      ([
        name,
        os,
        arch,
        f,
        p,
      ]) => `<article id="${name}"><section><h2>${os}</h2><small>${arch}</small></section><div><code>${html(f.name)}</code><p>${p}</p></div>
  <a class="btn compact" data-install href="${html(f.url)}" aria-label="${t('下载', 'Download')} ${html(f.name)}">${icon('down', 17)} ${t('下载', 'Download')} · ${(f.size / 1e6).toFixed(1)} MB</a></article>`,
    )
    .join('')}</div>
  <h2>${t('从安装到第一篇笔记', 'Your first note')}</h2>
  <div class="faq">${[
    [
      t('第一次打开', 'Opening for the first time'),
      t(
        '在 macOS 上，如果系统无法验证应用，请在「系统设置 → 隐私与安全性」检查对应提示。Windows 上如果 SmartScreen 提示风险，可在「更多信息」里检查应用名称。只继续安装你确认可信的文件。',
        'If macOS cannot verify the app, review the prompt in System Settings → Privacy & Security. In Windows SmartScreen, choose More info to check the application name. Only proceed with a file you trust.',
      ),
    ],
    [
      t('Linux 安装命令', 'Linux installation commands'),
      t(
        '在下载目录中，根据所选的文件运行对应命令。',
        'In your downloads folder, run the command for the package you chose.',
      ) +
        `<p>AppImage</p><pre>chmod +x ${linux.name}\n./${linux.name}</pre><p>Debian / Ubuntu</p><pre>sudo apt install ./${deb.name}</pre>`,
    ],
    [
      t('要先装 Python 或 LaTeX 吗？', 'Do I need Python or LaTeX?'),
      t(
        '写笔记、排公式、查公式库、画图、做虚拟实验和导出 PDF 都可以直接用。符号计算需要 Python 与 SymPy，识别公式需要本机模型。运行代码和 Notebook 需要对应的工具或内核。编译 .tex 需要 Tectonic 或安装了 latexmk 的 TeX 发行版。',
        'Notes, typeset math, the formula library, plots, virtual labs and PDF export work out of the box. Symbolic math needs Python and SymPy. OCR uses local models. Code and notebooks need their respective tools and kernels. Building .tex files needs Tectonic or a TeX distribution with latexmk.',
      ) + ` <a href="${guide(1, 'checking-what-is-installed')}">${t('检查运行环境', 'Check your environment')} →</a>`,
    ],
    [
      t('怎么开始练习？', 'Where should I start?'),
      t(
        '选「文件 → 打开测试沙盒」并打开「学习路线」。退出沙盒会清理样例副本。要保留的内容请先复制到自己的文件夹。',
        'Choose File → Open Sandbox and open Learning path. Copy anything you want to keep to your own folder before leaving the sandbox.',
      ) + ` <a href="${guide(23, 'exercises-in-the-sandbox')}">${t('沙盒练习', 'Sandbox exercises')} →</a>`,
    ],
  ]
    .map(([h, p]) => `<details><summary>${h} ${icon('plus', 18)}</summary><div>${p}</div></details>`)
    .join('')}</div></div>`
  page(
    'download.html',
    t('下载 Stemma · macOS、Windows 和 Linux', 'Download Stemma · macOS, Windows and Linux'),
    intro,
    body,
    'download',
  )
}

// The page lists original lesson titles only. The checks and files run in
// the desktop sandbox. Each feature link keeps the same topic across locales.
function practice({ ctx, t, zh, lang, sandbox, page, guide, external, stats }) {
  const intro = t(
    '在 Stemma 桌面版选「文件 → 打开测试沙盒」，按下面的编号找到文件夹。先读说明，再打开练习。',
    'In the desktop app, choose File → Open Sandbox. Find the numbered folder, read the guide and open the exercise note.',
  )
  const prefix = ctx.repo + '/blob/' + ctx.tag + '/sandbox/' + lang + '/'
  const body = `<div class="wrap block lessons">
    <div class="kicker">Stemma ${ctx.tag} · ${stats.topics} ${t('个主题', 'topics')} · ${stats.questions} ${t('道题', 'exercises')}</div>
    <h1>${t('沙盒练习索引', 'Sandbox exercises')}</h1>
    <p class="lead">${intro} <a href="${guide(23, 'exercises-in-the-sandbox')}">${t('查看用法', 'Read the guide')} →</a></p>
    <p class="hint">${t('这里可以查题目。答题和自动核对都在桌面版完成。离开沙盒会清理样例副本，做题进度会保留。', 'Browse the titles here. Work through them in Stemma for automatic feedback. Leaving the sandbox clears the sample files but keeps your progress.')}</p>
    <div class="filter-row"><label class="field">${icon('search', 18)}<input id="lesson-query" type="search" aria-label="${t('查找练习', 'Search exercises')}" placeholder="${t('搜索题目或文件夹', 'Search an exercise or topic')}"></label><span id="found" role="status"></span></div>
    <div id="topics">${sandbox
      .map((topic) => {
        const dest = (file) => prefix + encodeURIComponent(topic.name) + '/' + encodeURIComponent(file)
        return `<details class="lesson" id="topic-${num(topic.num)}"><summary><span>${html(topic.name)}</span><small>${topic.lessons.flatMap((l) => l.questions).length} ${t('题', 'exercises')} ${icon('plus', 18)}</small></summary>
      <section><p>${t('在桌面版打开测试沙盒，找到', 'In the desktop sandbox, go to')} <b>${html(topic.name)}</b> · ${external(dest(topic.guide), t('阅读说明', 'Read guide'))}</p>
        ${topic.lessons.map((l) => `<div class="exercise-group"><h3>${html(l.file)}</h3><ol>${l.questions.map((q) => `<li><a href="${dest(l.file)}?plain=1#L${q.line}" target="_blank" rel="noopener">${html(q.title)} ${icon('north', 12)}</a></li>`).join('')}</ol></div>`).join('')}
        <a class="readmore" href="#content">${t('回到索引', 'Back to index')} ↑</a>
      </section></details>`
      })
      .join('')}</div>
    </div>`
  page('practice.html', t('沙盒练习索引 · Stemma', 'Sandbox exercises · Stemma'), intro, body, 'practice-index')
}
module.exports = { home, features, download, practice }

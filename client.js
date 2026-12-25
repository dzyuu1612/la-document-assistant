const SVG_NS = 'http://www.w3.org/2000/svg'

const copy = {
  vi: {
    skipToMain: 'Chuyển đến nội dung chính',
    unlock: 'Mở khóa thư viện',
    unlockHelp: 'Chạy Chay.cmd trong thư mục Trang và dán mã từ cửa sổ lệnh. Mã thay đổi khi máy chủ khởi động lại.',
    code: 'Mã mở khóa',
    showCode: 'Hiện mã mở khóa',
    hideCode: 'Ẩn mã mở khóa',
    open: 'Mở thư viện',
    lock: 'Khóa',
    badCode: 'Mã chưa đúng hoặc đã hết hạn.',
    subtitle: 'Trợ lý tài liệu',
    local: 'Chạy trên máy',
    language: 'Ngôn ngữ',
    themeToDark: 'Chuyển sang giao diện tối',
    themeToLight: 'Chuyển sang giao diện sáng',
    library: 'Thư viện',
    add: 'Thêm tệp',
    search: 'Tìm tài liệu',
    clearSearch: 'Xóa tìm kiếm',
    pick: 'Chọn tệp',
    demo: 'Thử PDF mẫu',
    emptyTitle: 'Đọc và hỏi về tài liệu',
    emptyDescription: 'Thả tệp vào đây để đọc từng trang và tìm câu trả lời kèm nguồn.',
    formats: 'PDF, DOCX, TXT, PNG, JPG · Tối đa 15 MB',
    maxSize: 'Tối đa 15 MB',
    dropTitle: 'Thả tệp để thêm vào thư viện',
    emptyLibrary: 'Chưa có tài liệu',
    noMatches: 'Không tìm thấy tài liệu phù hợp.',
    remove: 'Xóa tài liệu',
    previous: 'Trang trước',
    next: 'Trang sau',
    blankPage: 'Trang này không có văn bản.',
    page: 'Trang',
    pageCounter: (page, count) => 'Trang ' + page + ' / ' + count,
    count: n => n + ' trang',
    assistant: 'Hỏi đáp',
    question: 'Hỏi về tài liệu này…',
    send: 'Gửi',
    composerHint: 'Enter để gửi · Shift+Enter xuống dòng',
    chatHint: 'Hỏi để tìm tên, ngày tháng, số liệu hoặc tóm tắt nội dung.',
    starters: [
      'Tóm tắt nội dung chính',
      'Liệt kê ngày và hạn quan trọng',
      'Trích xuất các số liệu chính'
    ],
    sources: 'Đoạn nguồn',
    jumpToPage: n => 'Chuyển đến trang ' + n,
    deleteTitle: 'Xóa tài liệu?',
    deleteDetail: name => 'Bạn có muốn xóa “' + name + '” khỏi thư viện?',
    cancel: 'Hủy',
    delete: 'Xóa',
    loading: 'Đang mở thư viện…',
    opening: 'Đang mở tài liệu…',
    extracting: 'Đang trích xuất văn bản…',
    asking: 'Đang tìm câu trả lời…',
    deleting: 'Đang xóa tài liệu…',
    tooLarge: 'Tệp vượt quá 15 MB.',
    unsupported: 'Chọn tệp PDF, DOCX, TXT, PNG hoặc JPG.',
    requestError: 'Không xử lý được yêu cầu. Vui lòng thử lại.',
    offline: 'Không kết nối được với ứng dụng. Hãy kiểm tra máy chủ rồi thử lại.',
    demoError: 'Không mở được PDF mẫu.'
  },
  en: {
    skipToMain: 'Skip to main content',
    unlock: 'Unlock library',
    unlockHelp: 'Run Chay.cmd in the Trang folder and paste the code from the terminal. It changes when the server restarts.',
    code: 'Unlock code',
    showCode: 'Show unlock code',
    hideCode: 'Hide unlock code',
    open: 'Open library',
    lock: 'Lock',
    badCode: 'Invalid or expired code.',
    subtitle: 'Document assistant',
    local: 'Runs locally',
    language: 'Language',
    themeToDark: 'Switch to dark theme',
    themeToLight: 'Switch to light theme',
    library: 'Library',
    add: 'Add file',
    search: 'Find a document',
    clearSearch: 'Clear search',
    pick: 'Choose file',
    demo: 'Try a sample PDF',
    emptyTitle: 'Read and ask about a document',
    emptyDescription: 'Drop a file here to read it page by page and ask questions with sources.',
    formats: 'PDF, DOCX, TXT, PNG, JPG · Up to 15 MB',
    maxSize: 'Up to 15 MB',
    dropTitle: 'Drop a file to add to the library',
    emptyLibrary: 'No documents yet',
    noMatches: 'No matching documents.',
    remove: 'Delete document',
    previous: 'Previous page',
    next: 'Next page',
    blankPage: 'This page has no text.',
    page: 'Page',
    pageCounter: (page, count) => 'Page ' + page + ' of ' + count,
    count: n => n + (n === 1 ? ' page' : ' pages'),
    assistant: 'Ask',
    question: 'Ask about this document…',
    send: 'Send',
    composerHint: 'Enter to send · Shift+Enter for newline',
    chatHint: 'Ask for a name, date, figure, or a summary.',
    starters: [
      'Summarize the main points',
      'List key dates and deadlines',
      'Extract the key figures'
    ],
    sources: 'Source excerpts',
    jumpToPage: n => 'Jump to page ' + n,
    deleteTitle: 'Delete document?',
    deleteDetail: name => 'Remove “' + name + '” from the library?',
    cancel: 'Cancel',
    delete: 'Delete',
    loading: 'Opening library…',
    opening: 'Opening document…',
    extracting: 'Extracting text…',
    asking: 'Finding an answer…',
    deleting: 'Deleting document…',
    tooLarge: 'This file exceeds 15 MB.',
    unsupported: 'Choose a PDF, DOCX, TXT, PNG, or JPG file.',
    requestError: 'The request could not be completed. Please try again.',
    offline: 'Could not reach the app. Check that the server is running and try again.',
    demoError: 'Could not open the sample PDF.'
  }
}

const element = id => document.getElementById(id)
const workspace = document.querySelector('.workspace')
const base = '/api/docs'

let authorization = ''
let language = 'vi'
try {
  const savedLang = localStorage.getItem('trang.language') ?? localStorage.getItem('la.language')
  if (savedLang === 'en') language = 'en'
} catch {}

let theme = 'light'
let hasStoredTheme = false
const colorSchemeQuery = typeof window.matchMedia === 'function'
  ? window.matchMedia('(prefers-color-scheme: dark)')
  : null
try {
  const savedTheme = localStorage.getItem('trang.theme')
  if (savedTheme === 'light' || savedTheme === 'dark') {
    theme = savedTheme
    hasStoredTheme = true
  } else if (colorSchemeQuery?.matches) {
    theme = 'dark'
  }
} catch {
  if (colorSchemeQuery?.matches) theme = 'dark'
}

let documents = []
let selected = null
let currentPage = 1
let pending = null
let pendingQuestion = null
let error = null
let dragDepth = 0
const conversations = new Map()
const drafts = new Map()
const t = key => copy[language][key]

function append(parent, type, text, className = '') {
  const node = document.createElement(type)
  if (className) node.className = className
  if (text !== '') node.textContent = text
  parent.append(node)
  return node
}

function createIcon(symbolId, size = 14) {
  const svg = document.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('width', String(size))
  svg.setAttribute('height', String(size))
  svg.setAttribute('aria-hidden', 'true')
  const use = document.createElementNS(SVG_NS, 'use')
  use.setAttribute('href', '#' + symbolId)
  svg.append(use)
  return svg
}

function fileBadgeMeta(filename) {
  const match = String(filename || '').match(/\.([a-z0-9]+)$/i)
  const raw = match ? match[1].toLowerCase() : ''
  if (raw === 'pdf') return {ext: 'pdf', label: 'PDF'}
  if (raw === 'docx') return {ext: 'docx', label: 'DOCX'}
  if (raw === 'txt') return {ext: 'txt', label: 'TXT'}
  if (raw === 'png' || raw === 'jpg' || raw === 'jpeg') return {ext: 'img', label: 'IMG'}
  return {ext: 'doc', label: 'DOC'}
}

function applyTheme(nextTheme, persist = false) {
  theme = nextTheme === 'dark' ? 'dark' : 'light'
  document.documentElement.dataset.theme = theme
  if (persist) {
    hasStoredTheme = true
    try { localStorage.setItem('trang.theme', theme) } catch {}
  }
  updateThemeButton()
}

function updateThemeButton() {
  const button = element('theme-toggle')
  if (!button) return
  const label = t(theme === 'dark' ? 'themeToLight' : 'themeToDark')
  button.setAttribute('aria-pressed', String(theme === 'dark'))
  button.setAttribute('aria-label', label)
  button.setAttribute('title', label)
}

function updatePasswordToggle() {
  const pass = element('pass')
  const toggle = element('toggle-pass')
  if (!pass || !toggle) return
  const visible = pass.type === 'text'
  const label = t(visible ? 'hideCode' : 'showCode')
  toggle.setAttribute('aria-pressed', String(visible))
  toggle.setAttribute('aria-label', label)
  toggle.setAttribute('title', label)
}

function localize() {
  document.documentElement.lang = language
  document.title = 'Trang · ' + t('subtitle')
  element('vi').setAttribute('aria-pressed', String(language === 'vi'))
  element('en').setAttribute('aria-pressed', String(language === 'en'))
  const attributes = {label: 'aria-label', title: 'title', placeholder: 'placeholder'}
  for (const [key, attribute] of Object.entries(attributes)) {
    for (const item of document.querySelectorAll('[data-' + key + ']')) {
      const copyKey = item.dataset[key]
      if (copyKey && typeof t(copyKey) === 'string') {
        item.setAttribute(attribute, t(copyKey))
      }
    }
  }
  for (const item of document.querySelectorAll('[data-copy]')) {
    const copyKey = item.dataset.copy
    if (copyKey && typeof t(copyKey) === 'string') {
      item.textContent = t(copyKey)
    }
  }
  updateThemeButton()
  updatePasswordToggle()
}

function resizeQuestion() {
  const field = element('question')
  if (!field) return
  const value = field.value
  if (!value) {
    field.rows = 1
    return
  }
  const approxCols = Math.max(24, Math.floor((field.clientWidth || 280) / 8.2))
  let rows = 0
  for (const line of value.split('\n')) {
    rows += Math.max(1, Math.ceil((line.length || 1) / approxCols))
  }
  field.rows = Math.min(5, Math.max(1, rows))
}

function updateSearchAffordance() {
  const search = element('search')
  const clear = element('search-clear')
  const wrapper = search.closest('.search-field')
  const hasValue = Boolean(search.value)
  clear.hidden = !hasValue
  wrapper.classList.toggle('has-value', hasValue)
}

function updateControls() {
  const busy = Boolean(pending)
  for (const button of document.querySelectorAll('.workspace button')) {
    button.disabled = busy
  }
  const unlockSubmit = element('unlock-submit')
  if (unlockSubmit) unlockSubmit.disabled = busy
  element('prev').disabled = busy || !selected || currentPage <= 1
  element('next').disabled = busy || !selected || currentPage >= selected.pages.length
  element('question').readOnly = busy
  element('send').disabled = busy || !selected || !element('question').value.trim()
  updateSearchAffordance()
  const status = element('status')
  status.textContent = pending ? t(pending) : error ? (error.key ? t(error.key) : error.message) : ''
  status.dataset.state = pending ? 'busy' : error ? 'error' : 'ready'
}

function uiError(key) {
  return Object.assign(new Error(t(key)), {key})
}

async function run(label, action) {
  if (pending) return false
  pending = label
  error = null
  updateControls()
  try {
    await action()
    return true
  } catch (failure) {
    error = failure
    return false
  } finally {
    pending = null
    updateControls()
  }
}

async function api(path = '', options = {}) {
  const headers = new Headers(options.headers)
  headers.set('X-Language', language)
  if (authorization) headers.set('Authorization', 'Bearer ' + authorization)
  let response
  try {
    response = await fetch(base + path, {...options, headers, redirect: 'error'})
  } catch {
    throw uiError('offline')
  }
  if (response.status === 401) {
    if (!workspace.hidden) location.reload()
    throw uiError('badCode')
  }
  const data = await response.json().catch(() => null)
  if (data?.error) throw new Error(data.error)
  if (!response.ok || data == null) throw uiError('requestError')
  return data
}

function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd')
}

function renderLibrary() {
  const list = element('docs')
  list.replaceChildren()
  const countBadge = element('doc-count')
  if (countBadge) countBadge.textContent = String(documents.length)
  const query = normalize(element('search').value.trim())
  const matches = documents.filter(item => normalize(item.name).includes(query))
  for (const item of matches) {
    const isActive = selected?.id === item.id
    const button = append(list, 'button', '', 'doc-row')
    button.type = 'button'
    button.dataset.id = item.id
    button.setAttribute('aria-pressed', String(isActive))
    if (isActive) button.setAttribute('aria-current', 'true')
    button.classList.toggle('active', isActive)

    const meta = fileBadgeMeta(item.name)
    const badge = append(button, 'span', meta.label, 'type-badge')
    badge.dataset.ext = meta.ext
    badge.setAttribute('aria-hidden', 'true')

    const textCol = append(button, 'span', '', 'doc-meta')
    const name = append(textCol, 'span', item.name, 'doc-name')
    name.title = item.name
    append(textCol, 'small', t('count')(item.count), 'doc-pages')

    button.addEventListener('click', () => {
      if (selected?.id !== item.id) {
        run('opening', async () => showDocument(await api('/' + item.id)))
      }
    })
  }
  if (!matches.length) {
    append(list, 'p', t(documents.length ? 'noMatches' : 'emptyLibrary'), 'library-empty')
  }
  updateControls()
}

function showPage(page, options = {}) {
  const opts = typeof options === 'boolean' ? {resetScroll: options} : options
  const resetScroll = opts.resetScroll !== false
  const animate = Boolean(opts.animate)
  const highlight = Boolean(opts.highlight)
  if (!selected || page < 1 || page > selected.pages.length) return

  const previousPage = currentPage
  currentPage = page
  const paper = element('paper')
  paper.textContent = selected.pages[page - 1] || t('blankPage')

  paper.classList.remove('turn-next', 'turn-prev', 'citation-pulse')
  if (animate || highlight) {
    void paper.offsetWidth
    if (animate && page !== previousPage) {
      paper.classList.add(page > previousPage ? 'turn-next' : 'turn-prev')
    }
    if (highlight) {
      paper.classList.add('citation-pulse')
    }
  }

  if (resetScroll) element('reader-scroll').scrollTop = 0
  element('counter').textContent = t('pageCounter')(page, selected.pages.length)
  updateControls()
}

function jumpToPage(page) {
  if (!selected || page < 1 || page > selected.pages.length) return
  showPage(page, {resetScroll: true, animate: page !== currentPage, highlight: true})
  element('paper').scrollIntoView({block: 'nearest', behavior: 'smooth'})
}

function appendAnswerWithCitations(container, text, maxPage) {
  const parts = String(text || '').split(/(\[(?:trang|page)\s+\d+\])/giu)
  for (const part of parts) {
    if (!part) continue
    const match = part.match(/^\[(?:trang|page)\s+(\d+)\]$/iu)
    if (match) {
      const pageNum = Number(match[1])
      if (Number.isInteger(pageNum) && pageNum >= 1 && pageNum <= maxPage) {
        const pill = document.createElement('button')
        pill.type = 'button'
        pill.className = 'cite-pill'
        pill.textContent = part
        pill.setAttribute('aria-label', t('jumpToPage')(pageNum))
        pill.title = t('jumpToPage')(pageNum)
        pill.addEventListener('click', () => jumpToPage(pageNum))
        container.append(pill)
        continue
      }
    }
    container.append(document.createTextNode(part))
  }
}

function renderChat() {
  const chat = element('chat')
  chat.replaceChildren()
  if (!selected) return
  const history = conversations.get(selected.id) || []
  const isAskingCurrent = pending === 'asking' && pendingQuestion?.docId === selected.id

  if (!history.length && !isAskingCurrent) {
    const emptyWrap = append(chat, 'div', '', 'chat-empty')
    append(emptyWrap, 'p', t('chatHint'), 'chat-hint')
    const chips = append(emptyWrap, 'div', '', 'starter-chips')
    for (const promptText of t('starters')) {
      const chip = append(chips, 'button', '', 'starter-chip')
      chip.type = 'button'
      append(chip, 'span', promptText)
      chip.append(createIcon('i-arrow-ur', 14))
      chip.addEventListener('click', () => {
        if (pending || !selected) return
        const field = element('question')
        field.value = promptText
        drafts.set(selected.id, promptText)
        resizeQuestion()
        updateControls()
        element('ask-form').requestSubmit()
      })
    }
  }

  for (const turn of history) {
    const turnNode = append(chat, 'div', '', 'turn')
    append(turnNode, 'p', turn.question, 'message question')
    const answer = append(turnNode, 'p', '', 'message answer')
    answer.lang = turn.language
    appendAnswerWithCitations(answer, turn.answer, selected.pages.length)

    if (turn.model) {
      const modelRow = append(turnNode, 'div', '', 'model-row')
      append(modelRow, 'small', turn.model, 'model-pill')
    }

    const sources = turn.sources.filter(
      source => Number.isInteger(source.page) && source.page >= 1 && source.page <= selected.pages.length
    )
    if (!sources.length) continue

    const sourceList = append(turnNode, 'div', '', 'sources')
    append(sourceList, 'p', t('sources'), 'sources-heading')
    for (const {page, text} of sources) {
      const button = append(sourceList, 'button', '', 'source')
      button.type = 'button'
      const pageLabel = t('page') + ' ' + page
      const excerpt = text.length > 160 ? text.slice(0, 160) + '…' : text
      button.setAttribute('aria-label', pageLabel + ' · ' + excerpt)
      append(button, 'span', pageLabel, 'source-page')
      append(button, 'span', excerpt, 'source-excerpt')
      button.addEventListener('click', () => jumpToPage(page))
    }
  }

  if (isAskingCurrent) {
    const pendingTurn = append(chat, 'div', '', 'turn')
    append(pendingTurn, 'p', pendingQuestion.text, 'message question')
    const card = append(pendingTurn, 'div', '', 'thinking-card')
    card.setAttribute('aria-live', 'polite')
    const label = append(card, 'div', '', 'thinking-label')
    append(label, 'span', '', 'thinking-dot')
    append(label, 'span', t('asking'))
    append(card, 'div', '', 'skeleton-line w-full')
    append(card, 'div', '', 'skeleton-line w-82')
    append(card, 'div', '', 'skeleton-line w-58')
  }
}

function showDocument(data) {
  selected = data
  element('document').hidden = !data
  element('empty').hidden = Boolean(data)
  const typeBadge = element('doc-type-badge')
  const pagesBadge = element('doc-pages-badge')
  if (data) {
    element('title').textContent = data.name
    element('title').title = data.name
    const meta = fileBadgeMeta(data.name)
    typeBadge.textContent = meta.label
    typeBadge.dataset.ext = meta.ext
    typeBadge.hidden = false
    pagesBadge.textContent = t('count')(data.pages.length)
    pagesBadge.hidden = false
    element('question').value = drafts.get(data.id) || ''
    resizeQuestion()
    renderChat()
    showPage(1, {resetScroll: true, animate: false})
  } else {
    typeBadge.hidden = true
    pagesBadge.hidden = true
  }
  renderLibrary()
}

async function refresh(id) {
  documents = await api()
  const target = id ?? documents[0]?.id
  showDocument(target == null ? null : await api('/' + target))
}

async function upload(file) {
  if (file.size > 15 * 1024 * 1024) throw uiError('tooLarge')
  if (!/\.(pdf|docx|txt|png|jpe?g)$/i.test(file.name)) throw uiError('unsupported')
  const body = new FormData()
  body.append('file', file)
  const result = await api('', {method: 'POST', body})
  element('search').value = ''
  await refresh(result.id)
}

function switchLanguage(next) {
  if (language === next) return
  language = next
  try { localStorage.setItem('trang.language', language) } catch {}
  localize()
  renderLibrary()
  if (selected) {
    element('doc-pages-badge').textContent = t('count')(selected.pages.length)
    showPage(currentPage, {resetScroll: false, animate: false})
    const scrollTop = element('chat').scrollTop
    renderChat()
    element('chat').scrollTop = scrollTop
    element('delete-detail').textContent = t('deleteDetail')(selected.name)
  }
  updateControls()
}

element('vi').addEventListener('click', () => switchLanguage('vi'))
element('en').addEventListener('click', () => switchLanguage('en'))
element('theme-toggle').addEventListener('click', () => {
  applyTheme(theme === 'dark' ? 'light' : 'dark', true)
})
if (colorSchemeQuery) {
  const onSchemeChange = event => {
    if (!hasStoredTheme) applyTheme(event.matches ? 'dark' : 'light', false)
  }
  if (typeof colorSchemeQuery.addEventListener === 'function') {
    colorSchemeQuery.addEventListener('change', onSchemeChange)
  }
}

element('toggle-pass').addEventListener('click', () => {
  const pass = element('pass')
  pass.type = pass.type === 'password' ? 'text' : 'password'
  updatePasswordToggle()
  pass.focus()
})

element('search').addEventListener('input', renderLibrary)
element('search-clear').addEventListener('click', () => {
  const search = element('search')
  search.value = ''
  renderLibrary()
  search.focus()
})

element('paper').addEventListener('animationend', event => {
  if (event.animationName === 'page-turn-next') element('paper').classList.remove('turn-next')
  else if (event.animationName === 'page-turn-prev') element('paper').classList.remove('turn-prev')
  else if (event.animationName === 'citation-pulse') element('paper').classList.remove('citation-pulse')
})

element('prev').addEventListener('click', () => showPage(currentPage - 1, {resetScroll: true, animate: true}))
element('next').addEventListener('click', () => showPage(currentPage + 1, {resetScroll: true, animate: true}))
element('upload').addEventListener('click', () => element('file').click())
element('pick').addEventListener('click', () => element('file').click())
element('file').addEventListener('change', event => {
  const [file] = event.target.files
  event.target.value = ''
  if (file) run('extracting', () => upload(file))
})

function hasDraggedFiles(dataTransfer) {
  if (!dataTransfer || !dataTransfer.types) return false
  return Array.from(dataTransfer.types).includes('Files')
}

function setDropOverlay(visible) {
  const overlay = element('drop-overlay')
  if (!overlay) return
  overlay.hidden = !visible
  overlay.setAttribute('aria-hidden', String(!visible))
}

const dropZone = element('drop-zone')
dropZone.addEventListener('dragover', event => {
  event.preventDefault()
  if (pending) return
  event.dataTransfer.dropEffect = 'copy'
  dropZone.classList.add('dragging')
})
dropZone.addEventListener('dragleave', event => {
  if (!dropZone.contains(event.relatedTarget)) dropZone.classList.remove('dragging')
})
dropZone.addEventListener('drop', event => {
  event.preventDefault()
  event.stopPropagation()
  dropZone.classList.remove('dragging')
  dragDepth = 0
  setDropOverlay(false)
  const [file] = event.dataTransfer.files
  if (file) run('extracting', () => upload(file))
})

window.addEventListener('dragenter', event => {
  if (workspace.hidden || pending || !hasDraggedFiles(event.dataTransfer)) return
  event.preventDefault()
  dragDepth += 1
  setDropOverlay(true)
})
window.addEventListener('dragover', event => {
  if (workspace.hidden || pending || !hasDraggedFiles(event.dataTransfer)) return
  event.preventDefault()
  event.dataTransfer.dropEffect = 'copy'
})
window.addEventListener('dragleave', event => {
  if (workspace.hidden || !hasDraggedFiles(event.dataTransfer)) return
  dragDepth = Math.max(0, dragDepth - 1)
  if (dragDepth === 0 || !event.relatedTarget) {
    dragDepth = 0
    setDropOverlay(false)
  }
})
window.addEventListener('drop', event => {
  if (workspace.hidden) return
  if (!hasDraggedFiles(event.dataTransfer)) return
  event.preventDefault()
  dragDepth = 0
  setDropOverlay(false)
  dropZone.classList.remove('dragging')
  if (pending) return
  const [file] = event.dataTransfer.files
  if (file) run('extracting', () => upload(file))
})

element('demo').addEventListener('click', () => run('extracting', async () => {
  const response = await fetch('/sample.pdf').catch(() => null)
  if (!response?.ok) throw uiError('demoError')
  const blob = await response.blob()
  const name = language === 'vi' ? 'Tài liệu mẫu.pdf' : 'Sample document.pdf'
  await upload(new File([blob], name, {type: 'application/pdf'}))
}))

const dialog = element('delete-dialog')
element('remove').addEventListener('click', () => {
  if (!selected) return
  element('delete-detail').textContent = t('deleteDetail')(selected.name)
  dialog.returnValue = ''
  dialog.showModal()
})
dialog.addEventListener('close', async () => {
  if (dialog.returnValue !== 'delete') {
    element('remove')?.focus()
    return
  }
  const removedId = selected.id
  const removed = await run('deleting', async () => {
    await api('/' + removedId, {method: 'DELETE'})
    conversations.delete(removedId)
    drafts.delete(removedId)
    documents = documents.filter(item => item.id !== removedId)
    showDocument(null)
    await refresh()
  })
  if (removed) element('upload').focus()
})

const form = element('ask-form')
const questionField = element('question')
questionField.addEventListener('input', () => {
  if (selected) drafts.set(selected.id, questionField.value)
  resizeQuestion()
  updateControls()
})
questionField.addEventListener('keydown', event => {
  if (event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) return
  event.preventDefault()
  form.requestSubmit()
})
form.addEventListener('submit', async event => {
  event.preventDefault()
  const question = questionField.value.trim()
  if (!question || !selected || pending) return
  const requestLanguage = language
  const activeDocId = selected.id
  pendingQuestion = {docId: activeDocId, text: question}

  const answered = await run('asking', async () => {
    renderChat()
    const chat = element('chat')
    chat.scrollTop = chat.scrollHeight

    const data = await api('/' + activeDocId + '/ask', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({question, lang: requestLanguage})
    })
    const history = conversations.get(activeDocId) || []
    history.push({
      question,
      language: requestLanguage,
      answer: data.answer,
      model: data.model,
      sources: Array.isArray(data.sources) ? data.sources : []
    })
    conversations.set(activeDocId, history)
    drafts.delete(activeDocId)
    questionField.value = ''
    resizeQuestion()
    pendingQuestion = null
    renderChat()
    const answers = chat.querySelectorAll('.message.answer')
    const latest = answers[answers.length - 1]
    if (latest) {
      chat.scrollTop += latest.getBoundingClientRect().top - chat.getBoundingClientRect().top - 16
    }
  })

  if (!answered) {
    pendingQuestion = null
    renderChat()
  } else {
    questionField.focus()
  }
})

function isEditableElement(target) {
  if (!target) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
}

document.addEventListener('keydown', event => {
  if (workspace.hidden || dialog.open) return

  if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !isEditableElement(document.activeElement)) {
    event.preventDefault()
    element('search').focus()
    return
  }

  if (event.key === 'Escape' && document.activeElement === element('search')) {
    const search = element('search')
    if (search.value) {
      event.preventDefault()
      search.value = ''
      renderLibrary()
    } else {
      search.blur()
    }
    return
  }

  if (event.altKey && !event.ctrlKey && !event.metaKey && selected && !pending && !isEditableElement(document.activeElement)) {
    if (event.key === 'ArrowLeft' && currentPage > 1) {
      event.preventDefault()
      showPage(currentPage - 1, {resetScroll: true, animate: true})
    } else if (event.key === 'ArrowRight' && currentPage < selected.pages.length) {
      event.preventDefault()
      showPage(currentPage + 1, {resetScroll: true, animate: true})
    }
  }
})

const unlockForm = element('unlock')
unlockForm.addEventListener('animationend', () => {
  unlockForm.classList.remove('shake')
})

applyTheme(theme, false)
localize()
renderLibrary()

async function openLibrary() {
  element('notice').textContent = ''
  if (await run('loading', () => refresh())) {
    element('gate').hidden = true
    workspace.hidden = false
    element('lock').hidden = !authorization
    scheduleLock()
  } else {
    element('gate').hidden = false
    if (authorization || error?.key !== 'badCode') {
      element('notice').textContent = element('status').textContent
      unlockForm.classList.remove('shake')
      void unlockForm.offsetWidth
      unlockForm.classList.add('shake')
    }
    authorization = ''
    element('pass').focus()
  }
}

element('lock').addEventListener('click', () => location.reload())
unlockForm.addEventListener('submit', async event => {
  event.preventDefault()
  if (pending) return
  authorization = element('pass').value.trim()
  element('pass').value = ''
  if (element('pass').type === 'text') {
    element('pass').type = 'password'
    updatePasswordToggle()
  }
  await openLibrary()
})
addEventListener('pageshow', event => {
  if (event.persisted) location.reload()
})
openLibrary()

// Credentials live only in this page. A fresh page starts locked.
let idleTimer
function scheduleLock() {
  clearTimeout(idleTimer)
  if (!authorization) return
  idleTimer = setTimeout(() => location.reload(), 15 * 60 * 1000)
}
for (const eventName of ['keydown', 'pointerdown', 'wheel', 'touchstart']) {
  document.addEventListener(eventName, scheduleLock, {passive: true})
}

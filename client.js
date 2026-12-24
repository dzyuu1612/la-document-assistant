
    const copy = {
      vi: {unlock:'Mở khóa thư viện', unlockHelp:'Chạy Chay.cmd trong thư mục Lá và dán mã từ cửa sổ lệnh. Mã thay đổi khi máy chủ khởi động lại.',code:'Mã mở khóa',open:'Mở thư viện',lock:'Khóa',badCode:'Mã chưa đúng hoặc đã hết hạn.',
        subtitle: 'Trợ lý tài liệu', local: 'Chạy trên máy', language: 'Ngôn ngữ', library: 'Thư viện', add: 'Thêm tệp',
        search: 'Tìm tài liệu', pick: 'Chọn tệp', demo: 'Thử PDF mẫu',
        emptyTitle: 'Đọc và hỏi về tài liệu',
        emptyDescription: 'Thả tệp vào đây để đọc từng trang và tìm câu trả lời kèm nguồn.',
        formats: 'PDF, DOCX, TXT, PNG, JPG · Tối đa 15 MB',
        emptyLibrary: 'Chưa có tài liệu', noMatches: 'Không tìm thấy tài liệu phù hợp.',
        remove: 'Xóa tài liệu', previous: 'Trang trước', next: 'Trang sau',
        blankPage: 'Trang này không có văn bản.', page: 'Trang',
        pageCounter: (page, count) => 'Trang ' + page + ' / ' + count,
        count: n => n + ' trang',
        assistant: 'Hỏi đáp', question: 'Hỏi về tài liệu này…', send: 'Gửi',
        chatHint: 'Hỏi để tìm tên, ngày tháng, số liệu hoặc tóm tắt nội dung.',
        sources: 'Đoạn nguồn', deleteTitle: 'Xóa tài liệu?',
        deleteDetail: name => 'Bạn có muốn xóa “' + name + '” khỏi thư viện?',
        cancel: 'Hủy', delete: 'Xóa',
        loading: 'Đang mở thư viện…', opening: 'Đang mở tài liệu…',
        extracting: 'Đang trích xuất văn bản…', asking: 'Đang tìm câu trả lời…',
        deleting: 'Đang xóa tài liệu…', tooLarge: 'Tệp vượt quá 15 MB.',
        unsupported: 'Chọn tệp PDF, DOCX, TXT, PNG hoặc JPG.',
        requestError: 'Không xử lý được yêu cầu. Vui lòng thử lại.',
        offline: 'Không kết nối được với ứng dụng. Hãy kiểm tra máy chủ rồi thử lại.',
        demoError: 'Không mở được PDF mẫu.'
      },
      en: {unlock:'Unlock library', unlockHelp:'Run Chay.cmd in the Lá folder and paste the code from the terminal. It changes when the server restarts.',code:'Unlock code',open:'Open library',lock:'Lock',badCode:'Invalid or expired code.',
        subtitle: 'Document assistant', local: 'Runs locally', language: 'Language', library: 'Library', add: 'Add file',
        search: 'Find a document', pick: 'Choose file', demo: 'Try a sample PDF',
        emptyTitle: 'Read and ask about a document',
        emptyDescription: 'Drop a file here to read it page by page and ask questions with sources.',
        formats: 'PDF, DOCX, TXT, PNG, JPG · Up to 15 MB',
        emptyLibrary: 'No documents yet', noMatches: 'No matching documents.',
        remove: 'Delete document', previous: 'Previous page', next: 'Next page',
        blankPage: 'This page has no text.', page: 'Page',
        pageCounter: (page, count) => 'Page ' + page + ' of ' + count,
        count: n => n + (n === 1 ? ' page' : ' pages'),
        assistant: 'Ask', question: 'Ask about this document…', send: 'Send',
        chatHint: 'Ask for a name, date, figure, or a summary.',
        sources: 'Source excerpts', deleteTitle: 'Delete document?',
        deleteDetail: name => 'Remove “' + name + '” from the library?',
        cancel: 'Cancel', delete: 'Delete',
        loading: 'Opening library…', opening: 'Opening document…',
        extracting: 'Extracting text…', asking: 'Finding an answer…',
        deleting: 'Deleting document…', tooLarge: 'This file exceeds 15 MB.',
        unsupported: 'Choose a PDF, DOCX, TXT, PNG, or JPG file.',
        requestError: 'The request could not be completed. Please try again.',
        offline: 'Could not reach the app. Check that the server is running and try again.',
        demoError: 'Could not open the sample PDF.'
      }
    }

    const element = id => document.getElementById(id)
    let authorization=''; const workspace=document.querySelector('.workspace'); const base = '/api/docs'
    let language = 'vi'
    try {
      if (localStorage.getItem('la.language') === 'en') language = 'en'
    } catch {}
    let documents = []
    let selected = null
    let currentPage = 1
    let pending = null
    let error = null
    const conversations = new Map()
    const drafts = new Map()
    const t = key => copy[language][key]

    function append(parent, type, text, className = '') {
      const node = document.createElement(type)
      node.className = className
      node.textContent = text
      parent.append(node)
      return node
    }

    function localize() {
      document.documentElement.lang = language
      document.title = 'Lá · ' + t('subtitle')
      element('vi').setAttribute('aria-pressed', String(language === 'vi'))
      element('en').setAttribute('aria-pressed', String(language === 'en'))
      const attributes = {label: 'aria-label', title: 'title', placeholder: 'placeholder'}
      for (const [key, attribute] of Object.entries(attributes)) {
        for (const item of document.querySelectorAll('[data-' + key + ']')) {
          item.setAttribute(attribute, t(item.dataset[key]))
        }
      }
      for (const item of document.querySelectorAll('[data-copy]')) {
        item.textContent = t(item.dataset.copy)
      }
    }

    function updateControls() {
      const busy = Boolean(pending)
      for (const button of document.querySelectorAll('.workspace button')) button.disabled = busy
      element('prev').disabled = busy || !selected || currentPage <= 1
      element('next').disabled = busy || !selected || currentPage >= selected.pages.length
      element('question').readOnly = busy
      element('send').disabled = busy || !selected || !element('question').value.trim()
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
      headers.set('X-Language', language); if(authorization)headers.set('Authorization','Bearer '+authorization)
      let response
      try {
        response = await fetch(base + path, {...options, headers,redirect:'error'})
      } catch {
        throw uiError('offline')
      }
      if(response.status===401){if(!workspace.hidden)location.reload();throw uiError('badCode')} const data = await response.json().catch(() => null)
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
      const query = normalize(element('search').value.trim())
      const matches = documents.filter(item => normalize(item.name).includes(query))
      for (const item of matches) {
        const button = append(list, 'button', '', 'doc-row')
        button.type = 'button'
        button.dataset.id = item.id
        button.setAttribute('aria-pressed', String(selected?.id === item.id))
        button.classList.toggle('active', selected?.id === item.id)
        const name = append(button, 'span', item.name, 'doc-name')
        name.title = item.name
        append(button, 'small', t('count')(item.count))
        button.addEventListener('click', () => {
          if (selected?.id !== item.id) run('opening', async () => showDocument(await api('/' + item.id)))
        })
      }
      if (!matches.length) {
        append(list, 'p', t(documents.length ? 'noMatches' : 'emptyLibrary'), 'library-empty')
      }
      updateControls()
    }

    function showPage(page, resetScroll = true) {
      if (!selected || page < 1 || page > selected.pages.length) return
      currentPage = page
      element('paper').textContent = selected.pages[page - 1] || t('blankPage')
      if (resetScroll) element('reader-scroll').scrollTop = 0
      element('counter').textContent = t('pageCounter')(page, selected.pages.length)
      updateControls()
    }

    function renderChat() {
      const chat = element('chat')
      chat.replaceChildren()
      const history = conversations.get(selected?.id) || []
      if (!history.length) append(chat, 'p', t('chatHint'), 'chat-hint')
      for (const turn of history) {
        append(chat, 'p', turn.question, 'message question')
        const answer = append(chat, 'p', turn.answer, 'message answer')
        answer.lang = turn.language
        if (turn.model) append(chat, 'small', turn.model, 'model')
        const sources = turn.sources.filter(source => Number.isInteger(source.page) &&
          source.page >= 1 && source.page <= selected.pages.length)
        if (!sources.length) continue
        const sourceList = append(chat, 'div', '', 'sources')
        append(sourceList, 'p', t('sources'), 'sources-heading')
        for (const {page, text} of sources) {
          const button = append(sourceList, 'button', '', 'source')
          button.type = 'button'
          const pageLabel = t('page') + ' ' + page
          const excerpt = text.length > 160 ? text.slice(0, 160) + '…' : text
          button.setAttribute('aria-label', pageLabel + ' · ' + excerpt)
          append(button, 'strong', pageLabel)
          append(button, 'span', excerpt)
          button.addEventListener('click', () => {
            showPage(page)
            element('paper').scrollIntoView({block: 'nearest'})
          })
        }
      }
    }

    function showDocument(data) {
      selected = data
      element('document').hidden = !data
      element('empty').hidden = Boolean(data)
      if (data) {
        element('title').textContent = data.name
        element('title').title = data.name
        element('question').value = drafts.get(data.id) || ''
        renderChat()
        showPage(1)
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
      try { localStorage.setItem('la.language', language) } catch {}
      localize()
      renderLibrary()
      if (selected) {
        showPage(currentPage, false)
        const scrollTop = element('chat').scrollTop
        renderChat()
        element('chat').scrollTop = scrollTop
        element('delete-detail').textContent = t('deleteDetail')(selected.name)
      }
      updateControls()
    }

    element('vi').addEventListener('click', () => switchLanguage('vi'))
    element('en').addEventListener('click', () => switchLanguage('en'))
    element('search').addEventListener('input', renderLibrary)
    element('prev').addEventListener('click', () => showPage(currentPage - 1))
    element('next').addEventListener('click', () => showPage(currentPage + 1))
    element('upload').addEventListener('click', () => element('file').click())
    element('pick').addEventListener('click', () => element('file').click())
    element('file').addEventListener('change', event => {
      const [file] = event.target.files
      event.target.value = ''
      if (file) run('extracting', () => upload(file))
    })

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
      dropZone.classList.remove('dragging')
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
      element('delete-detail').textContent = t('deleteDetail')(selected.name)
      dialog.returnValue = ''
      dialog.showModal()
    })
    dialog.addEventListener('close', async () => {
      if (dialog.returnValue !== 'delete') return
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
      updateControls()
    })
    questionField.addEventListener('keydown', event => {
      if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return
      event.preventDefault()
      form.requestSubmit()
    })
    form.addEventListener('submit', async event => {
      event.preventDefault()
      const question = questionField.value.trim()
      if (!question || !selected || pending) return
      const requestLanguage = language
      const answered = await run('asking', async () => {
        const data = await api('/' + selected.id + '/ask', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({question, lang: requestLanguage})
        })
        const history = conversations.get(selected.id) || []
        history.push({
          question, language: requestLanguage, answer: data.answer,
          model: data.model, sources: Array.isArray(data.sources) ? data.sources : []
        })
        conversations.set(selected.id, history)
        drafts.delete(selected.id)
        questionField.value = ''
        renderChat()
        const chat = element('chat')
        const answer = chat.querySelectorAll('.message.answer')[history.length - 1]
        chat.scrollTop += answer.getBoundingClientRect().top - chat.getBoundingClientRect().top - 14
      })
      if (answered) questionField.focus()
    })

    localize()
    renderLibrary()
    async function openLibrary(){
      element('notice').textContent=''
      if(await run('loading',()=>refresh())){
        element('gate').hidden=true
        workspace.hidden=false
        element('lock').hidden=!authorization
        scheduleLock()
      }else{
        element('gate').hidden=false
        if(authorization||error?.key!=='badCode')element('notice').textContent=element('status').textContent
        authorization=''
      }
    }
    element('lock').onclick=()=>location.reload()
    element('unlock').onsubmit=async e=>{
      e.preventDefault()
      if(pending)return
      authorization=element('pass').value.trim()
      element('pass').value=''
      await openLibrary()
    }
    addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
    openLibrary()


// Credentials live only in this page. A fresh page starts locked.
let idleTimer
function scheduleLock(){
 clearTimeout(idleTimer)
 if(!authorization)return
 idleTimer=setTimeout(()=>location.reload(),15*60*1000)
}
for(const event of ['keydown','pointerdown','wheel','touchstart']){
 document.addEventListener(event,scheduleLock,{passive:true})
}

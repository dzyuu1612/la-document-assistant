// Match normalized terms while retaining the document's original display text.
const fold = text => text.normalize('NFKC').toLowerCase().normalize('NFD')
  .replace(/\p{M}/gu, '').replaceAll('đ', 'd').replace(/[‐‑‒–—−]/g, '-')

const words = text => text.match(/[\p{L}\p{N}]+/gu) || []
const stop = new Set((
  'la gi j gt z vay nhi a nhe em ad anh chi minh tui toi ae ban b oi vs ve mot nhung cac tai ' +
  'bao nhieu cua co cho biet trong lieu nay nao hay va o can xin vui long tim biet giup ho minh nha ' +
  'cai do thi ha dau sao ntn the the nao roi dinh chi tiet noi dung ' +
  'what which who where when how much many is are was were the a an of in on for from this that to and or ' +
  'please tell me can you does do did would could document file about it at with'
).split(' '))

const informal = new Map(Object.entries({
  ko:'khong', k0:'khong', kh0ng:'khong', h0k:'khong', k:'khong', kh:'khong', hok:'khong',
  hong:'khong', hem:'khong', kg:'khong', dc:'duoc', dk:'duoc', duocj:'duoc', bn:'bao nhieu', bnh:'bao nhieu',
  bnhieu:'bao nhieu', bh:'bao gio', tn:'the nao', tl:'tai lieu', qdinh:'quy dinh',
  sv:'sinh vien', ktra:'kiem tra', nv:'nhan vien', cty:'cong ty', khachhang:'khach hang',
  sdt:'so dien thoai', mst:'ma so thue', hdong:'hop dong', hdon:'hoa don', dhang:'don hang',
  ttien:'tong tien', ttoan:'thanh toan', tkh:'ten khach hang'
}))

// Phrase aliases cover recurring business and policy concepts in both languages.
const groups = [
  ['doanh thu','revenue','sales'],
  ['moi tuan','hang tuan','moi tuan le','per week','weekly','each week'],
  ['nop ho so','nhan ho so','gui ho so','gui cv','nop cv','resume','cv','job application'],
  ['tuoi','tre em','age','years old','children','child'],
  ['ve vao cua','phi vao cua','admission','entry fee','entrance ticket'],
  ['so cuu','cap cuu ban dau','first aid'],
  ['giang vien','giao vien','instructor','lecturer','teaching','teacher'],
  ['hoi thao','seminar','conference','workshop'],
  ['ngan sach','du toan','budget'],
  ['qua tang','personal gifts','gifts','presents'],
  ['doi ve','doi suat','changing event tickets','ticket exchange','exchange tickets','reschedule tickets'],
  ['su kien','event','events'],
  ['phi doi','change fee','exchange fee'],
  ['han chot','chot don','cutoff','cut off','order deadline'],
  ['giao gap','hoa toc','ship gap','express delivery','express shipping','rush delivery'],
  ['giao hang thuong','van chuyen thuong','tieu chuan','standard delivery','standard shipping'],
  ['quyet toan','reconciliation','settle expenses','settlement of expenses'],
  ['hoa don','hoa don dien tu','invoice','bill','tax invoice','e invoice','bien lai','receipt'],
  ['hop dong','thoa thuan','giao keo','contract','agreement'],
  ['don hang','don dat hang','phieu dat hang','purchase order','order id','order number','ma don','ma don hang','po'],
  ['don gia','gia moi cai','gia le','unit price','price per unit'],
  ['tong tien','thanh tien','tong cong','toan bo chi phi','so tien phai tra','het bao nhieu','gia tong',
    'total amount','grand total','total cost','amount due','payable amount','invoice total'],
  ['thanh toan','tra tien','tra no','chi tra','payment','pay'],
  ['han thanh toan','han dong tien','han tra tien','han nop tien','chot thanh toan',
    'payment deadline','payment due','payment due date','due date','pay by','deadline for payment'],
  ['giao hang','giao den','chuyen hang','nhan hang','van chuyen','delivery','shipment','shipping'],
  ['ngay giao','ngay nhan','han giao hang','lich giao','delivery date','delivery deadline','ship date','arrives'],
  ['khach hang','nguoi mua','ben mua','nguoi dat','customer','buyer','client','purchaser'],
  ['nha cung cap','ben ban','nguoi ban','don vi ban','supplier','vendor','seller'],
  ['dia chi','noi den','dia diem','cho giao','noi giao','address','location','destination'],
  ['dien thoai','so goi','so di dong','lien he','hotline','phone','telephone','contact number','call'],
  ['email','thu dien tu','e mail','mail'],
  ['ma so thue','ma thue','tax id','tax code','tax identification number'],
  ['thue gia tri gia tang','vat','value added tax'],
  ['chiet khau','uu dai','giam gia','khuyen mai','discount','promotion','rebate'],
  ['huy don','huy yeu cau','cancel order','cancellation'],
  ['hoan tien','hoan tra tien','tra lai tien','refund','tien hoan'],
  ['tra hang','doi hang','doi tra','gui tra','return goods','returns','exchange','send back'],
  ['bao hanh','sua chua','warranty','guarantee','repair'],
  ['so luong','may cai','bao nhieu cai','quantity','number of units','unit count','qty'],
  ['ma san pham','ma hang','sku','product id','product code'],
  ['quy dinh','chinh sach','noi quy','quy che','nguyen tac','policy','rule','rules','regulation','regulations'],
  ['ngay hieu luc','co hieu luc','bat dau ap dung','effective date','takes effect','effective from'],
  ['het hieu luc','het han','ngay het han','expiry','expiration','expires'],
  ['gio lam viec','gio hanh chinh','ca lam','khung gio','gio hoat dong','gio phuc vu',
    'business hours','office hours','operating hours','service hours','working hours','work schedule'],
  ['nghi phep','phep nam','xin nghi','ngay phep','annual leave','vacation days','paid leave','time off'],
  ['chuyen sang','bao luu','carry over','carried over','carryover'],['nghi khong huong luong','nghi khong luong','unpaid leave'],['nghi om','nghi benh','sick leave','medical leave'],
  ['lam tu xa','lam tai nha','remote work','work from home','wfh'],
  ['lam them gio','tang ca','ngoai gio','overtime','extra hours'],
  ['thu viec','probation','trial period'],
  ['luong','thu nhap','tien cong','salary','wage','payroll'],
  ['phu cap','tro cap','allowance','stipend'],
  ['bao mat','giu kin','bi mat','confidential','confidentiality','privacy'],
  ['du lieu ca nhan','thong tin ca nhan','personal data','personal information','pii'],
  ['chia se','cung cap cho','chuyen tiep','tiet lo','share','disclose','disclosure','forward'],
  ['khach tham','khach vieng tham','khach den','khach vao','khach tham quan','nguoi ngoai','nguoi tham',
    'visitor','visitors','guest','guests','external visitor','visitor access','guest access'],
  ['tiep khach','dang ky khach','dang ky tham','the khach','visitor registration','visitor badge','guest pass'],
  ['tai san','thiet bi','asset','equipment','device'],
  ['cham cong','diem danh','attendance','timekeeping','clock in'],
  ['bat buoc','yeu cau','phai','required','mandatory','must','need to'],
  ['khong bat buoc','tu chon','tuy chon','khong can','optional','not required','voluntary'],
  ['mo cua','bat dau','opening','opens','starts'],
  ['dong cua','ket thuc','closing','closes','ends'],
  ['toi da','nhieu nhat','lon nhat','gioi han tren','maximum','max','at most','up to'],
  ['toi thieu','it nhat','thap nhat','gioi han duoi','minimum','min','at least'],
  ['tang','nang len','increase','raise'],
  ['giam','ha xuong','decrease','reduce'],
  ['som','truoc han','early','ahead of schedule'],
  ['tre','cham','qua han','muon','late','overdue','delayed'],
  ['sau','after','following'],
  ['truoc','before','prior to'],
  ['tu choi','khong chap nhan','rejected','denied','declined'],
  ['chap nhan','chap thuan','phe duyet','duyet','accepted','approved','accept','approval'],
  ['ngoai le','mien tru','truong hop dac biet','exception','exceptions','exemption'],
  ['cong tac','di cong tac','chuyen cong tac','chuyen di cong viec','business trip','business travel','work travel'],
  ['cong tac phi','chi phi cong tac','tien cong tac','phi di lai','chi phi di lai','travel expense',
    'travel expenses','trip expense','trip expenses','travel allowance','travel budget','per diem'],
  ['boi hoan','hoan ung','hoan chi phi','thanh toan chi phi','quyet toan','hoan chi','tra lai chi phi',
    'reimbursement','reimburse','expense claim','claim expenses','expense report'],
  ['tam ung','ung truoc','ung tien','cash advance','travel advance','advance payment'],
  ['hoa don mua ban','giao dich','mua ban','thuong mai','trade','trading','sale','purchase'],
  ['phuong thuc thanh toan','cach tra tien','cach thanh toan','payment method','payment methods','pay by'],
  ['dao tao','boi duong','huan luyen','hoc noi bo','training','trainings','staff development'],
  ['khoa hoc','lop hoc','buoi hoc','lich hoc','lop dao tao','khoa dao tao','course','courses','class','classes','workshop'],
  ['bao quan','luu tru hang','luu kho','luu giu hang','bao quan kho','hang luu kho',
    'storage','warehouse','storing','store goods','stored goods'],
  ['nhiet do','nhiet do kho','do nong','do lanh','may do c','temperature','degrees celsius','room temperature'],
  ['do am','humidity','moisture'],
  ['tu lanh','kho lanh','bao quan lanh','giu lanh','refrigerated','cold storage','refrigerator','chilled'],
  ['phi giao hang','phi ship','cuoc ship','tien ship','phi van chuyen','cuoc van chuyen','delivery fee',
    'delivery charge','shipping fee','shipping cost','shipping charge','postage'],
  ['giao nhanh','giao hoa toc','hoa toc','ship nhanh','ship gap','express','express delivery',
    'expedited shipping','priority shipping','fast shipping'],
  ['giao thuong','giao tieu chuan','giao tiet kiem','ship thuong','van chuyen tieu chuan',
    'standard shipping','regular shipping','standard delivery','economy shipping'],
  ['tuyen dung','tuyen nguoi','tuyen nhan vien','tuyen moi','recruitment','hiring','hire','staffing'],
  ['ung tuyen','nop ho so','ung vien','xin viec','candidate','applicant','job application','apply for a job'],
  ['phong van','buoi tuyen chon','interview','interviews','screening interview'],
  ['luu tru ho so','luu tru tai lieu','luu ho so','luu giu ho so','luu giu tai lieu','luu ho so giay','het han luu',
    'archive','archives','archiving','record retention','data retention','records retention','retention period'],
  ['ho so','giay to','tai lieu','record','records','paperwork','documentation']
]

function createPhraseIndex(aliases) {
  const index = new Map()
  for (const [group, variants] of aliases.entries()) {
    for (const phrase of variants) {
      const tokens = phrase.split(' ')
      const entries = index.get(tokens[0]) || []
      entries.push({group, tail:tokens.slice(1)})
      index.set(tokens[0], entries)
    }
  }
  return index
}
const phraseIndex = createPhraseIndex(groups)

function concepts(tokens) {
  const found = new Set()
  for (let i = 0; i < tokens.length; i++) {
    for (const {group, tail} of phraseIndex.get(tokens[i]) || []) {
      if (tail.every((token, offset) => tokens[i + offset + 1] === token)) found.add(group)
    }
  }
  return found
}

const polarity = tokens => {
  const text = tokens.join(' ')
  // "Có được … không?" asks for permission. A trailing "không" alone is not a prohibition.
  if (/\b(?:khong (?:duoc|cho phep|the|nen|hop le)|bi cam|cam (?!ket\b)|nghiem cam|prohibited|forbidden|disallowed|not (?:allowed|permitted|eligible)|must not)\b/.test(text)) return -1
  if (/\b(?:duoc (?:phep|chap nhan|lam)|cho phep|co duoc|hop le|allowed|permitted|eligible|permission|can i)\b/.test(text)) return 1
  return 0
}

const compact = id => id.replace(/[._/-]/g, '')

function references(text) {
  const ids = new Set()
  const clauses = new Set()
  const dates = new Set()
  const phones = new Set()
  // Normalize whitespace around common code separators, preserving the actual separators and zeros.
  for (const [match] of text.replace(/(?<=[a-z0-9])[ \t]*([-_])[ \t]*(?=[a-z0-9])/g, '$1')
    .matchAll(/\b(?:[a-z][a-z0-9]*[._/-][a-z0-9]+(?:[._/-][a-z0-9]+)*|[0-9]+(?:\/\d+)?\/[a-z][a-z0-9-]+|[a-z]{1,12}\d+[a-z\d]*(?:[._/-][a-z\d]+)*)\b/g)) {
    if (/\d/.test(match) && match.length <= 64 && !informal.has(match)) ids.add(match)
  }
  const clauseTypes = {
    dieu:'article', article:'article', khoan:'clause', clause:'clause', muc:'section',
    section:'section', diem:'point', point:'point', 'phu luc':'appendix', appendix:'appendix'
  }
  for (const [, label, number] of text.matchAll(/\b(dieu|article|khoan|clause|muc|section|diem|point|phu luc|appendix)(?:\s+(?:so|no\.?))?[\s#:]+(\d+(?:\.\d+)*[a-z]?)\b/g)) {
    const normalizedNumber = number.replace(/\b0+(?=\d)/g, '')
    clauses.add(clauseTypes[label] + ':' + normalizedNumber)
  }
  for (const [, first, separator, middle, last] of text.matchAll(/\b(\d{1,4})([/-])(\d{1,2})\2(\d{2,4})\b/g)) {
    if (first.length === 4) dates.add([+last, +middle, +first].join('/'))
    else dates.add([+first, +middle, +last].join('/'))
  }
  for (const [, day, month, year] of text.matchAll(/\b(?:ngay\s+)?(\d{1,2})\s+thang\s+(\d{1,2})\s+nam\s+(\d{4})\b/g)) {
    dates.add([+day, +month, +year].join('/'))
  }
  for (const [match] of text.matchAll(/(?<![a-z\d])(?:(?:\+?84|0)(?:[ .()-]*\d){9,10}|(?:18|19)00(?:[ .()-]*\d){4,6})(?!\d)/g)) {
    const digits = match.replace(/\D/g, '').replace(/^84(?:0)?(?=\d{9}$)/, '0')
    if (/^(?:0\d{9,10}|(?:18|19)00\d{4,6})$/.test(digits)) phones.add(digits)
  }
  return {ids, clauses, dates, phones}
}

const overlap = (left, right) => {
  let matches = 0
  for (const value of left) if (right.has(value)) matches++
  return matches
}

function typoDistanceOne(left, right) {
  if (Math.abs(left.length - right.length) > 1) return false
  if (left.length > right.length) [left, right] = [right, left]
  let i = 0
  while (i < left.length && left[i] === right[i]) i++
  if (left.length < right.length) return left.slice(i) === right.slice(i + 1)
  return left.slice(i + 1) === right.slice(i + 1) ||
    (left[i] === right[i + 1] && left[i + 1] === right[i] && left.slice(i + 2) === right.slice(i + 2))
}

// Retain column meaning when a table spans several retrieval windows.
function tableChunks(page) {
  if (page.length <= 2400 || !page.includes('|')) return
  const lines = page.split('\n')
  const start = lines.findIndex(line => line.split('|').length >= 4)
  if (start < 0 || start > 4) return
  const header = lines[start]
  const rows = lines.slice(start+1)
  const numbered = /^(serial|no\.|stt)\b/i.test(header)
  const series = /last week|year ago|previous|kỳ trước|năm trước/i.test(header)
  if (!numbered && !series) return
  const data = line => numbered ? /^\d+\s*\|/.test(line) : line.split('|').length >= 4 && /\d[.,]\d/.test(line)
  if (rows.filter(data).length < 3) return
  const chunks = []
  let section = ''
  const labels=header.split('|').map(s=>s.trim())
  const prefix = lines.slice(0,series?start:start+1).join('\n')
  for (const row of rows) {
    if (data(row)) {
      let detail=row
      if(series && /^(?:W\/E|\d|week|month|current|kỳ này)/i.test(labels[0])){
        const [name,...values]=row.split('|').map(s=>s.trim())
        detail=[name,...values.map((value,i)=>labels[i]?labels[i]+': '+value:value)].join(' | ')
      }
      chunks.push([prefix,section,detail].filter(Boolean).join('\n'))
    } else if (row.trim() && !/^\d+(?:\.\d+)?$/.test(row.trim())) {
      section = row
    }
  }
  return chunks
}

// A reference to one numbered table should not bring in a similarly
// labelled row from the preceding table on the same page.
function numberedTable(page,number){
  if (!number || !page.includes('|')) return
  const headings=[...page.matchAll(/^(?:Table|Bảng)\s+(\d+)[.:\s]/gimu)]
  const index=headings.findIndex(m=>m[1]===number)
  if(index<0)return
  const section=page.slice(headings[index].index,headings[index+1]?.index)
  const lines=section.replace(/(?:\s*\.){4,}(?= *\|)/g,' ').split('\n')
  const first=lines.findIndex(line=>line.split('|').length>=4&&/\|\s*\d/.test(line))
  if(first<1||first>12||lines.length-first<3)return
  const header=lines.slice(0,first).join('\n')
  if(header.length>720)return
  const chunks=[]
  let rows=[]
  for(const line of lines.slice(first)){
    if(rows.length && rows.join('\n').length+line.length>520){
      chunks.push([header,...rows].join('\n'))
      rows=[]
    }
    rows.push(line)
  }
  if(rows.length)chunks.push([header,...rows].join('\n'))
  return chunks
}

function chunksOf(pages, structured, tableNumber) {
  const chunks = []
  pages.forEach((page, index) => {
    const rows = numberedTable(page,tableNumber) || tableChunks(page)
    if (rows) {
      for (const text of rows) {
        const chunk = {page:index+1,text}
        chunks.push(chunk)
        structured.add(chunk)
      }
      return
    }
    // Keep short table rows, headers and the surrounding page label together.
    if(page.length<=2400 && /\|[^\n]+\|/.test(page)){
      chunks.push({page:index+1,text:page})
      return
    }
    for (let offset = 0; offset < page.length;) {
      let end = Math.min(page.length, offset + 1150)
      if (end < page.length) {
        const boundary = page.lastIndexOf(' ', end)
        if (boundary > offset + 950) end = boundary
      }
      const text = page.slice(offset, end)
      if (text.trim()) chunks.push({page:index + 1, text})
      if (end === page.length) break
      offset = end - 150
    }
  })
  return chunks
}

// Look for explicit headings before ranking free-form prose. Keep each
// match attached to its real page and avoid matching unit 1 in unit 10.
function focusedSources(pages,query){
 // A cover subtitle often lists the system's functions before the detailed chapters.
 if (/\b(?:nhiem vu|chuc nang|functions|tasks)\b/.test(query)){
  const cover=pages[0]?.slice(0,650).split(/\n+/)??[]
  const index=cover.findIndex(line=>line.trim().length>=8&&query.includes(fold(line.trim())))
  if(index>=0 && /,.*(?: & | và | and )/iu.test(cover[index+1]??'')){
   return [{page:1,text:cover.slice(index,index+2).join('\n')}]
  }
 }
 const approval=/\bduyet\b/.test(query)&&/\bhinh thuc\b/.test(query)
 const heading=/\b(title|tieu de|chu de|trang nao|which page|topic)\b/.test(query)&&/\b(unit|module|lesson|chapter)\s+(\d{1,3})\b/.exec(query)
 const slide=/\bslides?\b/.test(query)&&/\b(bao nhieu|may|how many|tong cong)\b/.test(query)
 const group=/\bnhom\b/.test(query)&&/\b(sv|sinh vien)\b/.test(query)&&/\b(may|bao nhieu|bn)\b/.test(query)
 const ship=/\b(mien phi giao hang|free ship|freeship)\b/.test(query)&&/\b(km|ban kinh|distance|radius)\b/.test(query)
 const han=/\b(chinese (?:name|characters)|chu han)\b/.test(query)
 // Match a bilingual self-introduction only when both lines are adjacent.
 if(han || (heading && heading[1]==='lesson')){
  const matches=[]
  for(let i=0;i<pages.length;i++){
   const pairs=pages[i].matchAll(/(?:Lesson\s+(\d+)\s*\n(?:[^\n]{1,90}\n)?)?我叫([\p{Script=Han}]{2,6})[。.]?\s*\nMy name is ([a-zA-Z -]{2,60})/giu)
   for(const [line,number,name,latin] of pairs){
    const target=fold(latin.trim())
    if(han && (' '+query.replace(/[^a-z -]+/g,' ')+' ').includes(' '+target+' ')){
     matches.push({page:i+1,text:name})
    }else if(!han && number===heading[2]){
     matches.push({page:i+1,text:line})
    }
   }
  }
  if(matches.length===1)return matches
 }
 const price=/\b(gia|bao nhieu tien|price)\b/.test(query)
 if(!approval&&!heading&&!slide&&!group&&!ship&&!han&&!price)return
 const hits=[]
 const product=price?query.split(/\b(?:gia|bao nhieu tien|price)\b/)[0].replace(/[^a-z0-9]/g,''):''
 const pattern=heading&&new RegExp('(?:^|^\\d+\\s+)'+heading[1]+'\\s+'+heading[2]+'(?!\\d)\\s*[:.\\-–—]')
 for(let i=0;i<pages.length;i++){
  const lines=pages[i].split(/\n+/)
  for(let j=0;j<lines.length;j++){
   const line=lines[j].trim(),v=fold(line)
   if(!line||line.length>650)continue
   let text=''
   if(approval&&/\bduyet bang\b/.test(v))text=line
   else if(heading&&pattern.test(v))text=/^module/i.test(v)&&/mục lục|contents/iu.test(pages[i])&&!/trang|page/.test(query)?line.replace(/\s+\d+$/,''):line
   else if(slide&&/\b(?:tron bo|tong cong|toan bo|total|gom)\s+\d+\s+slides?\b/.test(v))text=line
   else if(group&&/\bnhom\s+(?:gom\s+)?\d+\s+sinh vien\b/.test(v))text=line
   else if(ship&&/\b(?:free\s*ship(?:ping)?|mien phi giao hang)\b/.test(v))text=lines.slice(j,j+2).join('\n')
   else if(han&&/[\u3400-\u9fff]/.test(line)&&/(?:我叫|名字|姓名|my name is)/iu.test(line))text=lines.slice(Math.max(0,j-1),j+2).join('\n')
   else if(product.length>=5&&v.replace(/[^a-z0-9]/g,'').startsWith(product)){
    const pair=lines.slice(j,j+2).join('\n')
    if(/\d+\s*(?:[kK]|đ|₫|VND)\b/u.test(pair))text=pair
   }
   if(text)hits.push({page:i+1,text})
   if(hits.length>4)return
  }
 }
 if(hits.length)return hits
}

export function retrieve(pages, question) {
  const focused=focusedSources(pages,fold(question))
  if(focused)return focused
  const raw = fold(question)
  const financial = /\b(?:revenue|sales|profit|doanh thu|loi nhuan)\b/.test(raw)
  const quarters = text => financial ? text.replace(/\bq([1-4])\b/g,'quy $1') : text
  const query = quarters(raw)
    .replace(/\b(\d{1,2})t\b(?=.*\b(?:ve|be|tre|tuoi|mien phi)\b)/g,'$1 tuoi')
    .replace(/\b(?:nhiu|nhieu|bn) xien\b/g,'tong tien')
    .replace(/\b(?:o q|quan so) (?=may|nao|\d)/g,'o quan ')
  // Keep diacritics when recognizing names even if the folded token is a stop word.
  const names=[...question.normalize('NFC').matchAll(/(?:^|[^\p{L}])(?:[Aa]nh|[Cc]hị|[Cc]ô|[Bb]à|[Ôô]ng|[Bb]ạn)\s+(\p{Lu}\p{L}+)/gu)].map(m=>m[1].toLowerCase())
  const pairs=question.normalize('NFC').match(/\p{Lu}\p{Ll}+\s+\p{Lu}\p{Ll}+/gu)||[]
  const tokens = words(query).flatMap(token => (informal.get(token) || token).split(' '))
  const keys = [...new Set(tokens)].filter(term =>
    !stop.has(term) && !['khong','duoc','not'].includes(term))
  const intent = concepts(tokens)
  // Avoid counting the "allowed"/"approved" idea twice in expressions such as "not allowed".
  const direction = polarity(tokens)
  const wanted = references(query)
  const structured = new Set()
  const chunks = chunksOf(pages, structured, /\b(?:table|bang)\s+(\d+)\b/.exec(query)?.[1])
  const documentFrequency = new Map()
  const eligible = []
  const wantedCompacts = new Set([...wanted.ids].map(compact))
  for (const chunk of chunks) {
    const normalized = quarters(fold(chunk.text))
    const refs = references(normalized)
    const exactIds = overlap(wanted.ids, refs.ids)
    const compactIds = overlap(wantedCompacts, new Set([...refs.ids].map(compact)))
    const exactClauses = overlap(wanted.clauses, refs.clauses)
    const exactPhones = overlap(wanted.phones, refs.phones)
    if (wanted.ids.size && !compactIds) continue
    if (wanted.clauses.size && !exactClauses) continue
    if (wanted.phones.size && !exactPhones) continue
    const contentTokens = words(normalized)
    const terms = new Set(contentTokens)
    for (const term of terms) documentFrequency.set(term, (documentFrequency.get(term) || 0) + 1)
    eligible.push({chunk, contentTokens, terms, refs, exactIds, compactIds, exactClauses, exactPhones})
  }
  // A dotted number by itself can be a clause, a price or a time.
  // Prefer a matching explicit clause only when one exists in this document.
  const bare=query.trim()
  if(/^\d+(?:\.\d+)+$/.test(bare)){
    const exact=eligible.filter(item=>[...item.refs.clauses].some(ref=>ref.endsWith(':'+bare)))
    if(exact.length)return exact.slice(0,5).map(item=>item.chunk)
  }
  const corrections = new Map()
  for (const key of keys) {
    if (key.length < 5 || key.length > 28 || !/^\p{L}+$/u.test(key) || documentFrequency.has(key)) continue
    const options = []
    for (const term of documentFrequency.keys()) {
      if (term[0] === key[0] && /^\p{L}+$/u.test(term) && typoDistanceOne(key, term)) options.push(term)
      if (options.length === 4) break
    }
    if (options.length > 0 && options.length < 4) corrections.set(key, options)
  }
  const ranked = eligible.map(({chunk, contentTokens, terms, refs, exactIds, compactIds, exactClauses, exactPhones}) => {
    const matchingConcepts = overlap(intent, concepts(contentTokens))
    const wordScore = keys.reduce((score, key) => {
      if (terms.has(key)) {
        const rarity = Math.log(1 + eligible.length / documentFrequency.get(key))
        return score + 1 + rarity + (/^\d+$/.test(key) ? 1 : 0)
      }
      return score + ((corrections.get(key) || []).some(word => terms.has(word)) ? 0.9 : 0)
    }, 0)
    const referencesScore = compactIds * 35 + exactClauses * 19 + exactPhones * 35 +
      overlap(wanted.dates, refs.dates) * 15
    // Prefer a heading over a passing mention in an exception.
    const leading = overlap(intent, concepts(contentTokens.slice(0,14)))
    const raw=(names.length||pairs.length)?chunk.text.normalize('NFC').toLowerCase():''
    const nameMatch=names.some(name=>words(raw).includes(name))||pairs.some(pair=>raw.includes(pair.toLowerCase()))
    const tabular=/\|[^\n]+\|/.test(chunk.text) && /\b(bang|table|total|dong|row|cot|column)\b/.test(query)
    const topicScore = wordScore + matchingConcepts * 4 + leading * 2 + (nameMatch?7:0) + (tabular&&wordScore?5:0)
    const sourceDirection = direction && polarity(contentTokens)
    const directionScore = topicScore && sourceDirection ? 2 * direction * sourceDirection : 0
    return {chunk, exactIds, score:topicScore + referencesScore + directionScore}
  }).sort((left, right) => right.exactIds - left.exactIds || right.score - left.score)

  const unique = new Set()
  const matches = ranked.filter(({score,chunk}) => {
    if (score <= 0) return false
    const fingerprint = chunk.text.normalize('NFC').replace(/\s+/g,' ').trim()
    if (unique.has(fingerprint)) return false
    unique.add(fingerprint)
    return true
  })
  if (!matches.length) {
    const overview = /\b(?:tom tat|tong quan|y chinh|summary|summarize|overview|main points)\b/.test(tokens.join(' '))
    return overview && !wanted.ids.size && !wanted.clauses.size && !wanted.phones.size ? chunks.slice(0, 5) : []
  }
  if (structured.has(matches[0].chunk) && !/\b(?:all|list|compare|tat ca|so sanh|tong cong|grand total)\b/.test(query)) {
    // A row lookup needs the closest rows, even if they share one page.
    const cutoff = matches[0].score * 0.65
    return matches.filter(m => m.score >= cutoff).slice(0,3).map(m => m.chunk)
  }
  const best = []
  const seen = new Set()
  for (const {chunk} of matches) {
    if (!seen.has(chunk.page)) best.push(chunk)
    seen.add(chunk.page)
    if (best.length === 5) return best
  }
  for (const {chunk} of matches) {
    if (!best.includes(chunk)) best.push(chunk)
    if (best.length === 5) break
  }
  return best
}

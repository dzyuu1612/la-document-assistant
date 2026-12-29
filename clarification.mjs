const ordinals=['','nhất','hai','ba','tư','năm','sáu','bảy','tám','chín','mười']
export function clarify(q){
 return q.normalize('NFKC')
  .replace(/có được (?:đến|tới) (?:sau giờ bắt đầu|muộn|trễ) không[?!. ]*$/iu,'người tham dự có được đến trễ không? Phải có mặt trước giờ bắt đầu bao lâu?')
  .replace(/(?:^|\s)sv(?=\s|[?!.]|$)/giu,' sinh viên').replace(/(?:^|\s)nhóm\s+(?:mấy|bn)\s+sinh viên(?:\s+[zv])?[?!. ]*$/iu,' mỗi nhóm có bao nhiêu sinh viên?')
  .replace(/mình ên/giu,'một mình')
  .replace(/^Có bị giới hạn khi (.+) không\??$/iu,'Giới hạn nào áp dụng (nếu có) khi $1?')
  .replace(/\b(?:ship|giao hàng) thường\b/giu,'giao hàng tiêu chuẩn')
  .replace(/\bship gấp\b/giu,'giao hàng hỏa tốc')
  .replace(/thuê máy(?=\s|$)/giu,'thuê thiết bị')
  .replace(/(?<!\p{L})mún(?!\p{L})/giu,'muốn')
  .replace(/(?<!\p{L})trc(?!\p{L})/giu,'trước')
  .replace(/(?<!\p{L})max(?!\p{L})/gu,'tối đa')
  .replace(/thứ (nhất|hai|ba|tư|năm|sáu|bảy|tám|chín|mười)(?!\p{L})/giu,
    (all,n,index,text)=>/(?:ngày làm việc|lần)\s*$/iu.test(text.slice(0,index))?'thứ '+ordinals.indexOf(n.toLowerCase()):all)
}
export function guidance(question,lang){
 let hint=lang==='en'
  ? ' Keep it concise. State the relevant fact before drawing a conclusion. Do not begin with Yes or No if the statement already conveys the answer. Include [page N].'
  : ' Trả lời ngắn, nêu dữ kiện đúng trọng tâm trước, rồi kết luận nếu cần. Chỉ dùng đúng đối tượng, loại dịch vụ và điều kiện được hỏi. Ghi [trang N].'
 if(/(?:thứ \d|đúng hạn|ít nhất|tối đa|sát giờ|bao giờ|vượt ngưỡng)/iu.test(question))
  hint+=' So sánh giá trị cụ thể với giới hạn trước khi kết luận. Ngày hoặc lần thứ N vượt giới hạn M khi N > M. Nêu rõ có đáp ứng hay không.'
 if(/toàn bộ|tất cả|every|\ball\b/iu.test(question))
  hint+=lang==='vi'?' Phân biệt “không phải tất cả” và “không có ai”. Nêu số lượng từng nhóm thay vì khái quát.':'Distinguish not all from none. State the counts.'
 if(/đổi suất|đổi vé|reschedule|đổi sang/iu.test(question))
  hint+=lang==='vi'?' Phân biệt đổi lịch, hủy, và chuyển nhượng. Nếu không có quyền thay người thì không được suy diễn là có thể đổi người.':'Distinguish rescheduling from cancellation and transfer.'
 if(/bảng|table|percentage|cycle|total|doanh thu|lợi nhuận/iu.test(question))
  hint+=lang==='vi'?' Đối chiếu cả tên dòng, cột và khu vực. Chỉ trả giá trị chính xác của ô và đơn vị kèm [trang N]. Không thêm mốc năm hay lời giải thích nếu không được hỏi.':'Use the exact row, column and units. Report only the requested cells.'
 if(/điện thoại|tổng đài|hotline|máy lẻ|sđt|bộ phận nào|\b(?:phone|extension|switchboard)\b/iu.test(question))
  hint+=lang==='vi'
   ? ' Phân biệt số điện thoại của tổng đài và mã máy lẻ. Khi hỏi số hoặc máy lẻ liên hệ ai, trả tên bộ phận theo nguồn trước. Chỉ nêu máy lẻ riêng nếu cần, giữ đúng vai trò của mỗi số.'
   : ' Distinguish the main phone number from an extension. When asked whom to contact for either, give the department name from the source first. Label an extension separately if relevant.'
 if(lang==='vi'){
  if(/^[\p{L}]{1,8}[\s._/-]*\d+[\p{L}\d./_-]*[?! ]*$/u.test(question))
    hint+=' Đây là yêu cầu tra cứu mã. Tóm tắt các trường của đúng mã đó, gồm người nhận và địa chỉ nếu có. Bỏ qua chi tiết chung không gắn rõ với mã.'
  if(/giới hạn|bị giới hạn|có bị/iu.test(question))
    hint+=' Tránh mở đầu bằng Có hoặc Không. Phát biểu trực tiếp giới hạn hoặc quy định áp dụng, không đảo nghĩa câu hỏi.'
  if(/mình ên|đi một mình|có lịch|tham quan/iu.test(question))
    hint+=' Chỉ nêu thông tin trực tiếp được hỏi. Không dùng giờ của một sự kiện để suy ra giờ hoạt động của cơ sở.'
  if(/cộng dồn|chuyển sang|phép dư|không lương/iu.test(question))
    hint+=' Chỉ trích quy tắc liên quan trực tiếp, tách riêng điều kiện phê duyệt, đăng ký với quyền lợi. Không gộp các điều kiện ở câu khác.'
  if(/sát giờ|sát ngày/iu.test(question))
    hint+=' Áp dụng điều kiện cho trường hợp chỉ còn rất ít thời gian, kết luận rõ người hỏi có đủ điều kiện hay không.'
 }
 if(/\bguests?\b/iu.test(question))hint+=' Answer only for guests. Do not generalize to other roles.'
 if(/sớm \d+ giờ/iu.test(question))hint+=' So sánh số giờ báo trước với thời hạn tối thiểu bằng phép tính. Báo sớm hơn nghĩa là số giờ lớn hơn.'
 if(/cộng dồn.*mấy ngày/iu.test(question))hint+=' Chỉ trả số ngày và nhãn trang.'
 return hint
}

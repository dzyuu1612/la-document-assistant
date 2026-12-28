# Đánh giá Ghim trên 166 câu

## Kết quả lượt cuối

Đủ 166 câu từ Qwen3.5 4B, 166 nguồn đầu đúng trang và 166 câu dẫn đúng trang, không có trang thừa. Đối chiếu nội dung đạt 140/140 ý chính trong bộ cũ và 26/26 trong bộ PDF. Một số câu vẫn dài hơn đáp án ngắn, chẳng hạn câu 80 nêu thêm điều kiện xin nghỉ khi hỏi số ngày chuyển phép. Kiểm thử tự động đạt 208/208. Đã mở Ghim.exe với hồ sơ Windows tạm, thử nhập PDF mẫu, khóa lại và kiểm tra API yêu cầu quyền.

## Phương pháp

Một lệnh chạy đủ 140 câu trên 20 trang giả lập rồi 26 câu trên 7 PDF ghim theo commit và SHA-256. Giai đoạn đầu dùng bốn luồng hỏi đáp. Giai đoạn sau khởi động lại Qwen3.5 4B với bộ đọc ảnh rồi nạp từng PDF qua HTTP vào SQLite tạm. Mỗi giai đoạn ghi tệp mới. Không tiếp tục từ kết quả cũ, không ghép câu từ lượt trước. Các lần hỏi lặp để đo cache và nhập lại để đo tốc độ được tính riêng.

- [140 câu](eval/history/main166-140.jsonl) và [đáp án tham chiếu](rubric.json). 118 câu giống nguyên văn bản đánh giá citation-review140. Đối chiếu riêng 22 câu có diễn đạt khác. Chấm theo ý chính, số, điều kiện, thời hạn và tên, không bắt buộc trùng cách diễn đạt.
- [26 câu PDF](eval/history/main166-26.jsonl) và [đáp án cùng nguồn GitHub](fresh-pdf.json). Có 13 câu trên 4 trang scan và 13 câu trên 3 PDF bảng. Kiểm tra thủ công với đáp án đã đọc từ trang gốc.
- [Bản trước khi tối ưu](eval/history/scan-baseline.jsonl) chạy cùng máy, cùng tệp trong cùng phiên kiểm thử, với bản Windows của commit f6d4a7a.
- [Lượt thử đầu 140](eval/history/scan166-140.jsonl) và [26](eval/history/scan166-26.jsonl) được giữ riêng để so sánh lỗi. Câu 42 nhầm lịch tham quan với giờ mở cửa, câu 58 trích thừa trang cho số điều đứng riêng. Câu PDF 15 tự phủ nhận dữ kiện trong trích đoạn. Đã giới hạn cách đổi thứ tự câu hỏi và nguồn cho trường hợp chỉ có một đoạn dài, đồng thời ưu tiên điều khoản khớp số nếu có.

- [Lượt thứ hai](eval/history/release166-140.jsonl) và [phần PDF](eval/history/release166-26.jsonl) cho thấy câu 83 lẫn thời hạn tạm ứng vào câu hỏi về phép năm. Khi một câu hỏi đơn về thời hạn dẫn nhiều trang, Ghim kiểm tra lại với nguồn đầu, giữ kết quả cũ nếu đoạn này thiếu căn cứ. Câu 83 của lượt cuối trả đúng 03 ngày làm việc, trang 12.

## Tốc độ trên bốn bản scan

Đo từ lúc gửi yêu cầu HTTP đến khi nhận dữ liệu. Thời gian nhập gồm giải mã PDF, dựng ảnh, OCR bằng Qwen, lưu SQLite và đọc lại nội dung. So sánh với bản Windows trước trên cùng máy. Tổng thời gian nhập bốn tệp ở lần đo đầu tăng từ 39,162 lên 42,103 giây. Trung vị 13 câu mới trên bản scan tăng từ 788 lên 938 ms. Câu lặp lại mất 2 ms ở cả hai bản. Nhập lại đúng tệp trong cùng phiên mất 3–6 ms ở bản mới vì dùng lại nội dung đã mã hóa.

## Chạy lại

Dùng Node.js 24 trên Windows, cài thư viện bằng `npm ci` và tải model qua `ollama pull qwen3.5:4b`. Chọn tiền tố tệp mới mỗi lần.

```powershell
npm test
node run166.mjs trial
node check166.mjs trial --review
```

Có thể truyền thư mục chứa PDF sau `trial` ở lệnh chạy. Nếu không, trình chạy tải từ GitHub. Lệnh kiểm tra đối chiếu ID, câu hỏi, model và nhãn trang, in đáp án để người kiểm thử chấm nội dung. Trang phải trùng kỳ vọng và có trong nguồn. Đây là bộ hồi quy đã biết. Không suy rộng kết quả thành độ chính xác trên mọi tài liệu.

## Đo bổ sung

Chạy liền nhau [gói Windows cũ](eval/history/speed-old.jsonl) và [mã phát hành](eval/history/speed-new.jsonl), cùng sáu câu khởi động trên bảng hợp đồng, tiếp theo là bốn scan và 13 câu mới. Đọc số liệu từ loadMs mỗi tệp một lần và lấy trung vị ms của 13 câu đầu tiên trên các bản scan, không dùng repeatMs. Tổng thời gian nhập bốn bản scan giảm từ 68,332 xuống 42,253 giây (38,2%). Trung vị hỏi đáp giảm từ 1.221 xuống 1.018 ms (16,6%). Hai lần đo có kết quả trái chiều, tải máy không được cô lập, chưa thể kết luận có mức tăng cố định cho lần đọc đầu tiên.

[Lượt kiểm tra thứ hai](eval/history/release166-140.jsonl) có một nhãn trang thừa ở câu 83. [Kết quả cuối](eval/history/main166-140.jsonl) chỉ dẫn trang 12 cho câu này. Tất cả số điểm nội dung phía trên lấy từ lượt cuối, không ghép câu với bài đo bổ sung.

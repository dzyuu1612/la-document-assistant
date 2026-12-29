# Ghim · Kiểm thử 402 lượt

[Tải bản Windows](downloads/Ghim-Windows-x64.zip) · [SHA-256](downloads/Ghim-Windows-x64.sha256) · [Chi tiết 166 câu công khai](COMPARE166.md)

| Kết quả | Qwen3.5 2B | Qwen3.5 4B |
|---|---:|---:|
| Bộ cũ, đúng ý chính và dẫn trang |166/166|166/166|
| Downloads, đúng ý chính |35/35|35/35|
| Downloads, dẫn đúng trang Word |17/17|17/17|
| Downloads, dẫn đúng trang PDF |15/15|15/15|
| Downloads, đúng khối ảnh |3/3|3/3|
| Chỉ dẫn đúng một trang hoặc khối chuẩn, không thêm nguồn |201/201|200/201|
| Trung vị hỏi đáp 35 câu sau trích xuất |753 ms|800 ms|

Câu 6 của 4B dẫn trang 1 và 3. Trang 1 có cả số chủ đề và thời lượng, trang 3 xác nhận thời lượng trong chú thích hình. Nếu chấp nhận nguồn bổ sung có căn cứ, cả 402 lượt đều đạt ý chính và dẫn nguồn. Có 396 lượt trên tài liệu có trang và 6 lượt trên ảnh đơn.

## Phạm vi và giới hạn

- 201 câu khác nhau cho mỗi model, chạy với trọng số thật trên máy. Chấm ý chính theo đáp án và kiểm tra số trang trong câu trả lời với nguồn trích xuất. Không chấm độ chính xác từng chữ, mọi thông tin phụ hoặc toàn bộ bản OCR. Đây là kiểm thử hồi quy sau sửa lỗi, không phải tỷ lệ đúng trên tài liệu mới.
- Tổng hợp nhiều đợt. 4B chạy bù 23 câu văn bản sau khi bị gián đoạn. Sau các thay đổi riêng cho Downloads, chạy lại 35 câu mỗi model và chạy lại 3 câu song ngữ của 2B sau khi sửa xử lý phiên âm. Chỉ giữ kết quả cuối mỗi ID. Không tính lượt lỗi, lượt tìm từ khóa hay câu trả lời lặp từ cache.
- 12 DOCX được trích xuất bằng Word trong Protected View một lần, dùng chung cho hai model. PDF và ảnh dùng dữ liệu trích xuất riêng cho từng model. Các câu Downloads gọi trực tiếp hàm hỏi đáp sau trích xuất. Hai PDF quá lớn dùng trang 3–4 và trang 20 tách riêng, một PNG được thu nhỏ. Trang tính từ đầu mẫu nhập. Không đưa câu hỏi, văn bản hoặc kết quả riêng lên GitHub.
- Ghim có thể giữ nguyên dữ liệu từ nguồn sau khi gọi model, ví dụ khi model trả phiên âm thay cho chữ Hán. Kết quả phản ánh cả ứng dụng. Không phải đánh giá riêng đầu ra thô của model.
- Trên một PDF 17 trang có nền lặp, số lần gọi OCR giảm từ 17 xuống 8. Nhập lần đầu mất 65,5 giây với 2B và 32,8 giây với 4B, so với 120,3 và 68,9 giây trước đó. Tải máy khác nhau giữa các lượt. Một số PDF khác vẫn chậm hơn lần đo trước. Nhập lại trong phiên có thể dùng dữ liệu đã mã hóa. Tra nhanh và hỏi cùng câu trong 15 giây có thể dùng chung đoạn nguồn.
- 225 kiểm thử tự động đạt. Tệp đã nhập bằng bản cũ cần nhập lại để phân trang Word. Nếu thiếu Word, bị chặn script hoặc không đọc được bố cục, dùng PDF để kiểm tra trang. Tệp DOCX tạm là bản rõ trong thư mục tạm của Windows. Ghim dọn sau khi đọc, ngoại trừ trường hợp lỗi hệ thống hoặc bị dừng đột ngột.
- Ghim.exe với 4B và Chrome đã qua thử mở không nhập mã, chặn bốn yêu cầu thiếu quyền, hỏi đáp, mở nguồn, OCR và khóa phiên. Trong 405 mẫu TCP suốt 78,8 giây chỉ thấy địa chỉ loopback trong cây tiến trình được theo dõi. Phép thử này không bao phủ Word, UDP hay mọi kết nối ngắn.

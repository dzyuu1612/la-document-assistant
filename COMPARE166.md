# Ghim · So sánh Qwen3.5 2B và 4B

[Bảng đối chiếu từng câu (tải HTML rồi mở ngoại tuyến)](compare166.html) · [Tải ứng dụng Windows](downloads/Ghim-Windows-x64.zip) · [SHA-256](downloads/Ghim-Windows-x64.sha256)

332 câu trả lời bằng model thật. Lượt 4B gián đoạn sau 117 câu văn bản, sau đó chạy bù 23 ID còn thiếu. Bảng dùng trung vị, có tính thời gian khởi động của lượt chạy bù. [Kết quả mở rộng 402 lượt](VALIDATION402.md).

| Chỉ số | Qwen3.5 2B | Qwen3.5 4B |
|---|---:|---:|
| Đúng ý chính | 166/166 | 166/166 |
| Nguồn đầu tiên đúng trang | 166/166 | 166/166 |
| Dẫn đúng trang và không thừa trang | 166/166 | 166/166 |
| Đạt cả nội dung và dẫn trang | 166/166 | 166/166 |
| Câu trả lời mở đầu bằng trích dẫn nguyên văn | 18 | 1 |
| Hỏi đáp chung | 1.719,5 ms | 2.591,5 ms |
| Hỏi đáp văn bản (4 tác vụ song song) | 1.913 ms | 2.805,5 ms |
| Hỏi đáp 26 câu PDF (tuần tự) | 573,5 ms | 1.023,5 ms |
| Hỏi đáp 13 câu scan sau OCR | 602 ms | 1.144 ms |
| Nhập lần đầu một PDF scan | 6.873,5 ms | 11.328 ms |
| Hỏi lặp trên PDF khi còn cache | 5 ms | 8,5 ms |

Đọc từng kết quả trong [140 câu 2B](eval/history/desktop-2b-140.jsonl), [26 câu PDF 2B](eval/history/desktop-2b-26.jsonl), [140 câu 4B](eval/history/desktop-4b-140.jsonl) và [26 câu PDF 4B](eval/history/desktop-4b-26.jsonl).

Các lỗi đã xử lý gồm nhầm số lượng khác đơn vị, nhầm mức nghỉ phép với số ngày chuyển sang năm sau, nhầm mốc biên, sai đơn vị bảng, thiếu điều kiện, nhầm thao tác thay nhãn và trích thêm trang. 2B thường trích cả điều khoản để giữ nguyên điều kiện, nên đôi khi câu trả lời dài hơn yêu cầu. 4B vẫn là lựa chọn mặc định. Dùng Tra nhanh nếu chỉ cần xem đoạn gốc.

## Cách đọc kết quả

Mỗi model chạy 140 câu văn bản và 26 câu trên 7 PDF cố định. Trong nhóm PDF có 13 câu trên 4 bản scan, 13 câu trên 3 PDF chứa bảng. Hàm kiểm thử xác nhận ID, câu hỏi, model và số trang tham chiếu. Từng PDF được kiểm SHA-256 theo fresh-pdf.json trước khi nhập. Không dùng tài liệu công ty.

- **Nội dung** được Codex đối chiếu theo ý chính với rubric.json, fresh-pdf.json và câu hỏi. Đổi cách diễn đạt, dấu phân cách số, cách viết ngày hoặc trích nguyên câu phù hợp đều được chấp nhận. Một câu có kết luận mâu thuẫn hoặc sai đơn vị bị tính sai dù chứa con số đúng. Nếu câu hỏi chỉ hỏi giá trị, chấp nhận đúng số khi không nêu đơn vị. Chẳng hạn 4B trả 30.77 khi hỏi giá dầu năm trước, thiếu phần USD/thùng trong đáp án mẫu.
- **Dẫn trang** yêu cầu có ít nhất một dẫn trang, mọi trang nêu ra đều phải trùng trang chuẩn và có trong các nguồn trả về. Điều này không xác nhận từng mệnh đề trong câu trả lời.
- **Tốc độ** là thời gian đo phía trình kiểm thử. 140 câu đầu chạy bốn tác vụ song song trên văn bản có sẵn. 26 câu PDF hỏi tuần tự qua API, gồm lần đầu nạp model. Đo thời gian nhập scan từ lúc tải lên đến khi có nội dung, gồm cả xử lý PDF. Đo nhập lại và hỏi lặp riêng, không dùng các kết quả lặp để chấm. Thời gian phụ thuộc tải máy, bộ nhớ và trạng thái model.
- Đây là đánh giá **Ghim đầu cuối** với llama.cpp và trọng số thật. Ứng dụng lọc nguồn, kiểm tra đơn vị, có thể dịch lại hoặc dùng nguyên văn điều khoản được dẫn. Bộ câu hỏi đã được dùng để sửa lỗi, nên đây là kiểm thử hồi quy. Không suy rộng tỷ lệ này sang hợp đồng mới, chữ viết tay hay biểu đồ không có nhãn.

## Chạy lại trên Windows

Cần cài các gói Node theo README và tải đủ hai model vào cùng tài khoản Windows. Để kiểm thử không phải tải PDF từ Internet, chuẩn bị thư mục chứa các file theo manifest và chạy lần lượt bằng PowerShell.

~~~powershell
npm test
$env:DOC_MODEL = "qwen3.5:2b"
node run166.mjs my-2b D:\PDF
node check166.mjs my-2b --review
$env:DOC_MODEL = "qwen3.5:4b"
node run166.mjs my-4b D:\PDF
node check166.mjs my-4b --review
Remove-Item Env:DOC_MODEL
~~~

Chọn tiền tố mới cho mỗi lần chạy. Nếu bỏ đường dẫn, trình kiểm thử sẽ tải các PDF công khai theo manifest. Lệnh check166 kiểm tự động cấu trúc và dẫn trang. Tham số --review in câu trả lời bên cạnh đáp án để đối chiếu nội dung. Lệnh node compare-desktop.mjs dựng lại báo cáo HTML từ các lượt đã chấm trong eval/history. Mỗi bộ đánh giá gắn với mã băm của kết quả gốc.

## Kiểm tra ứng dụng Windows và kết nối mạng của bản trước

Hai lần chạy Ghim.exe dùng thư viện thử riêng và cùng tệp thực thi với gói phát hành. Trình chạy mở cửa sổ Chrome bằng hồ sơ riêng, tắt đồng bộ, tiện ích và giới hạn proxy, phân giải tên miền cho cửa sổ này. Thử giao diện qua Playwright trên một trang Chrome riêng, dùng vé một lần từ trình trợ giúp của gói EXE. Thực hiện tra nhanh, hỏi hạn thanh toán trong PDF mẫu, nhập bản scan nom-vn16.pdf rồi hỏi về thời gian treo cờ. Đối chiếu 15/09/2026 trang 2 và 10/5–14/5/2026 trang 1, sau đó khóa phiên. Cả hai lượt đạt. Sau khi đo, chỉ thu hẹp điều kiện dùng trích nguyên văn của 2B cho câu hỏi về thiếu hồ sơ. Không đổi EXE, mã mạng hay cách nạp mô hình.

| Cấu hình | Thời gian quan sát | Lần lấy mẫu TCP | Đích quan sát trong cây tiến trình Ghim |
|---|---:|---:|---|
| Chrome + 2B | 40,1 giây | 288 | 127.0.0.1 |
| Chrome + 4B | 54,5 giây | 389 | 127.0.0.1 |

Máy chủ ứng dụng và model chỉ lắng nghe trên 127.0.0.1 ở cổng 3188 và 13189 trong hồ sơ thử. Cổng của hồ sơ thường là 3187 và 13187. Các yêu cầu từ trang Playwright chỉ tới origin của Ghim. API từ chối bốn yêu cầu không có quyền (401), origin lạ (403) và vé đã dùng (401). Không có ô nhập mã. Mở lại Ghim.exe để tạo phiên mới.

**Giới hạn.** Lấy mẫu bảng kết nối TCP Windows theo PID bằng psutil, theo dõi các sự kiện request trên trang thử. Không giải mã HTTPS, không thu toàn bộ gói tin, không bao phủ UDP, tiến trình độc lập hoặc kết nối ngắn giữa hai mẫu. Trên bản ưu tiên Edge, từng quan sát msedge.exe mở HTTPS tới cổng 443 bên ngoài, kể cả khi đặt tùy chọn giới hạn mạng. Không xác định được nội dung và không có chứng cứ đó là tài liệu. Bản phát hành ưu tiên Chrome. Nếu máy chỉ có Edge thì vẫn có rủi ro kết nối nền. Tùy chọn trình duyệt không thay thế chính sách mạng của hệ điều hành.

Không gửi tài liệu mật vào công cụ nếu chưa được công ty cho phép. Khi cần cách ly, tải model trước rồi dùng máy ngoại tuyến hoặc chính sách chặn lưu lượng ra ngoài do CNTT quản lý. Cùng tài khoản Windows có thể mở thư viện. Tệp nguồn nằm ngoài phạm vi mã hóa của Ghim.

Tham khảo [cấu hình proxy của Microsoft Edge](https://learn.microsoft.com/en-us/deployedge/edge-learnmore-cmdline-options-proxy-settings) và [Windows DPAPI](https://learn.microsoft.com/en-us/windows/win32/api/dpapi/nf-dpapi-cryptprotectdata).

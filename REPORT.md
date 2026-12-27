# Ghim · Kiểm thử Qwen3.5 4B cục bộ

## Kiểm tra bản desktop có xác thực

Chạy `node run140.mjs` với tệp kết quả mới trên bộ 20 trang giả lập. [140 bản ghi Qwen3.5 4B](eval/history/ghim-desktop140.jsonl) có đủ 140 ID riêng biệt, không dùng câu trả lời dự phòng. Cả 140 câu có nguồn đầu tiên đúng trang kỳ vọng và dẫn trang đó trong câu trả lời. Không có dẫn trang nằm ngoài danh sách nguồn. 119 câu giống hệt bản citation-review140, 21 câu thay đổi đã được đối chiếu với rubric. Đúng trang không bảo đảm mọi chi tiết bổ sung đều đúng. Bộ này đã được dùng trong phát triển và không đo độ chính xác trên tài liệu mới.

Chạy `npm test` đạt 196/196, gồm kiểm tra truy cập SQLite, xác minh máy chủ, từ chối vé giả, vé hết hạn, vé đã dùng và thu hồi phiên. Bài chạy 140 câu gọi hàm hỏi đáp trực tiếp. Kiểm tra giao diện và API thực hiện riêng.

## Kết quả các vòng trước

Tải [doi-chieu.html](doi-chieu.html) và mở bằng trình duyệt để lọc theo lỗi, câu hỏi và nguồn. Kết quả gốc nằm trong [eval/history](eval/history). Ghép các tệp JSONL theo khóa id.

| Bộ | Ban đầu | Lần hai | Lần ba | Nhãn đúng trang ban đầu → lần ba |
|---|---:|---:|---:|---:|
| 140 câu, 20 trang giả lập | 131/140 | 136/140 | 135/140 | 130 → 138 |
| 4 PDF GitHub, 15 trang | 9/16 | 14/16 | 16/16 | 10 → 16 |

Chấm thủ công theo rubric.json và pdf-questions.json. Chấp nhận ý tương đương, loại câu sai phủ định, điều kiện, số liệu hoặc thêm thông tin sai. Đếm riêng nhãn [trang N] hoặc [page N] khớp trang kỳ vọng.

- baseline140, revised140, final140 chạy qua ask. Lượt ba sửa 9 lỗi ban đầu nhưng sai ở 25, 40, 48, 52, 80. Sau khi chỉnh cách diễn giải, targeted140 ghi 5/5 đúng ý chính khi chạy riêng. Câu 25 vẫn diễn đạt chưa tự nhiên. Lượt xác nhận bên dưới chạy sau thay đổi cuối.
- pdf-before, pdf-after, pdf-final chạy qua API trong bộ nhớ. Chốt câu hỏi và đáp án trước khi chạy. Lượt đầu có 4 câu không đến được model do lỗi giải mã JBIG2. Đã sửa đường dẫn WASM, đọc lại vùng số hiệu, bổ sung OCR ảnh bảng trên trang có chữ và giữ bảng ngắn liền nhau. Chỉ lượt đầu đo dữ liệu mới.
- OCR vẫn có thể sai ngày trên dấu và số nhỏ. Trang có cả chữ và hình chỉ xử lý thêm vùng ảnh lớn nhất đủ điều kiện. Tải lại PDF cũ để trích xuất lại.

## Lượt xác nhận bản GitHub

Chạy đủ 140 câu bằng Qwen3.5 4B, trên cùng 20 trang giả lập và bộ đáp án đã dùng ở trên. Đúng ý chính **139/140**. Trang mong đợi đứng đầu trong **140/140** câu và có trong danh sách nguồn của **140/140** câu. Nhãn trong lời đáp khớp trang mong đợi ở **138/140** câu. Mã câu thiếu nhãn chuẩn hoặc nhãn hợp lệ cho trang kỳ vọng là 96, 115.

Câu 127 gán số của tổng đài cho máy lẻ 042. Câu 58 trả đúng điều khoản đổi vé và dẫn trang 9, nhưng kèm các đoạn không liên quan. Câu 58 được tính đúng ý chính.

Xem [kết quả từng câu](eval/history/publication140.jsonl). Bảng và trình đối chiếu HTML phía trên giữ số liệu lịch sử của ba lượt đo trước.

## Kiểm thử lại sau sửa tổng đài và dẫn trang

| Phép đo trên cùng 140 câu | Bản GitHub trước | Sau khi sửa |
|---|---:|---:|
| Câu trả lời đúng ý chính theo đáp án đối chiếu | 139/140 | 140/140 |
| Nhãn trong lời đáp khớp trang mong đợi | 138/140 | 140/140 |
| Trang mong đợi xếp đầu danh sách nguồn | 140/140 | 140/140 |

Chạy mới đủ 140 câu bằng Qwen3.5 4B cục bộ. Ba câu sửa có trong lượt chạy đầy đủ.

- **96.** Nhiệt độ tối đa của kho lạnh là 8 °C [trang 14].
- **115.** Đơn hỏa tốc 700.000 đồng không được miễn cước [trang 17].
- **127.** Số được hỏi thuộc bộ phận hỗ trợ kỹ thuật [trang 19].

Câu 58 có thêm chi tiết ngoài phạm vi câu hỏi, dù trả đúng điều khoản chính. Kết quả 140/140 phản ánh ý chính và nhãn trang kỳ vọng trên bộ câu hỏi này.

[Kết quả từng câu](eval/history/citation-review140.jsonl) · [Đáp án đối chiếu](rubric.json)

## Phụ lục · Đợt trước

| Phép đo | Trước | Sau | Cách đọc |
|---|---:|---:|---|
| 140 câu trên 20 trang | 107/140 | 140/140 | Trang đứng đầu khớp đáp án |
| Cùng bộ trên, xét 5 kết quả đầu | 122/140 | 140/140 | Có chứa trang kỳ vọng |
| 30 câu trên 12 trang mới | 25/30 | 30/30 | 28/30 câu ban đầu có trang đúng trong 5 kết quả |
| 840 lượt biến đổi cách gõ | — | 840/840 | 6 phép biến đổi trên cùng 140 câu |
| Kiểm tra độc lập trên 8 trang | — | 12/12 | Xác minh trước vòng tinh chỉnh 30 câu |
| Qwen3.5 4B trên 12 tệp một trang | 11/12 | 12/12 | Đối chiếu thủ công thông tin chính, 11 câu sau sửa có trích dẫn trong lời đáp |
| Kiểm thử Node | — | 182/182 | Bao gồm 140 ca của bộ chính, không cộng trùng |

Bộ chính cố định trước khi chấm lần đầu. Kết quả sau là điểm trên dữ liệu đã dùng để sửa thuật toán. Điểm này không dự đoán độ chính xác trên tài liệu mới. Các ca mới có cả câu hỏi rất ngắn và câu mang hàm ý phủ định. Xem corpus.mjs, holdout.json và revised.json. Các biến thể gồm viết hoa, bỏ dấu, Unicode tổ hợp, nhiều khoảng trắng, emoji và cách xưng hô. Một số biến đổi có thể giữ nguyên câu gốc.

| Nhóm | Trước, đúng trang đầu | Sau |
|---|---:|---:|
| Mã số | 13/17 | 17/17 |
| Tiếng lóng | 16/20 | 20/20 |
| Đồng nghĩa | 18/19 | 19/19 |
| Ngày tháng | 3/4 | 4/4 |
| Tiếng Anh | 6/20 | 20/20 |
| Nhiễu | 6/8 | 8/8 |
| Pha ngôn ngữ | 8/12 | 12/12 |
| Quy định | 12/13 | 13/13 |
| Trái nghĩa và phủ định | 25/27 | 27/27 |

## Qwen trên máy

Trong live-results.jsonl, page chỉ vị trí trong bộ dữ liệu. Từng trang được gửi như một tệp TXT riêng nên số trang trong câu trả lời là 1. Với câu “bill INV-007 hết bn z”, lần đầu model trả ngày 15/09/2026. Sau khi chuẩn hóa, model trả đúng 1.250.000 đồng. Câu về khách vào phòng máy một mình có đáp án đúng nhưng thiếu số trang trong lời đáp. Ứng dụng vẫn hiển thị đoạn nguồn riêng. So sánh số tiền có tính đến dấu phân cách tiếng Anh. Đợt chạy này thực hiện trước lần cuối bổ sung từ vựng về tên, việc làm và vé.

## Bảo vệ dữ liệu

- Đã kiểm tra bằng dữ liệu giả lập việc khóa API, tiêu đề bảo vệ trình duyệt, giới hạn 2 yêu cầu xử lý đồng thời, lỗi không chứa chi tiết model, lọc định dạng, bỏ qua mã không tồn tại và xử lý trích dẫn trỏ ra ngoài nguồn.
- Đã kiểm tra tên và nội dung mã hóa bằng DPAPI theo người dùng hiện tại, giao dịch chuyển đổi có thể hoàn tác khi lỗi, khóa lại và đọc lại sau khi mở lại bằng Chrome ở 390 và 1280 px.
- Hỏi đáp chỉ gửi câu hỏi và tối đa 5 đoạn lấy từ tài liệu đang chọn đến model cục bộ. OCR gửi ảnh của tệp đang xử lý. Không cấp công cụ đọc thư mục, chạy lệnh hoặc truy vấn SQLite cho model. Không gửi lịch sử hay tên tệp kèm câu hỏi.
- Việc kiểm tra ngữ cảnh dùng hàm sinh câu trả lời giả lập để quan sát dữ liệu đầu vào. Chưa có kiểm thử xâm nhập hay đánh giá khả năng chống mọi cách thao túng model. Cần đối chiếu nguồn với bản gốc, đặc biệt với phủ định, biểu mẫu và điều khoản ngoại lệ.
- Giới hạn ở thư viện một người dùng. Mã cục bộ không tách được các tiến trình chạy dưới cùng tài khoản Windows. Chỉ mở tài liệu tin cậy. Không có môi trường cách ly riêng cho bộ phân tích tệp.

## Nguồn GitHub

Ghim dùng trực tiếp [Helmet](https://github.com/helmetjs/helmet) và [Primno DPAPI](https://github.com/primno/dpapi). Tham khảo [Underthesea](https://github.com/undertheseanlp/underthesea), [VnCoreNLP](https://github.com/vncorenlp/VnCoreNLP), [rank_bm25](https://github.com/dorianbrown/rank_bm25) và [OWASP ASVS](https://github.com/OWASP/ASVS). Truy xuất dùng mã JavaScript và từ điển tự viết. Không có tuyên bố chứng nhận ASVS.

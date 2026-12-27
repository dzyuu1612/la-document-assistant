# Kiểm thử Ghim với 7 PDF trên GitHub

Các tệp này không trùng bốn PDF trong bộ kiểm thử trước hoặc các PDF khác tìm thấy trong thư mục làm việc theo SHA-256. Có 3 bản scan tiếng Việt, 1 bản scan tiếng Anh và 3 PDF bảng tiếng Anh, tổng cộng 11 trang. [Danh sách tệp, commit, SHA-256, câu hỏi và đáp án đối chiếu](fresh-pdf.json).

## Nguồn và cách chấm

- [Hợp đồng giao thông, 5 trang, bảng xoay](https://raw.githubusercontent.com/tabulapdf/tabula-java/2cdf3b4fd3f7e921dca8cc6814cdd9316be40f0f/src/test/resources/technology/tabula/Publication_of_award_of_Bids_for_Transport_Sector__August_2016.pdf), câu 1–6.
- [Báo cáo giá năng lượng nông nghiệp, bảng và đồ thị](https://raw.githubusercontent.com/jsvine/pdfplumber/af4c1b149d736e876197c345a6b0378d17b3d189/examples/pdfs/ag-energy-round-up-2017-02-24.pdf), câu 7–10.
- [Thông báo treo cờ tại Hà Nội, scan](https://raw.githubusercontent.com/nrl-ai/nom-vn/2c99458ff55d7aa6b8c97398e2f0b1282efbcb73/benchmarks/data/vn_documents_ocr_v2/docs/real_hanoi_tb_453_flag.pdf), câu 11–13.
- [Trang sách tiếng Anh, scan có tranh](https://raw.githubusercontent.com/ocrmypdf/OCRmyPDF/be105958dda2e06e22ac6bafd12fac6092f3f676/tests/resources/c03-29.pdf), câu 14–16.
- [Quyết định chống ngập Hà Nội, scan](https://raw.githubusercontent.com/nrl-ai/nom-vn/2c99458ff55d7aa6b8c97398e2f0b1282efbcb73/benchmarks/data/vn_documents_ocr_v2/docs/real_hanoi_qd_2280_water.pdf), câu 17–20.
- [Bảng thống kê 324 và 325 trên cùng một trang](https://raw.githubusercontent.com/tabulapdf/tabula-java/2cdf3b4fd3f7e921dca8cc6814cdd9316be40f0f/src/test/resources/technology/tabula/12s0324.pdf), câu 21–23.
- [Công văn về metro, scan có dấu và chữ ký](https://raw.githubusercontent.com/nrl-ai/nom-vn/2c99458ff55d7aa6b8c97398e2f0b1282efbcb73/benchmarks/data/vn_documents_ocr_v2/docs/real_cv_3722_metro.pdf), câu 24–26.

Câu 1–20 dùng so sánh trước và sau. Hai tệp cuối được dành riêng đến khi sửa xong lượt đầu. Sau lần chạy bổ sung, đã dùng lỗi của câu 23 để chỉnh truy xuất. Do đó kết quả cuối là kiểm thử hồi quy trên bảy tài liệu đã biết. Mỗi câu chỉ cần một trang nguồn. Chỉ tệp hợp đồng kiểm tra khả năng chọn giữa nhiều trang.

So với ảnh trang gốc, kiểm tra số, đơn vị, ngày, tên và điều kiện. Chấm riêng trang trích dẫn, chỉ đạt khi có nhãn đúng và không có nhãn sai. Nhãn phải thuộc nguồn trả về. Đáp án từ tìm kiếm từ khóa không tính là chạy model. Mẫu nhỏ, chấm nội dung thủ công.

## Cách chạy lại trên Windows

Dùng Node.js 24 và Qwen3.5 4B đã tải qua Ollama. Chạy tại thư mục gốc của repo. Không mở cùng lúc chương trình đánh giá khác trên cổng 13188.

```powershell
npm ci
node run-holdout.mjs eval/history/pdf-new-local.jsonl
node check-fresh.mjs local
npm test
```

Tên tệp đầu ra phải mới. Trình chạy tải từ commit cố định, kiểm tra SHA-256, nhập qua API vào SQLite trong bộ nhớ, hỏi model và lặp lại đúng câu để đo cache. Dùng đối số thứ hai là đường dẫn thư mục nếu đã có tệp cục bộ đặt đúng tên manifest. Trình kiểm tra đối chiếu ID, model, nguồn và trang tự động, sau đó in từng đáp án để người đọc so với tài liệu.

## Thay đổi

- Dựng lại hàng bằng tọa độ hiển thị, kể cả trang xoay. Giữ tiêu đề, đơn vị và từng kỳ báo cáo bên cạnh dữ liệu. Tách bảng theo số khi câu hỏi nêu rõ số bảng.
- Lọc đoạn lặp và ưu tiên các hàng liên quan. Gói ngữ cảnh ngắn hơn giảm lượng văn bản cần xử lý.
- Giới hạn bộ nhớ đệm prompt của llama.cpp ở 128 MiB, giới hạn kích thước lô xử lý và số token ảnh cho chế độ tương tác. Các lần thử ban đầu trên máy thiếu bộ nhớ gặp lỗi cấp phát. Hai lượt so sánh dùng cùng giới hạn với Qwen3.5 4B. Thời gian phụ thuộc ứng dụng đang dùng GPU.
- Cache phía máy chủ chỉ dùng khi khớp phiên, tài liệu, câu hỏi và ngôn ngữ. Giới hạn 24 mục trong 120 giây, mã hóa DPAPI, xóa khi khóa phiên, đổi tài liệu hỏi hoặc xóa tài liệu. Không lưu câu trả lời dự phòng.

## Kết quả

| Kiểm tra | Trước sửa | Sau sửa trên 20 câu chung |
|---|---:|---:|
| Nội dung chính xác, không kèm khẳng định sai | 12/20 | 20/20 sau kiểm tra lại đơn vị |
| Trang đầu tiên đúng | 19/20 | 20/20 |
| Có dẫn đúng trang | 20/20 | 20/20 |
| Trung vị thời gian hỏi, kể cả câu khởi động | 2.436 ms | 2.200,5 ms |
| Trung vị 10 câu bảng | 4.008 ms | 1.750 ms |
| Trung vị 10 câu trên văn bản scan đã nhận dạng | 1.259 ms | 2.547,5 ms |
| Tổng 20 lần hỏi | 61,641 giây | 52,474 giây |

Đo HTTP từ lúc gửi câu hỏi đến khi nhận JSON, không cộng thời gian nhập tệp. So sánh [bản gốc](eval/history/pdf-new-before.jsonl) và [lượt 26 câu](eval/history/pdf-new-final.jsonl) trên cùng máy, mỗi lượt khởi động model riêng. Câu đầu mất 11,028 và 10,170 giây. Trung vị lần hỏi lặp lại đúng nội dung trong 20 câu là 3 ms, đo riêng. Một lượt đo mỗi phiên bản không loại trừ được ảnh hưởng của tải GPU. Các câu bảng nhanh hơn rõ rệt, nhóm scan chậm hơn trong lượt đo này. Nhập ba bản scan chung mất lần lượt 24,1 / 11,7 / 21,8 giây trước sửa và 27,2 / 23,8 / 39,6 giây sau sửa.

### Đối chiếu nội dung

- Câu 1 thiếu khoản 11.200 USD bên cạnh 62.785.105 JPY. Câu 2 và 4 ghép nhầm phương thức mua sắm vào tên nhà cung cấp. Câu 5 đúng số tiền nhưng gọi số thứ tự 35 là số hợp đồng. Câu 3 đúng đáp án lẫn dẫn trang dù nguồn đầu tiên xếp sai.
- Câu 7–10 đều sai ở lượt đầu do nhầm kỳ hoặc không nối được tên hàng với số liệu. Số đúng lần lượt là 1,35–1,42 USD/gallon, 54,29, 30,77 USD/thùng và 61,46. Câu 8 còn thêm đơn vị không ghi trong bảng ở lượt 26 câu. Sau khi sửa, [chạy lại cả 13 câu bảng bằng gói Windows](eval/history/pdf-new-portable.jsonl) cho kết quả đúng cả nội dung và trang.
- Câu 11–20 trả đúng các thông tin cần tra trên ba trang scan. Các ngày tháng và tên được kiểm tra theo hình trang gốc. Kết quả này chỉ đánh giá phần được hỏi, không chứng nhận bản OCR đúng từng chữ.
- Câu 21–23 hỏi bảng 325. [Lượt thử đầu trên hai PDF bổ sung](eval/history/pdf-new-after.jsonl) cho hai số đúng 100.496 và 234.551 nhưng câu 23 tự mâu thuẫn. Sau khi giữ chú thích riêng của bảng, cả ba đáp án đều đúng, gồm 12.371 cơ quan báo cáo.
- Câu 24–26 kiểm tra số công văn, thời hạn và điểm đến của tuyến metro. Câu 25 đúng thời hạn nhưng tự thêm tên đề án. [Lượt chỉnh lời nhắc](eval/history/pdf-new-deadline.jsonl) vẫn còn từ thừa. Sau khi chỉ trích nguyên cụm thời gian nếu câu trả lời và trang nguồn trùng khớp, [bản đóng gói cuối](eval/history/pdf-new-metro.jsonl) trả đúng cả ba câu.

**Tổng hợp lần kiểm tra mới nhất của từng câu** đạt 26/26 nội dung và 26/26 dẫn trang. Đây là tổng hợp nhiều lượt, không phải một lượt hoàn hảo từ đầu. Lượt 26 câu trước hai sửa đổi cuối có 24/26 nội dung theo tiêu chí nghiêm ngặt. Chạy `node check-fresh.mjs` để xem từng câu sau khi ghép các lượt kiểm tra lại. Không dùng kết quả ghép để tính mức tăng tốc. Lần chạy lại riêng ba câu metro mất 65,7 giây để khởi động và nhập bản scan.

Bộ kiểm thử tự động đạt 204/204. Không chạy lại bộ 140 câu cũ trong lần đánh giá này.

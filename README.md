# Ghim · Trợ lý tài liệu Việt–Anh

Ghim đọc tài liệu trên máy Windows, tìm đoạn liên quan và trả lời kèm số trang để bạn đối chiếu. Dùng Ghim để tra mã hồ sơ, hỏi điều khoản, tìm hạn thanh toán hoặc đọc số liệu trong PDF. Ứng dụng chạy Qwen3.5 4B hoặc 2B cục bộ và dùng SQLite cho thư viện cá nhân.

[Tài liệu luồng xử lý (Word)](docs/Luong-xu-ly-La.docx) · [Báo cáo kiểm thử](REPORT.md) · [Đối chiếu 156 câu trả lời](doi-chieu.html) · [English quick start](#english-quick-start)

## Bản Windows x64 chạy trực tiếp

Ghim ưu tiên Chrome, sau đó mới thử Edge với hồ sơ trình duyệt riêng. Cửa sổ ứng dụng giới hạn truy cập mạng bằng tùy chọn dòng lệnh. Edge vẫn từng mở kết nối HTTPS nền khi thử nghiệm. Nếu quy định yêu cầu cách ly mạng, hãy ngắt mạng hoặc dùng chính sách chặn kết nối ra ngoài do bộ phận CNTT quản lý. Không chia sẻ tài khoản Windows với người không có quyền đọc thư viện.

[Kiểm thử 402 lượt và phân trang Word](VALIDATION402.md) · [Đối chiếu 2B và 4B trên 166 câu, tốc độ và giới hạn bảo mật](COMPARE166.md)

- **Ghim.exe** mở trực tiếp bằng phiên tự động. Khi khóa hoặc hết phiên, mở lại biểu tượng Ghim. Giao diện không có ô nhập mã. Mở URL trần sẽ không cấp quyền.
- **Mo-Ghim-2B.cmd** mở bản nhẹ sau khi thoát Ghim từ khay hệ thống. Cần Ollama để tải model 2B lần đầu. Mở Ghim.exe để quay lại 4B mặc định.
- **Tra nhanh** hiển thị đoạn liên quan và trang. **Gửi** cho xem nguồn gợi ý trước khi có câu trả lời. Ảnh và trang scan vẫn cần OCR khi nhập. Với biểu đồ cũ, nhập lại bản sao nếu cần nhận dạng lại. Kiểm tra số liệu trên bản gốc.
- AI nạp trước khi mở thư viện. Đặt GHIM_PRELOAD=0 nếu muốn tiết kiệm bộ nhớ khi chỉ tìm văn bản. GHIM_ISOLATED=1 mở thư viện thử Ghim-Sandbox riêng trên 127.0.0.1, cổng 3188 và 13189. Hồ sơ này vẫn dùng cùng tài khoản Windows.


[**Tải Ghim kèm hướng dẫn tiếng Việt và PDF mẫu**](https://github.com/dzyuu1612/la-document-assistant/releases/download/v1.0.0/Ghim-Cho-Chu.zip)

[Tải Ghim-Windows-x64.zip](https://github.com/dzyuu1612/la-document-assistant/raw/refs/heads/main/downloads/Ghim-Windows-x64.zip) · [Kiểm tra 166 câu và tốc độ OCR](SCAN166.md)

Giải nén toàn bộ ZIP vào thư mục mới và mở **Ghim.exe**. Giữ nguyên hai thư mục **app** và **runtime** bên cạnh chương trình. Nếu chưa có mô hình, chạy **Cai-AI-Qwen.cmd** theo hướng dẫn trong gói. Thoát bản Ghim cũ từ khay hệ thống trước khi mở bản này. Các bản chạy cùng tài khoản Windows dùng chung thư viện mặc định.

[Mã SHA-256 của gói](downloads/Ghim-Windows-x64.sha256) · [Kiểm thử 7 PDF thực tế và thời gian trả lời](FRESH-PDF.md)

## Cài đặt trên Windows x64

1. Cài Git, Node.js 24 x64 và Ollama. Mở lại PowerShell sau khi cài để cập nhật `PATH`. [Git](https://git-scm.com/install/windows) · [Node.js](https://nodejs.org/en/download) · [Ollama](https://ollama.com/download/windows)
2. Tải mô hình và lấy mã nguồn. Lần tải đầu cần kết nối mạng và vài GB ổ đĩa.

   ```powershell
   node --version
   ollama pull qwen3.5:4b
   git clone --branch main https://github.com/dzyuu1612/la-document-assistant.git
   Set-Location la-document-assistant
   ```

3. Chạy `Chay.cmd` từ File Explorer hoặc `.\Chay.cmd` trong PowerShell. Trình chạy cài các gói từ `package-lock.json` khi máy chưa có thư viện, khởi động máy chủ và mở thẳng ứng dụng tại [http://127.0.0.1:3187](http://127.0.0.1:3187) (không cần nhập mã mở khóa).

Để xem log khởi động trực tiếp, chạy `npm ci` rồi `npm start`. Dùng `Ctrl+C` tại cửa sổ đang chạy `npm start` để dừng máy chủ.

Khi GPU thiếu bộ nhớ, có thể đặt `$env:GHIM_CPU="1"` trong PowerShell rồi chạy `.\Ghim.exe` sau khi thoát máy chủ cũ. Chế độ này chậm hơn và cần RAM trống.

### Đọc nhanh bản scan

Ghim dựng trang theo kích thước phù hợp với model, thử lại ở độ phân giải lớn khi nhận dạng dưới 48 ký tự và giữ kết quả dài hơn. Khi nhập lại đúng nội dung PDF trong cùng phiên, ứng dụng có thể dùng lại bản trích xuất được mã hóa để tạo một bản ghi độc lập. Tối đa 32 dấu vân tay tạm thời được giữ trong bộ nhớ. Khóa phiên hoặc khởi động lại máy chủ nếu cần đọc lại hoàn toàn bằng OCR. Hãy so sánh tên riêng và chữ viết tay với bản gốc.

## Dùng tài liệu mẫu và tệp cá nhân

1. Chọn **Thử PDF mẫu**, hoặc chọn **Thêm tệp** để nhập PDF, DOCX, TXT UTF-8, PNG hay JPEG.
2. Chọn tài liệu ở thanh bên. Với PDF mẫu, hỏi **Hạn thanh toán là ngày nào?** hoặc thử kiểu gõ **hạn ttoan khi nào z**. Kiểm tra trang 2 trong phần nguồn.
3. Bấm **VI** hoặc **EN** để đổi giao diện và ngôn ngữ của câu trả lời tiếp theo. Nội dung nguồn vẫn giữ nguyên ngôn ngữ. Ví dụ tiếng Anh là **What is the payment deadline?**
4. Bấm một đoạn trong danh sách nguồn để xem trang tương ứng. Khi cần tra nhiều trường, hỏi rõ tên các trường và ghi điều kiện cho phần thiếu, ví dụ **Liệt kê số hóa đơn, hạn thanh toán và tổng tiền. Ghi rõ mục nào tài liệu không có.**
5. Dùng **Xóa** trong tài liệu nếu muốn gỡ tài liệu đó khỏi thư viện.

Mỗi câu hỏi xử lý độc lập trên tài liệu đang chọn. Với TXT và ảnh, số trang 1 chỉ khối văn bản trích xuất. Trên Windows có Microsoft Word, Ghim mở bản sao DOCX tạm trong Protected View để xác định vị trí ngắt trang (tối đa 1.000 trang). Hãy nhập lại tệp cũ. Phông chữ và bố cục có thể làm thay đổi số trang. Khi Word không khả dụng hoặc chỉ có một khối văn bản, Ghim ghi [DOCX]. Hãy xuất PDF để đối chiếu. Đặt GHIM_WORD=0 nếu muốn tắt tích hợp Word. Bản sao tạm không được Ghim mã hóa và có thể còn lại nếu ứng dụng bị dừng đột ngột. Với PDF, số trang tính từ trang đầu tệp, kể cả trang bìa.

## Luồng xử lý

```mermaid
flowchart TD
    U[Trình duyệt · giao diện VI và EN] --> A[API Node.js · kiểm tra quyền truy cập]
    A -->|Nhập tệp| X{Đọc theo định dạng}
    X -->|PDF có lớp chữ| P[PDF.js đọc từng trang]
    X -->|PDF scan hoặc ảnh| O[Qwen nhận dạng chữ từ ảnh]
    X -->|DOCX hoặc TXT| D[Word và Mammoth hoặc bộ đọc UTF-8]
    P -->|Ảnh lớn đủ điều kiện| O
    P --> S[SQLite · tên và văn bản được DPAPI bảo vệ]
    O --> S
    D --> S
    A -->|Đặt câu hỏi| R[Tìm đoạn liên quan trong tài liệu đã chọn]
    S --> R
    R -->|Tối đa 5 đoạn| M[Qwen trả lời tại llama-server cục bộ]
    M --> C[Kiểm tra số trang trong câu trả lời]
    C --> U
    R -->|Không tìm thấy đoạn| U
    C -->|Model hoặc nhãn trang lỗi| F[Thông báo và các đoạn nguồn để đọc]
    F --> U
```

- **Nhập.** PDF.js lấy lớp chữ theo từng trang. Trang scan được kết xuất ảnh cho OCR. Với trang có chữ, Ghim có thể OCR thêm vùng ảnh lớn đủ điều kiện để đọc bảng nhúng. Một số số hiệu viết tay được đọc lại từ vùng đầu trang và đánh dấu khi cần đối chiếu.
- **Truy xuất.** Ghim chia văn bản theo trang thành đoạn tối đa khoảng 1.150 ký tự, chồng 150 ký tự. Trang ngắn có bảng phân cột được giữ liền khối. Bảng dài có cấu trúc phù hợp được tách theo hàng cùng tiêu đề và kỳ báo cáo. Tệp đã nhập bằng bản trước cần được nhập lại để dùng cách đọc bảng mới. Thuật toán cân nhắc mã, điều khoản, ngày, số điện thoại, từ đồng nghĩa Việt–Anh, kiểu gõ thiếu dấu và viết tắt khi xếp hạng.
- **Trả lời.** Ghim gửi câu hỏi và tối đa 5 đoạn nguồn từ tài liệu đang mở đến mô hình ở máy này. API trả nội dung, model và danh sách nguồn. Số trang trong nhãn `[trang N]` hoặc `[page N]` phải thuộc tập nguồn đã gửi. Khi nguồn trải nhiều trang và câu trả lời chưa dẫn trang được xếp đầu, Ghim cho model đọc riêng trang đó và kiểm tra xem nó có đủ thông tin để trả lời hay không. Khi đủ căn cứ, Ghim có thể bổ sung nhãn của trang vừa đọc. Nếu chưa có câu trả lời có dẫn trang, các đoạn đã tìm vẫn hiện để bạn đọc.
- **Giới hạn mỗi lần nhập.** PDF và DOCX tối đa 64 MiB và 8 triệu ký tự. PDF tối đa 1.000 trang, trong đó tối đa 100 trang cần OCR. TXT và ảnh tối đa 15 MiB và 2 triệu ký tự. PDF có mật khẩu cần được mở khóa ở nguồn trước khi nhập. Chất lượng nhận dạng phụ thuộc vào độ rõ và bố cục. Khi số liệu, ngày tháng hoặc chữ trên con dấu quan trọng, hãy mở tệp gốc để kiểm tra.

### Bố cục mã nguồn

| Tệp | Vai trò |
| --- | --- |
| `Chay.cmd`, `index.html`, `client.js`, `style.css` | Khởi động trên Windows và giao diện song ngữ |
| `server.mjs`, `privacy.mjs` | API, SQLite, xác thực phiên, DPAPI và lời gọi model cục bộ |
| `extract.mjs`, `regions.mjs` | Trích xuất văn bản, kết xuất ảnh và chọn vùng OCR |
| `retrieval.mjs`, `clarification.mjs` | Chia đoạn, xếp hạng nguồn và diễn giải câu hỏi |
| `corpus.mjs`, `rubric.json`, `pdf-questions.json` | Câu hỏi, tiêu chí chấm và nguồn PDF kiểm thử |
| `run140.mjs`, `run-pdf.mjs`, `*.test.mjs` | Chạy model thật và chạy bộ kiểm thử tự động |

## Dữ liệu và API nội bộ

Ghim.exe và Chay.cmd kiểm tra chữ ký HMAC của máy chủ trên 127.0.0.1:3187 bằng khóa riêng cho mỗi lần khởi động, lưu qua DPAPI trong access.bin. Vé mở ứng dụng dùng một lần có hiệu lực 30 giây. Giao diện xóa vé khỏi URL và đổi lấy phiên trong bộ nhớ. Phiên hết hạn sau 15 phút không gọi API hoặc khi bấm Khóa. Mở lại bằng biểu tượng Ghim để vào thư viện. Người hoặc chương trình chạy dưới cùng tài khoản Windows có thể mở thư viện. Lịch sử hiển thị nằm trong tab. Máy chủ giữ tối đa 24 kết quả mã hóa bằng DPAPI trong RAM trong 120 giây, tách theo phiên, tài liệu, câu hỏi và ngôn ngữ. Khóa phiên hoặc xóa tài liệu sẽ xóa bộ nhớ đệm tương ứng. Lựa chọn VI hoặc EN được lưu trên trình duyệt.

SQLite lưu tại `%LOCALAPPDATA%\DocViet\docs.sqlite`. Tên tài liệu và văn bản trích xuất được mã hóa bằng Windows DPAPI theo tài khoản hiện tại. Tệp gốc và lịch sử hỏi đáp không được lưu vào SQLite. ID, số trang và kích thước dữ liệu vẫn là metadata. Giữ bản gốc nếu cần chuyển sang tài khoản Windows khác. Thiết kế hướng đến thư viện cá nhân trên một máy, dùng cổng loopback mặc định.

Dùng `X-Language: vi` hoặc `X-Language: en` để chọn ngôn ngữ thông báo. Mọi API tài liệu yêu cầu `Authorization: Bearer <mã>`. Khi tích hợp thủ công, chạy `node privacy.mjs` trên cùng tài khoản và giữ kín mã này cho đến khi khởi động lại máy chủ. Endpoint hỏi đáp cũng nhận `lang` trong JSON. Giữ nguyên địa chỉ `127.0.0.1`, vì máy chủ kiểm tra header Host và Origin.

| Method và đường dẫn | Dữ liệu gửi | Kết quả chính |
| --- | --- | --- |
| `GET /status` | — | Trạng thái máy chủ, dùng để kiểm tra đã khởi động |
| `GET /api/docs` | — | Danh sách `id`, `name`, `count` |
| `POST /api/docs` | Multipart với trường `file` | HTTP 201 và `id` |
| `GET /api/docs/{id}` | — | `id`, `name`, `count`, `pages` |
| `POST /api/docs/{id}/ask` | `{"question":"Hạn thanh toán là ngày nào?","lang":"vi"}` | `answer`, `model`, `sources` chứa `page` và `text` |
| `DELETE /api/docs/{id}` | — | Xóa bản ghi tài liệu |

## Kiểm thử

```powershell
npm ci
npm test
npm run benchmark
npm run variants
```

`npm test` chạy bộ kiểm thử Windows cho API, tìm nguồn, ngôn ngữ, quyền truy cập, PDF và OCR giả lập. `benchmark` chấm vị trí trang đúng. `variants` thử các biến thể gõ. Hai phép đo truy xuất này chấm nguồn riêng với độ chính xác câu trả lời của model.

Chạy lần lượt các lệnh sau khi đã tải Qwen3.5 4B. Cả hai lệnh dành cổng `13188` cho mô hình đánh giá. Dùng tên đầu ra mới cho từng lượt để dễ đối chiếu.

```powershell
node run166.mjs trial
node check166.mjs trial --review
npm run real140 -- answers-140.jsonl
npm run realpdf -- answers-pdf.jsonl
```

`real140` ghi kết quả theo `id` và tiếp tục các câu chưa có nếu gọi lại với tên tệp cũ. Kiểm tra tệp `.errors` nếu quá trình gặp phản hồi lỗi. `realpdf` cần tên đầu ra chưa tồn tại. Lệnh tải 4 tệp GitHub được ghim commit, xác minh SHA-256 rồi nhập qua API trong bộ nhớ. Với tệp đã tải sẵn, truyền thư mục chứa chúng sau tên đầu ra, ví dụ `npm run realpdf -- answers-pdf.jsonl .\fixtures-local`. Tên và checksum nằm trong [pdf-questions.json](pdf-questions.json). So sánh từng câu với [rubric.json](rubric.json) hoặc đáp án trong manifest PDF, đồng thời kiểm tra trường `error` và nhãn trang.

| Kiểm thử đã ghi nhận | Điểm ban đầu | Sau sửa 1 | Sau sửa 2 |
| --- | ---: | ---: | ---: |
| Câu trả lời trên 140 câu giả lập | 131/140 | 136/140 | 135/140 |
| Câu trả lời thực tế trên 4 PDF | 9/16 | 14/16 | 16/16 |
| Bộ kiểm thử Node sau cập nhật | — | — | 188/188 |

Sau một lần chỉnh diễn giải nữa, 5 câu lỗi của lượt 140 câu cuối được chấm lại riêng và đều đúng ý chính. Lượt gần nhất bằng Qwen3.5 4B chạy đủ 140 câu sau khi sửa tra cứu tổng đài và dẫn trang. Đúng ý chính 140/140 câu, có nhãn đúng trang 140/140 câu. Xem [kết quả từng câu](eval/history/citation-review140.jsonl). PDF ở các lượt sau được dùng lại để xác minh sửa lỗi. Tải `doi-chieu.html` rồi mở bằng trình duyệt để lọc câu theo lỗi và đọc cả đáp án lẫn nguồn mong đợi. [Báo cáo phương pháp và kết quả](REPORT.md)

## Xử lý sự cố

| Hiện tượng | Cách kiểm tra |
| --- | --- |
| Không chạy được `node`, `npm` hoặc `ollama` | Mở PowerShell mới, kiểm tra `node --version` và `ollama --version`. Cài Node.js 24 x64 cho gói native trên Windows. |
| `Chay.cmd` báo `Server not ready` | Đợi vài giây và chạy lại. Dùng `npm start` để xem log, và kiểm tra xem cổng 3187 đang do bản Ghim khác sử dụng hay không. |
| Phiên không còn hợp lệ | Mở lại `Ghim.exe` hoặc `Chay.cmd` để tạo phiên mới. Sử dụng cùng tài khoản Windows đã khởi động ứng dụng. |
| Có đoạn nguồn nhưng model chưa trả lời | Kiểm tra `ollama list` có `qwen3.5:4b`. Chờ model tải lần đầu. Đảm bảo bản cài có `node_modules/@cherrystudio/llama-server-win32-x64/llama-server.exe`. |
| Dùng thư mục model khác | Đặt `$env:OLLAMA_MODELS` tới thư mục có `manifests` và `blobs` trước khi chạy `npm start`. Mặc định Ghim đọc thư mục `.ollama/models` trong hồ sơ người dùng. Model mặc định đọc cả trọng số và projector từ manifest. |
| OCR thiếu trang, bảng hoặc số liệu | Thử ảnh rõ hơn hoặc chia PDF theo giới hạn. Tải lại tài liệu đã nhập bằng bản cũ để chạy bộ trích xuất hiện tại. |

## Thư viện và nguồn PDF trên GitHub

- Đọc lớp chữ PDF, giải mã và kết xuất trang với canvas. [PDF.js](https://github.com/mozilla/pdf.js) · [@napi-rs/canvas](https://github.com/Brooooooklyn/canvas)
- Đọc chữ trong DOCX. [Mammoth.js](https://github.com/mwilliamson/mammoth.js)
- Tải Qwen3.5 4B bằng Ollama và chạy suy luận bằng `llama-server` trong gói Windows x64 của Cherry Studio. Ollama được dùng để cung cấp các tệp model, còn Ghim gọi `llama-server` trên cổng `13187`. [Ollama](https://github.com/ollama/ollama) · [Qwen3.5 4B](https://ollama.com/library/qwen3.5:4b) · [llama.cpp](https://github.com/ggml-org/llama.cpp) · [Gói Windows](https://www.npmjs.com/package/@cherrystudio/llama-server-win32-x64)
- Bảo vệ dữ liệu lưu trên Windows và đặt header HTTP. [@primno/dpapi](https://github.com/primno/dpapi) · [Helmet](https://github.com/helmetjs/helmet)
- Bộ kiểm thử công khai lấy quyết định tiếng Việt dạng scan, báo cáo bán lẻ có bảng nhúng, bảng số liệu tiếng Anh và tài liệu tiếng Anh scan nghiêng. Bốn repo dưới đây cung cấp tệp kiểm thử. Ghim tải bản ghim theo commit khi chạy `realpdf`. [nom-vn](https://github.com/nrl-ai/nom-vn) · [Retail-Sales-Performance](https://github.com/Pkiitti/Retail-Sales-Performance) · [Camelot](https://github.com/camelot-dev/camelot) · [OCRmyPDF](https://github.com/ocrmypdf/OCRmyPDF)

## English quick start

1. Install Git, Node.js 24 x64, and Ollama on Windows. Run `ollama pull qwen3.5:4b` to download the model.
2. Clone this repository and run `Chay.cmd`. Use the automatically opened window and select **EN**. Direct links require authentication. Relaunch Ghim.exe or Chay.cmd for passwordless access.
3. Try the sample PDF or upload a PDF, DOCX, UTF-8 TXT, PNG, or JPEG. Ask **What is the payment deadline?** and open the page cited in the answer.
4. Run `npm ci` and `npm test` for automated checks. Run `npm run real140 -- answers-140.jsonl` or `npm run realpdf -- answers-pdf.jsonl` for local-model evaluation.

Reimport older DOCX files to paginate them with desktop Word in Protected View. A single text block is labelled DOCX. Export to PDF for stable page references. Ghim sends the question and source passages to a model running on your computer. SQLite stores extracted document text protected by Windows DPAPI. For detailed setup, source code paths, upload limits, API calls, and evaluation results, see the Vietnamese sections above and the [Word workflow](docs/Luong-xu-ly-La.docx).

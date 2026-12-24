import {retrieve} from './retrieval.mjs'
const docs=[
 'Mục 3.1. Nhân viên làm việc từ xa tối đa 02 ngày mỗi tuần, cần trưởng nhóm xác nhận.',
 'Mục 3.10. Thực tập sinh chỉ được làm việc tại văn phòng. Không áp dụng chế độ làm từ xa.',
 'Mã DH-0021. Người nhận Lý Thu Hà, quận 3. Tổng tiền 810.000 đồng. Nhận hàng ngày 12/05/2026.',
 'Mã DH-0210. Người nhận Lý Tuấn An, quận 7. Tổng tiền 180.000 đồng. Nhận hàng ngày 05/12/2026.',
 'Nhà sách mở cửa lúc 7 giờ sáng vào ngày thường và lúc 9 giờ sáng Chủ nhật.',
 'Nhà sách đóng cửa lúc 21 giờ. Quầy đổi trả dừng nhận hàng trước 20 giờ.',
 'Chỉ trẻ em dưới 6 tuổi được miễn phí vé vào cửa. Khách đủ 6 tuổi phải mua vé.',
 'Vé gửi xe máy giá 5.000 đồng mỗi lượt. Xe đạp được gửi miễn phí.',
 'Hotline bảo hành 1900 5612. Quầy hỗ trợ đổi sản phẩm lỗi trong vòng 07 ngày.',
 'Bộ phận tuyển dụng nhận hồ sơ qua email. Ứng viên có bằng ngoại ngữ được ưu tiên.',
 'Phiếu bảo trì MT-101 cho thang máy. Kỹ thuật viên Trần Hữu Đạt đến lúc 14:30.',
 'Phiếu bảo trì MT-110 cho điều hòa. Kỹ thuật viên Võ Hải đến lúc 09:30.'
]
const probes=[
 [1,'wfh tối đa bn buổi 1 tuần z'],[1,'remote work limit per week?'],[1,'Mục 3.1'],[2,'intern có dc wfh hem'],[2,'muc 3.10 noi j'],[2,'Thực tập sinh làm tại nhà được chứ?'],
 [3,'DH0021 ai nhận'],[3,'đơn của chị Hà hết nhiu xiền'],[3,'DH-0021, when will it arrive?'],[4,'DH-0210 bao tiền'],[4,'Tuấn An ở q mấy?'],[4,'ngày 05/12/2026 nhận đơn nào?'],
 [5,'Mấy h mở cửa chủ nhật'],[5,'Sunday opening hours?'],[5,'nhà sách ngày thường mở cửa lúc mấy giờ'],[6,'mấy h đóng cửa'],[6,'Quầy đổi trả nhận lúc 20h30 k?'],[6,'closing time for the bookstore?'],
 [7,'6t có mất tiền vé vào cửa k'],[7,'bé 5 tuổi vào cửa miễn phí hả'],[8,'xe đạp gửi mất tiền không'],[8,'đậu xe máy tốn nhiêu?'],[9,'19005612'],[9,'hotline warranty'],[10,'gửi CV qua đâu?'],[10,'recruitment email?'],
 [11,'mt101 thợ nào'],[11,'ai phụ trách thang máy?'],[12,'MT-110 time?'],[12,'anh Võ Hải tới mấy giờ']
]
const results=probes.map(([expected,q])=>({q,expected,rank:retrieve(docs,q).map(x=>x.page)}))
console.log(JSON.stringify({total:results.length,top1:results.filter(x=>x.rank[0]===x.expected).length,top5:results.filter(x=>x.rank.includes(x.expected)).length,results},null,2))

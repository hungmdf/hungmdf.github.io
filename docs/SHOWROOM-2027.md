# Hùng MDF · Showroom 2027

Bản duyệt cục bộ trên nhánh showroom-2027. Mốc gốc cdb5303. Chưa xuất bản.

## Những thay đổi chính

| Trước | Bản duyệt |
|---|---|
| Các lớp tab và bảng kỹ thuật ngay trang chủ | Lưới ảnh vật liệu, lọc nhanh, trang riêng cho 13 loại |
| Phải chuyển qua lại để đối chiếu | Lưu mẫu, bảng 2–4 cột, làm nổi bật khác biệt nội dung. Các quy cách khác tiêu chuẩn được ghi riêng |
| Liên hệ từng mẫu | Danh sách nhiều mẫu có số lượng, độ dày, quy cách và ghi chú. Khách sao chép rồi dán vào Zalo và tự gửi |
| Màu vàng, nhiều kiểu chữ | Manrope cục bộ, nền trung tính cho ảnh, carbon cho thương hiệu, màu gỗ ở điểm nhấn |
| Kệ catalogue theo hãng | Giữ kệ, thêm tra cứu 5 tài liệu, đọc PDF tại trang, nhớ trang trên thiết bị |
| Xem phối cảnh | Giữ 4 phòng và điểm vật liệu, mở thẳng trang chi tiết từ điểm đánh dấu |
| Menu văn bản | Menu minh họa, Ctrl + K, tìm gần đúng và lịch sử. Có thể dừng banner, giảm chuyển động, bỏ âm thanh |

Xưởng mộc có thể chọn thông số trước. Người tìm ý tưởng chọn phòng để xem gợi ý từ materialUses. Các bộ lọc được lưu trong URL. Danh sách và ghi chú chỉ nằm trong trình duyệt. Trên máy dùng chung, nên bỏ các mẫu khỏi danh sách sau khi gửi và xóa lịch sử tìm kiếm.

## Kiểm thử

- Chrome qua Playwright. 36 trang ở 360, 390, 430, 768, 1024, 1366, 1440, 1920 px. 288 lần mở trang, không phát hiện tràn ngang toàn trang, lỗi console hay ảnh đã tải bị hỏng. Kiểm tra ảnh trước và sau trong compare.html. Không tương đương kiểm tra mọi cử chỉ trên máy thật.
- 1.274 tham chiếu nội bộ trên HTML tĩnh có đích. Astro check 49 tệp, 0 lỗi. Build 36 trang. Hai thư mục products và news chưa có bản ghi nên Astro báo trống.
- Đã thử menu, tìm gần đúng và không dấu, chuyển và dừng banner, bộ lọc điện thoại, tải lại, mở rộng 13 mẫu, lưu và mở lại, phóng ảnh, so sánh 4 mẫu, nhập và sao chép yêu cầu hai mẫu, kiểm tra số liên hệ. Tìm KES trả 2 catalogue. PDF Tuấn Anh có 54 trang, đã thử chuyển trang, phóng to, tải lại giữ trang 2. Mở phòng làm việc và chuyển qua 3 phòng còn lại.
- Lighthouse mobile tại trang chủ trên localhost, cùng bản build. Có gzip đạt hiệu năng 98, tiếp cận 100, SEO 100, LCP 2,3 giây, CLS 0, TBT 0 ms, 412 KiB. Không nén đạt 85, 100, 100, LCP 3,8 giây, CLS 0, TBT 0 ms, 548 KiB. Không nén chưa đạt mục tiêu. INP thực tế cần dữ liệu người dùng. Kiểm tra lại sau khi triển khai.
- Chưa kiểm thử máy iOS/Android thật, từng nút ở mọi trạng thái hoặc thao tác gửi ra bên ngoài. Catalogue An Cường do hãng vận hành. Không có giá, tồn kho, SKU, địa chỉ hoặc đánh giá mới. Độ dày chỉ là tham khảo theo dòng và dải phổ thông từ hướng dẫn hiện có. Cần đối chiếu hãng trước khi chốt đơn.

## Cập nhật dữ liệu

1. Dùng Node 24 và npm. Trong thư mục có package.json chạy `npm ci`, rồi `npm run dev`. Các tệp nội dung dùng UTF-8. Giữ tên tệp ổn định vì tên là mã liên kết.
2. Sửa content/site.json để đổi phone, zalo, address, about, heroImage, heroImageSmall và banners. Ảnh đặt trong public/images và ghi đường dẫn bắt đầu bằng /images/. Dùng ảnh được cấp quyền.
3. Sao chép content/categories/van-mdf.md để tạo loại vật liệu. Sửa title, group, image, imageAlt, composition, application, benefit. Xóa các thuộc tính riêng của mẫu cũ nếu không có tài liệu xác nhận. specs và variants gồm từng cặp label, value. guideThickness là danh sách chuỗi mm như ["0,8"], chỉ ghi kích thước có tài liệu. Khi thay ảnh chạy `node scripts/material-previews.mjs` để cập nhật ảnh nhỏ. Kiểm tra cả ảnh gốc trước khi lưu.
4. Thêm hãng trong content/brands với tên tệp không dấu, dùng image cho logo. Catalogue trong content/catalogues có brand trùng tên tệp hãng bỏ đuôi .md, category trỏ đến loại vật liệu, image là bìa. Dùng pdf trỏ đến /uploads/ hoặc flipbook HTTPS. Đặt download theo quyền tài liệu.
5. Tạo tệp .md trong content/products với phần đầu YAML giữa hai dòng --- như mẫu dưới. Thay nội dung trong ngoặc bằng dữ liệu thật rồi mới đặt visible thành true. Mỗi mã một tệp. Có thể thêm gallery và catalogues dạng danh sách, specs dạng cặp tên và giá trị. Xem src/content.config.ts.

```yaml
---
visible: false
title: "[Tên chính thức]"
code: "[Mã]"
brand: "ma-hang"
category: "van-mdf"
image: "/images/ten-anh.webp"
color: "[Màu]"
surface: "[Bề mặt]"
thickness: "[Độ dày kèm đơn vị]"
size: "[Khổ tấm]"
order: 10
---
```

6. Sửa content/projects cho ảnh phòng, materialUses và panorama.points. Kiểm tra section tương ứng thứ tự vị trí bắt đầu từ 1. order nhỏ đứng trước, visible false ẩn nội dung. Trước khi xóa cần kiểm tra liên kết từ bản ghi khác. Có thể tiếp tục quản lý qua Git, chưa cần máy chủ quản trị.

## Kiểm tra và phát hành

Chạy `npm run check`, `npm run build` và `npm run preview`. Khi build chính thức đặt SITE_ORIGIN theo địa chỉ trang và SITE_BASE theo đường dẫn gốc. GitHub Actions đã thiết lập hai biến này. Cloudflare Pages có thể phục vụ dist với cấu hình tương ứng.

Chỉ sau khi duyệt, kiểm tra git status, giữ riêng thay đổi cục bộ khác, đồng bộ main và hợp nhất showroom-2027. Đẩy main sẽ chạy .github/workflows/pages.yml. Kiểm tra Actions, trang chủ, PDF và 360° sau phát hành. Không dùng force push.

Để xem lại bản gốc ở thư mục khác dùng `git worktree add --detach ../Hung-MDF-goc cdb5303`. Nếu đã phát hành, tạo commit hoàn tác bằng git revert với mã commit đã đưa vào main (thêm -m 1 nếu là merge commit). Kiểm thử rồi đẩy main để xuất bản lại. ZIP là bản sao tệp, lịch sử Git ở kho gốc.

# CH Hùng MDF

Website tĩnh dùng Astro. Bốn tên nhà cung cấp tạm thời là **Cung cấp 1**, **Cung cấp 2**, **Cung cấp 3** và **Cung cấp 4**. Thư viện sản phẩm chờ nội dung chính thức. Bốn catalogue mẫu có ảnh bìa do chủ sở hữu cung cấp và đang chờ PDF. Ảnh nội thất trên trang chủ và trang ứng dụng là ảnh minh họa tạo riêng cho website.

[Danh sách thông tin cần cung cấp để hoàn thiện website](docs/thong-tin-can-cung-cap.md)

## Đưa website lên GitHub

1. Tạo repository thuộc tài khoản của anh/chị, đặt nhánh mặc định là **main**. GitHub Free cho phép bật Pages với repository công khai.
2. Giải nén gói mã nguồn. Đưa các tệp và thư mục bên trong vào **gốc** repository, gồm cả `.github/workflows/pages.yml` và `package-lock.json`. Có thể dùng GitHub Desktop. Nếu dùng giao diện web và thư mục `.github` bị bỏ qua, dùng **Add file → Create new file**, nhập tên đầy đủ `.github/workflows/pages.yml` và dán nội dung tệp có sẵn.
3. Vào **Settings → Pages → Build and deployment → Source**, chọn **GitHub Actions**.
4. Mở **Actions → Xuất bản GitHub Pages → Run workflow** trên nhánh `main` cho lần đầu. Khi chạy xong, URL thật xuất hiện ở **Settings → Pages** và trong kết quả workflow.
5. Các commit mới trên `main` sẽ tự kiểm tra, build và xuất bản. Workflow tự lấy tên miền và đường dẫn con từ GitHub. Với repository tên `ch-hung-mdf`, URL thường có dạng `https://TEN-TAI-KHOAN.github.io/ch-hung-mdf/`.

[Thiết lập nguồn xuất bản GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Cập nhật nội dung trong GitHub

| Việc cần làm | Vị trí |
| --- | --- |
| Tải ảnh, ảnh bìa, logo và PDF | `public/uploads/` → **Add file → Upload files** |
| Thêm một sản phẩm | Tạo tệp `content/products/ten-san-pham.md` |
| Thêm một catalogue | Tạo tệp `content/catalogues/ten-catalogue.md` |
| Đổi tên, thêm hoặc gỡ nhà cung cấp | Tệp trong `content/brands/`; tên tệp là mã tham chiếu |
| Thay đổi nhóm sản phẩm | Tệp trong `content/categories/`; tên tệp là mã tham chiếu |
| Sửa logo, banner, nội dung giới thiệu, màu và thông tin liên hệ | `content/site.json` |
| Thêm bài tin hoặc ứng dụng | Tệp trong `content/news/` hoặc `content/projects/` |
| Thêm phối cảnh 360° | Trong tệp ứng dụng, thêm `panorama.src` trỏ đến ảnh toàn cảnh tỉ lệ 2:1. Mỗi điểm trong `panorama.points` có `section` là số thứ tự trong `materialUses` và `position` là tọa độ phần trăm trên ảnh. |

Trong giao diện GitHub, chọn **Add file → Create new file**, nhập đường dẫn của tệp, dán mẫu tương ứng dưới đây rồi chọn **Commit changes**. Có thể sửa tệp đã có bằng nút hình bút chì. Đặt tên tệp bằng chữ thường, số và dấu gạch ngang. Đường dẫn nội dung ghi `/uploads/ten-tep.webp` dù vị trí tệp trong repository là `public/uploads/ten-tep.webp`. Khi đổi tên file Markdown, địa chỉ trang tương ứng cũng đổi.

### Mẫu thêm sản phẩm

Tạo tệp `content/products/mdf-18-mm.md`. Đây là mẫu điền thông tin, mới ở trạng thái ẩn.

```md
---
title: "Ván MDF 18 mm"
code: "MDF-18"
brand: sx1
category: van-mdf
summary: "Một dòng giới thiệu mẫu vật liệu."
image: "/uploads/mdf-18.webp"
imageAlt: "Ảnh chính của ván MDF 18 mm"
featured: true
material: "MDF"
thickness: "18 mm"
size: "1220 × 2440 mm"
gallery:
  - "/uploads/mdf-18-mat-van.webp"
specs:
  Quy cách: "Điền quy cách thực tế"
visible: false
---

Điền mô tả, cấu tạo hoặc ứng dụng thực tế.
```

Các trường bắt buộc là `title`, `code` và `brand`. Có thể xóa dòng hoặc khối tùy chọn chưa dùng. `brand` nhận mã trong tên tệp gồm `sx1`, `sx2`, `sx3`, `sx4` tương ứng với **Cung cấp 1–4**. Khi chốt nhà cung cấp, đổi trường `title` trong tệp tương ứng và giữ nguyên tên tệp để các liên kết vẫn hoạt động. Sau khi ảnh và dữ liệu đã đúng, đổi `visible` thành `true`. Đặt `featured: true` để chọn sản phẩm nổi bật trên trang chủ. Thêm trường `catalogues` dạng danh sách tên tệp catalogue không có đuôi `.md` để chỉ định tài liệu của sản phẩm. Có thể dùng cùng trường `visible: false` để tạm ẩn một mục, hoặc dùng `order` dạng số để đổi thứ tự hiển thị.

### Mẫu thêm catalogue

Tạo tệp `content/catalogues/bang-mau-sx1.md`. Tải PDF và ảnh bìa chính thức lên trước khi đổi sang `visible: true`.

```md
---
title: "Bảng màu Cung cấp 1"
brand: sx1
category: melamine
year: 2026
summary: "Điền mô tả về tài liệu."
image: "/uploads/bia-bang-mau-sx1.webp"
imageAlt: "Bìa bảng màu Cung cấp 1"
pdf: "/uploads/bang-mau-sx1.pdf"
download: true
visible: false
---

Điền ghi chú của catalogue nếu cần.
```

Các trường bắt buộc là `title` và `brand`. Có thể lưu riêng ảnh bìa khi chưa có PDF. Thêm trường `pdf` để bật trình đọc và liên kết mở tệp. Có thể thêm `seoTitle` và `seoDescription` vào các trang chi tiết. Có thể dùng URL HTTPS trực tiếp đến PDF đã được phép công khai. Trình đọc PDF.js tải khi người xem chọn **Đọc catalogue tại đây** trên trang chi tiết. Có thể đổi trang, phóng to, thu nhỏ, mở toàn màn hình và tìm theo lớp văn bản. PDF ảnh quét cần có lớp văn bản hoặc được OCR để tìm nội dung. Với PDF ngoài, nếu máy chủ chặn truy cập từ website, dùng liên kết **Mở PDF trong tab mới** để đọc. `download: false` ẩn nút tải trực tiếp trên trang. PDF công khai vẫn có thể được lưu từ trình duyệt.

## Thư viện vật liệu

Mỗi tệp trong `content/categories/` có thể khai báo `group`, mô tả `summary`, `composition`, `application`, `specs` (danh sách `label` và `value`), `variants` (dòng ván) và `benefit` (điểm tiện lợi khi gia công hoặc sử dụng). Đặt `showInMaterialGuide: false` để ẩn một vật liệu khỏi thư viện trang chủ. Thông số trên trang chủ là thông số tham khảo, dữ liệu đúng theo từng mã hàng được lưu trong tệp sản phẩm. [Tài liệu đối chiếu quy cách và phát thải](docs/doi-chieu-vat-lieu.md).

## Ảnh và banner

Trong `content/site.json`, `heroImage` là ảnh chính, `heroImageSmall` là ảnh nhỏ cho điện thoại. Nếu chỉ dùng một ảnh mới, đặt `heroImageSmall` thành chuỗi rỗng. Danh sách `banners` chứa các banner thêm theo thứ tự hiển thị. Ảnh trên thẻ danh mục là ảnh minh họa, có thể thay qua trường `image` của từng danh mục. [Nguồn ảnh minh họa](docs/hinh-anh.md)

## Phạm vi và lưu trữ

Khung này là website tra cứu thông tin và tài liệu. Nội dung được quản lý ngay trong GitHub bằng tệp Markdown/JSON và lịch sử commit. Build kiểm tra mã sản phẩm trùng và các liên kết đến nhà cung cấp, danh mục, catalogue chưa tồn tại trước khi xuất bản. GitHub Pages giới hạn việc lưu trữ website dùng để kinh doanh trực tuyến hoặc chủ yếu hỗ trợ giao dịch thương mại. Bản này dùng để giới thiệu và tra cứu, với liên hệ doanh nghiệp thông thường. GitHub Pages công khai các tài nguyên website; chỉ tải ảnh, tài liệu và thông tin được phép công khai. [Điều kiện sử dụng và giới hạn GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

GitHub khuyến nghị kho nguồn Pages dưới 1 GB. Website xuất bản tối đa 1 GB và có hạn mức băng thông mềm 100 GB mỗi tháng. Giao diện tải tệp trên GitHub nhận tối đa 25 MiB mỗi tệp. Với PDF lớn, giảm dung lượng hoặc dùng URL HTTPS trực tiếp của tài liệu đã được duyệt. [Giới hạn GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [Giới hạn tệp GitHub](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github)

Khi cần khôi phục, mở lịch sử commit của tệp để lấy lại phiên bản dùng được, hoặc revert commit trong repository rồi đợi GitHub Actions xuất bản bản khôi phục.

## Chạy tại máy

Dùng Node.js 24 và npm. GitHub Actions đã được cấu hình để tự chạy toàn bộ các bước khi xuất bản.

```sh
npm ci
npm run dev
npm run check
npm run build
npm run preview
```

`src/` chứa giao diện, `content/` chứa nội dung và `public/` chứa tệp công khai. `npm run build` tạo thư mục `dist/`. Ba bộ sưu tập sản phẩm, catalogue và tin tức có thể báo trống ở lần build đầu do đang chờ dữ liệu. Phông Noto Serif Display đính kèm giấy phép [SIL Open Font License](src/styles/assets/Noto-Serif-Display-OFL.txt).


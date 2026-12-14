# Hình ảnh minh họa

Ảnh nội thất, ảnh nhóm vật liệu và ảnh ứng dụng là minh họa tạo bằng ImageGen tích hợp. Ảnh sản phẩm và bìa catalogue chính thức do chủ sở hữu bổ sung.

- Ảnh phòng khách vân sồi lưu tại `public/images/ung-dung-soi-720.webp` và `public/images/ung-dung-soi-1200.webp`.
- Sáu ảnh nhóm vật liệu lưu tại `public/images/categories/` và được dùng trên các thẻ danh mục trang chủ.

## Prompt ảnh phòng khách vân sồi

> Use case: photorealistic-natural. Asset type: editorial feature for Vietnamese engineered wood materials catalogue website. Photorealistic contemporary Vietnamese living room, warm off-white and pale honey oak built-in cupboards, an oak slat partition and pale linen sofa. Soft late-afternoon sunlight from tall window, contemporary apartment beyond, framed calm composition, oak veneer texture seen clearly, restrained earthy greens and natural cream. Wide landscape 3:2 horizontal, high-end architecture editorial photography. No people, no captions, no logos, no watermark.

## Tham khảo ảnh vật liệu

Tham khảo cách trình bày ảnh bề mặt và cạnh ván theo từng nhóm MDF, HDF, ván dăm và plywood trong [bài viết An Cường](https://ancuong.com/kien-thuc/vat-lieu/gia-van-go-cong-nghiep.html). Website hiển thị bộ ảnh minh họa tạo riêng. Khi cập nhật một sản phẩm, nên chuẩn bị ảnh chính cho bề mặt và thêm ảnh cạnh ván hoặc ảnh góc nghiêng trong trường `gallery` nếu có.

## Ảnh banner phòng khách ánh nắng

Ảnh do ImageGen tích hợp tạo. Tệp sử dụng tại `public/images/phong-khach-anh-nang-768.webp` và `public/images/phong-khach-anh-nang-1440.webp`.

> Use case: photorealistic-natural. Asset type: wide website hero photography for CH Hùng MDF, sophisticated Vietnamese interiors editorial. A quiet contemporary Vietnamese living room, warm oiled walnut timber wall panels and pale oak joinery, natural travertine and cream linen seating concentrated in the right half, one oversized window on the far right, late afternoon light traces hard-edged warm patches across light stone flooring. A single sculptural branch in a ceramic vase. Leftmost 40 percent is simple deep shaded dark olive walnut wall, detail subtle, intentionally unoccupied for white web typography overlay. Architectural editorial photography, straight verticals, tactile material detail, candid natural daylight, warm amber and deep olive notes. Landscape framing, no text, no logos, no watermarks, no people. This is the photo only.

Tiêu đề dùng Cormorant Garamond. [Giấy phép SIL Open Font License](../src/styles/assets/Cormorant-Garamond-OFL.txt).

## Ảnh minh họa Acrylic, Veneer và chỉ PVC

Ảnh do ImageGen tích hợp tạo. Tệp sử dụng tại `public/images/categories/acrylic.webp`, `public/images/categories/veneer.webp` và `public/images/categories/chi-pvc.webp`.

> Use case: product-mockup. Asset type editorial triptych of three engineered interior material sample photographs, for cropping into three equal panels. A landscape 3:2 contact sheet, exactly three equal width vertical tiles side by side, edge-to-edge, no gutters, no titles or graphic overlay. LEFT tile: a creamy warm ivory high gloss acrylic-faced wood panel coupon, distinct clean broad reflection and thin smooth polished top layer, detail of dark fiberboard edge. MIDDLE tile: a thin flexible sheet of natural white-oak veneer with straight delicate wood grain curling slightly over a pale plywood sample, clear very thin natural wood layer. RIGHT tile: a neat rounded coil of light terracotta / toffee oak PVC edgebanding strip resting beside an exposed pale particleboard edge with matching trim affixed on one side, obvious flat thin tape construction. Warm diffuse natural studio light, premium photographic grain detail, similar subdued cream colored backgrounds across the three individual tile photographs, no persons, text, logo, borders, watermarks, diagram or label.

Bốn ảnh trong `public/uploads/catalogue-cung-cap-1.png` đến `public/uploads/catalogue-cung-cap-4.png` là bìa tạm do chủ sở hữu gửi, theo thứ tự đính kèm.

## Ảnh minh họa ván cao su ghép

Ảnh do ImageGen tích hợp tạo, lưu tại `public/images/categories/cao-su-ghep.webp`.

> Use case: product-mockup. One photorealistic material sample for the CH Hùng MDF interior material guide. Close architectural studio photograph of two thick unfinished rubberwood finger-jointed solid timber boards, warm light honey/cream, stacked at a low diagonal angle. Clearly show real solid rectangular strips edge-glued across the top and subtle interlocking small finger-joint seams where short strips meet end-to-end; the front cut edge is continous solid timber with alternating individual strip grain, no layered plywood lines, no particleboard or MDF. Clean matte sanded surface with small natural color variations across strips. Warm diffused daylight, pale beige ground, sparse refined aesthetic, detail in the foreground. Landscape 4:3 framing with the material filling most of the image. No text, logo, watermark, diagram or hands.

## Ảnh mẫu trong thư viện

- `public/images/categories/mau-van-mdf.png`, `mau-van-hdf.png`, `mau-van-cao-su-ghep.png` và `mau-van-chong-am.png` là ảnh do chủ website cung cấp. Ảnh lõi xanh ở bộ ảnh này được dùng cho LMR.
- `public/images/categories/plywood-canh-lop.webp` dùng ảnh mép ván [Plywood của NHF](https://nhfplywood.com/products/cot-go-plywood).

Các ảnh trong thư viện được ghi là ảnh minh họa. Tên hãng và nguồn ảnh lưu trong tài liệu này.

- `public/images/categories/melamine-mep-van.webp` dùng [ảnh tấm MDF phủ Melamine một mặt](https://kronospan.com/en_UK/products/view/kronodesign/mf-boards/mf-mdf-single-side/melamine-faced-mdf-single-sided-738/).
- `public/images/categories/chi-pvc-mep-van.webp` dùng [ảnh ván đã hoàn thiện mép bằng chỉ PVC](https://ancuong.com/chi-dan-canh-pvc/303000926.html).

## Ảnh minh họa bề mặt phủ Poly

Hai ảnh do ImageGen tạo, minh họa bề mặt ván sau khi phủ.

- `public/images/categories/poly-trong.webp`

> Photorealistic product photograph for a Vietnamese industrial wood surface library. Square studio macro of one flat wood board sample on a warm pale ivory background, viewed from an oblique angle with a clean foreground cut edge in sharp focus, editorial diffused daylight, neutral color, restrained reflection, no text, no logo, no watermarks, no tools or liquids. Show an extremely thin cured coating on the top surface only, not a thick sheet or glass. Clear transparent satin gloss poly finish on fine straight light oak veneer on a wood board, with authentic subtle grain clearly visible through the clear finish, warm natural wood tone. Broad warm surface, one soft highlight grazing at the far top corner. Clearly show grain and the corner in the central crop.

- `public/images/categories/poly-trang.webp`

> Photorealistic product photograph for a Vietnamese industrial wood surface library. Square studio macro of one flat wood board sample on a warm pale ivory background, viewed from an oblique angle with a clean foreground cut edge in sharp focus, editorial diffused daylight, neutral color, restrained reflection, no text, no logo, no watermarks, no tools or liquids. Show an extremely thin cured coating on the top surface only, not a thick sheet or glass. Opaque clean soft-white poly coating, satiny smooth and uniform across a flat MDF sample with thin tan MDF cut edge showing dense fine fibres, discreet soft window reflection. Use a muted warm grey studio background for contrast with the white board face, prominent single sample corner in the center.

## Hiệu chỉnh ảnh Acrylic, Laminate, HDF và HMR

Ảnh do chủ website gửi, được ImageGen hiệu chỉnh. Các bản tối ưu cho trình duyệt nằm trong `public/images/categories/`.

- `mau-acrylic-ro-net.webp`

> Edit this supplied single product photograph conservatively. Restore clarity at higher resolution, sharpen existing edges and real fine material detail moderately, reduce compression noise without invented texture, keep original geometry, crop, perspective, background, colors and shadows. Remove any overlaid text, logos or watermarks by restoring only the background underneath, do not add any text. Output a clean realistic photograph true to the supplied reference, preserving the original aspect ratio as closely as possible. Keep the original glossy acrylic boards standing in the same color order and positions, preserve the reflection shape, muted peach, warm whites, black, wine red, slate blue and teal. Keep the broad faces smooth, not textured. Keep all sample colors visible.

- `mau-laminate-ro-net.webp`

> Edit this supplied single product photograph conservatively. Restore clarity at higher resolution, sharpen existing edges and real fine material detail moderately, reduce compression noise without invented texture, keep original geometry, crop, perspective, background, colors and shadows. Remove any overlaid text, logos or watermarks by restoring only the background underneath, do not add any text. Output a clean realistic photograph true to the supplied reference, preserving the original aspect ratio as closely as possible. Preserve the five overlapping woodgrain laminate boards, different existing woodgrain hues and patterns, exact stack and thin decorative film, tan cut core edge sharp and visible. No new props or veneer strata.

- `mau-hdf-ro-net.webp`

> Edit this supplied single product photograph conservatively. Restore clarity at higher resolution, sharpen existing edges and real fine material detail moderately, reduce compression noise without invented texture, keep original geometry, crop, perspective, background, colors and shadows. Remove any overlaid text, logos or watermarks by restoring only the background underneath, do not add any text. Output a clean realistic photograph true to the supplied reference, preserving the original aspect ratio as closely as possible. Specifically erase the black 'HDF' text in lower-left off-white background without changing the surrounding white or gray background, nearby diagonal board edge or contact shadow. Keep the same tan raw fiber boards, count, positions and thickness. Do not erase actual wood grain or tone.

- `mau-hmr-ro-net.webp`

> Edit this supplied single product photograph conservatively. Restore clarity at higher resolution, sharpen existing edges and real fine material detail moderately, reduce compression noise without invented texture, keep original geometry, crop, perspective, background, colors and shadows. Remove any overlaid text, logos or watermarks by restoring only the background underneath, do not add any text. Output a clean realistic photograph true to the supplied reference, preserving the original aspect ratio as closely as possible. Preserve the raw muted sage-green boards, number of sheets, stepped placement, visible fine fibers and color variation, and clean thin-cut edges. Restore clarity by reducing sensor/compression noise while preserving original fibers and pale aqua gray background; keep original edges, no bright green saturation, no new coating.

## Hiệu chỉnh ảnh MDF, LMR và cao su ghép

Dùng ảnh gốc do chủ website gửi. Ba ảnh được hiệu chỉnh bằng ImageGen và xuất WebP cho trang thư viện.

- `public/images/categories/mau-mdf-ro-net.webp`

> Conservatively restore this exact user-provided studio or workshop product photograph at higher resolution. Keep original framing, aspect, composition, perspective and number and position of boards. Sharpen existing grain or tiny fibers and the actual cut edges, reduce compression haze softly, maintain original hues, lighting, atmosphere, unbranded and no text. No invented plies, no added samples or fixtures, no redesign, keep original surroundings. Show the same five distinct raw brown fiberboard panels of varying thickness on the light background, with all corner angles aligned as in the reference and bottom face fully visible. Keep the fine matte homogenous MDF center and edges.

- `public/images/categories/mau-lmr-ro-net.webp`

> Conservatively restore this exact user-provided studio or workshop product photograph at higher resolution. Keep original framing, aspect, composition, perspective and number and position of boards. Sharpen existing grain or tiny fibers and the actual cut edges, reduce compression haze softly, maintain original hues, lighting, atmosphere, unbranded and no text. No invented plies, no added samples or fixtures, no redesign, keep original surroundings. Keep the same three uncoated teal-green MDF boards with the same geometry and green overall tone. Cleanly recover the original fine compressed fiber texture and edge detail. Retain the tiny original blue object in the top-right scene if present, no color grading.

- `public/images/categories/mau-cao-su-ghep-ro-net.webp`

> Conservatively restore this exact user-provided studio or workshop product photograph at higher resolution. Keep original framing, aspect, composition, perspective and number and position of boards. Sharpen existing grain or tiny fibers and the actual cut edges, reduce compression haze softly, maintain original hues, lighting, atmosphere, unbranded and no text. No invented plies, no added samples or fixtures, no redesign, keep original surroundings. Retain the pale natural finger-jointed rubberwood panels in a workshop, long rectangular strips with discrete staggered pale wood joints, visible full stack and neutral workshop beside it. Gently improve distinct lines between existing wood strips and the end grain without making the timber orange, preserve the subtle blond palette.

Bốn ảnh bìa catalogue dùng tệp PNG gốc. Trình duyệt tăng nét nhẹ ở khâu hiển thị để giữ nguyên dữ liệu chữ, logo và mã QR trong tệp nguồn.

## Phối cảnh ứng dụng và banner phong cách

Sáu phối cảnh được tạo bằng công cụ ImageGen tích hợp. Ảnh ứng dụng dùng một tệp chính và một bản nhỏ cho thẻ nội dung. Banner có hai cỡ cho màn hình nhỏ và lớn.

- `public/images/ung-dung/bep-can-ho.webp` và `bep-can-ho-nho.webp`

> Photoreal architectural interiors editorial photograph for an actual-feeling contemporary Vietnamese apartment, landscape 4:3. Human-scale ordinary urban residence with plausible furniture joints, natural material detail and soft daylight. Eye-level camera, subtle warm-neutral grading, realistic rather than luxury showroom. No writing, logos, people, graphic overlays, or watermarks. Keep key furniture centered and fully within the central 80 percent. A compact L-shaped apartment kitchen viewed diagonally from the doorway. Main sink on a pale quartz worktop, warm oak wood-grain matte lower cabinet doors and flat creamy off-white upper cabinet doors, clearly show both contrasting sets of cabinet doors, subtle brushed metal hardware, small cream tiled splashback, a muted clay bowl and sun from side window. Functional believable lower doors and a small usable walkway. No island.

- `public/images/ung-dung/tu-ao-phong-ngu.webp` và `tu-ao-phong-ngu-nho.webp`

> Photoreal architectural interiors editorial photograph for an actual-feeling contemporary Vietnamese apartment, landscape 4:3. Human-scale ordinary urban residence with plausible furniture joints, natural material detail and soft daylight. Eye-level camera, subtle warm-neutral grading, realistic rather than luxury showroom. No writing, logos, people, graphic overlays, or watermarks. Keep key furniture centered and fully within the central 80 percent. Compact airy bedroom in a Vietnamese family apartment. Show a full-height three-door handleless warm greige matte built-in wardrobe with subtle door joints, its open light-oak shelf niche and adjacent bed with a low timber headboard and pale linens. Side daylight soft shadows, a curtain, tidy everyday textiles. Wardrobe prominent at center and headboard visible, room feel.

- `public/images/ung-dung/goc-lam-viec.webp` và `goc-lam-viec-nho.webp`

> Photoreal architectural interiors editorial photograph for an actual-feeling contemporary Vietnamese apartment, landscape 4:3. Human-scale ordinary urban residence with plausible furniture joints, natural material detail and soft daylight. Eye-level camera, subtle warm-neutral grading, realistic rather than luxury showroom. No writing, logos, people, graphic overlays, or watermarks. Keep key furniture centered and fully within the central 80 percent. Small work-from-home nook next to apartment window, featuring a light natural oak-grain desk surface with a clean square front edge, a slim pale warm gray under-desk drawer unit and two simple matching open oak-grain shelves above. Books, one ceramic cup and small closed notebook, neutral limewash wall, linen curtain, muted olive chair, inviting natural afternoon light. Desk edge and drawer fronts clearly visible.

- `public/images/phong-cach/bep-scandinavian-1440.webp` và `bep-scandinavian-768.webp`

> Wide 16:9 editorial architectural photography for the full-width hero of an elegant Vietnamese wood-material website. Image only, no letters, watermark, or people. Camera at normal standing height, sharp credible joinery, lived-in real residential scale. Composition mandatory: leftmost 38% relatively quiet and darker tonal architecture with subdued details, reserved for overlaid ivory site text. Place the main interior design, furnishings, material texture, and window light predominantly in the right half; keep key objects within the center 80% for mobile crop. Bright Scandinavian family kitchen in a compact city apartment, pale ash cabinetry with visible subdued woodgrain, cloud white satin upper cabinets, light cool-gray quartz, small dining table and a muted blue chair on right. Soft overcast daylight, cool pearl whites and pale neutral wood, clean simple rectangular profiles. Left side is shadowed quiet wall, no warm amber cast. Sculpt a distinctly light palette.

- `public/images/phong-cach/phong-ngu-hien-dai-1440.webp` và `phong-ngu-hien-dai-768.webp`

> Wide 16:9 editorial architectural photography for the full-width hero of an elegant Vietnamese wood-material website. Image only, no letters, watermark, or people. Camera at normal standing height, sharp credible joinery, lived-in real residential scale. Composition mandatory: leftmost 38% relatively quiet and darker tonal architecture with subdued details, reserved for overlaid ivory site text. Place the main interior design, furnishings, material texture, and window light predominantly in the right half; keep key objects within the center 80% for mobile crop. Modern urban bedroom at blue hour. Right side features a warm charcoal-gray matte full-height wardrobe, dark walnut panel headboard, low bed with rust and cream linens and muted amber reading lights. Left side stays calm dark slate with minimal detailing. Dramatic architectural realism, smoky palette and restrained warm lamp light with subtle blue dusk window. Beautiful visual contrast to daylight beige interiors.

- `public/images/phong-cach/noi-that-nhiet-doi-1440.webp` và `noi-that-nhiet-doi-768.webp`

> Wide 16:9 editorial architectural photography for the full-width hero of an elegant Vietnamese wood-material website. Image only, no letters, watermark, or people. Camera at normal standing height, sharp credible joinery, lived-in real residential scale. Composition mandatory: leftmost 38% relatively quiet and darker tonal architecture with subdued details, reserved for overlaid ivory site text. Place the main interior design, furnishings, material texture, and window light predominantly in the right half; keep key objects within the center 80% for mobile crop. Contemporary Vietnamese tropical home, calm living corner beside a lush courtyard on the right. Honey-toned timber slat screen, muted olive-green cabinetry, woven cane single chair and deep green foliage, warm earthy ceramic flooring, late-morning daylight with lively leaf shadows. Left-side muted dark olive plaster in shade, right-most wall opens to garden with airy green daylight. Clearly tropical color and texture rather than beige minimalism.

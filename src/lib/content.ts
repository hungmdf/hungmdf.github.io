import { getCollection, type CollectionEntry, type CollectionKey } from 'astro:content';

export async function published<T extends CollectionKey>(collection: T): Promise<CollectionEntry<T>[]> {
  const entries = await getCollection(collection);
  return entries.filter((entry) => entry.data.visible).sort((a, b) =>
    a.data.order - b.data.order || a.data.title.localeCompare(b.data.title, 'vi')
  );
}

export async function supplierBooks() {
  const books = new Map<string, CollectionEntry<'catalogues'>[]>();
  for (const book of await published('catalogues')) {
    const group = books.get(book.data.brand) ?? [];
    group.push(book);
    books.set(book.data.brand, group);
  }
  return books;
}

export const sections = {
  'san-pham': { collection: 'products', title: 'Sản phẩm', description: 'Tra cứu vật liệu theo tên, mã, thương hiệu và nhóm sản phẩm.', empty: 'Thư viện sản phẩm đang được cập nhật.' },
  'thuong-hieu': { collection: 'brands', title: 'Nhà cung cấp', description: 'Khám phá sản phẩm và tài liệu theo từng nhà cung cấp.', empty: 'Danh sách nhà cung cấp đang được cập nhật.' },
  catalogue: { collection: 'catalogues', title: 'Catalogue Online', description: 'Tìm và đọc tài liệu vật liệu từ từng nhà cung cấp.', empty: 'Thư viện catalogue đang được cập nhật.' },
  'cong-trinh': { collection: 'projects', title: 'Ứng dụng nội thất', description: 'Xem phối cảnh minh họa theo từng phòng và chọn vật liệu cho các hạng mục trong nhà.', empty: 'Hình ảnh ứng dụng đang được cập nhật.' },
  'tin-tuc': { collection: 'news', title: 'Tin tức', description: 'Thông tin mới từ CH Hùng MDF.', empty: 'Tin tức đang được cập nhật.' },
} as const;

export const contactPhone = (value: string) => value.replace(/[^+0-9]/g, '');


export async function validateRelations() {
  const [brands, categories, products, catalogues, projects] = await Promise.all([
    getCollection('brands'), getCollection('categories'), getCollection('products'), getCollection('catalogues'), getCollection('projects'),
  ]);
  const brandIds = new Set(brands.map(({ id }) => id));
  const categoryIds = new Set(categories.map(({ id }) => id));
  const documentIds = new Set(catalogues.map(({ id }) => id));
  const errors: string[] = [];
  const codes = new Map<string, string>();

  for (const entry of [...products, ...catalogues]) {
    if (!entry.data.visible) continue;
    if (!brandIds.has(entry.data.brand)) errors.push(entry.id + ': nhà cung cấp không tồn tại (' + entry.data.brand + ')');
    if (entry.data.category && !categoryIds.has(entry.data.category)) {
      errors.push(entry.id + ': danh mục không tồn tại (' + entry.data.category + ')');
    }
  }
  for (const { id, data } of products) {
    if (!data.visible) continue;
    const code = data.code.toUpperCase();
    const existing = codes.get(code);
    if (existing) errors.push(id + ': mã ' + data.code + ' đã được dùng trong ' + existing);
    else codes.set(code, id);
    for (const catalogue of data.catalogues) {
      if (!documentIds.has(catalogue)) errors.push(id + ': catalogue không tồn tại (' + catalogue + ')');
    }
  }
  for (const { id, data } of projects) {
    if (!data.visible) continue;
    for (const category of new Set(data.materialUses.flatMap((use) => use.categories))) {
      if (!categoryIds.has(category)) errors.push(id + ': vật liệu không tồn tại (' + category + ')');
    }
  }
  if (errors.length) throw new Error('Dữ liệu chưa thể xuất bản:\n' + errors.join('\n'));
}

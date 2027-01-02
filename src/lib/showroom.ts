import { existsSync } from 'node:fs';
import { published } from './content';
import { asset, path } from './paths';

export const groups = {
  'loi-van': 'Cốt ván & ván ghép',
  'be-mat': 'Bề mặt phủ',
  'chi-dan-canh': 'Chỉ dán cạnh',
  'van-phu-san': 'Ván phủ sẵn',
  khac: 'Khác',
};
export async function library() {
  const [categories, rooms, brands, books, products, news] = await Promise.all([
    published('categories'),
    published('projects'),
    published('brands'),
    published('catalogues'),
    published('products'),
    published('news'),
  ]);
  const brand = (key: string) => brands.find((b) => b.id === key)?.data.title || '';
  const materials = categories
    .filter((c) => c.data.showInMaterialGuide)
    .map(({ id, data }) => {
      const uses = rooms.flatMap((r) =>
        r.data.materialUses
          .filter((u) => u.categories.includes(id))
          .map((u) => ({
            room: r.data.room || r.data.title,
            area: u.area,
            reason: u.description,
            url: path('cong-trinh/' + r.id + '/'),
          })),
      );
      const group = groups[data.group || 'khac'];
      const specs = [...data.specs, ...data.variants];
      const thickness = data.guideThickness;
      const sizes = thickness.map((t) => t + ' mm');
      return {
        id,
        title: data.title,
        preview: asset(data.image || ""),
        scene: id==="veneer" ? data.detailImage : undefined,
        image: asset(
          existsSync('public/images/samples/' + id + '.webp')
            ? '/images/samples/' + id + '.webp'
            : data.image || '',
        ),
        url: path('vat-lieu/' + id + '/'),
        group,
        uses,
        thickness,
        hasEmissionGrades: data.kesFormaldehyde,
        core: data.group === 'loi-van',
        summary: data.summary || '',
        composition: data.composition,
        application: data.application,
        benefit: data.benefit,
        specs,
        terms: [
          group,
          ...(data.kesFormaldehyde ? ['Formaldehyde E0 E1 E2'] : []),
          ...sizes,
          data.summary,
          data.composition,
          data.application,
          data.benefit,
          ...specs.flatMap((s) => [s.label, s.value]),
          ...uses.flatMap((u) => [u.room, u.area]),
        ].join(' '),
      };
    });
  const stock = products.map(({ id, data: d }) => ({
    id: 'sku-' + id,
    title: d.title + ' · ' + d.code,
    url: path('san-pham/' + id + '/'),
    image: asset(d.image || ''),
    group: brand(d.brand),
    summary: d.summary || '',
    terms: [d.color, d.surface, d.thickness, d.size, d.collection, d.category, d.material].join(' '),
    specs: [
      { label: 'Độ dày', value: d.thickness },
      { label: 'Kích thước', value: d.size },
      { label: 'Bề mặt', value: d.surface },
      ...Object.entries(d.specs).map(([label, value]) => ({ label, value })),
    ].filter((s) => s.value),
  }));
  const documents = books.map(({ id, data: d }) => ({
    title: brand(d.brand) + ' · ' + d.title,
    summary: 'Catalogue ' + (d.edition || d.year || ''),
    url: path('catalogue/' + id + '/'),
    image: asset(d.image || ''),
  }));
  const pages = [...rooms, ...brands, ...news].map(({ id, data: d, collection }) => ({
    title: d.title,
    summary: ('room' in d && d.room) || d.summary || 'Nhà cung cấp',
    image: asset(d.image || ''),
    url: path(
      { projects: 'cong-trinh', brands: 'thuong-hieu', news: 'tin-tuc' }[collection] + '/' + id + '/',
    ),
  }));
  return { materials, stock, documents, pages };
}

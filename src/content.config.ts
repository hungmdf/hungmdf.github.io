import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const source = z.string().refine((value) => {
  if (/^\/(?!\/)[^\\?#]+$/.test(value)) return !value.split('/').some((part) => part === '.' || part === '..');
  try { return new URL(value).protocol === 'https:'; } catch { return false; }
}, 'Dùng đường dẫn nội bộ hoặc URL HTTPS.');
const common = z.object({
  title: z.string().trim().min(1),
  summary: z.string().trim().optional(),
  image: source.optional(),
  imageAlt: z.string().trim().optional(),
  order: z.number().int().default(100),
  visible: z.boolean().default(true),
  seoTitle: z.string().trim().optional(),
  seoDescription: z.string().trim().optional(),
});
const relations = z.object({
  brand: slug,
  category: slug.optional(),
  collection: z.string().trim().optional(),
});
const materialRow = z.object({ label: z.string().trim().min(1), value: z.string().trim().min(1) });
const loader = (folder: string) => glob({ base: './content/' + folder, pattern: '*.md' });

export const collections = {
  brands: defineCollection({ loader: loader('brands'), schema: common.extend({ website: source.optional() }) }),
  categories: defineCollection({
    loader: loader('categories'),
    schema: common.extend({
      group: z.enum(['loi-van', 'be-mat', 'van-phu-san', 'chi-dan-canh']).optional(),
      showInMaterialGuide: z.boolean().default(true),
      guideThickness: z.array(z.string()).default([]),
      composition: z.string().trim().optional(),
      specs: z.array(materialRow).default([]),
      application: z.string().trim().optional(),
      variants: z.array(materialRow).default([]),
      benefit: z.string().trim().optional(),
      kesFormaldehyde: z.boolean().default(false),
      imageCaption: z.string().trim().min(1).optional(),
      gallery: z.array(z.object({ src: source, alt: z.string().trim().min(1) })).default([]),
      detailImage: z.object({ src: source, alt: z.string().trim().min(1) }).optional(),
    }),
  }),
  products: defineCollection({
    loader: loader('products'),
    schema: common.extend({
      ...relations.shape,
      code: z.string().trim().min(1),
      featured: z.boolean().default(false),
      catalogues: z.array(slug).default([]),
      color: z.string().optional(),
      surface: z.string().optional(),
      material: z.string().optional(),
      thickness: z.string().optional(),
      size: z.string().optional(),
      specs: z.record(z.string(), z.string()).default({}),
      gallery: z.array(source).default([]),
    }),
  }),
  catalogues: defineCollection({
    loader: loader('catalogues'),
    schema: common.extend({
      ...relations.shape,
      year: z.number().int().min(1900).max(2100).optional(),
      edition: z.string().trim().optional(),
      pdf: source.optional(),
      flipbook: source.optional(),
      download: z.boolean().default(true),
    }),
  }),
  projects: defineCollection({
    loader: loader('projects'),
    schema: common.extend({
      room: z.string().trim().min(1).optional(),
      cardImage: source.optional(),
      panorama: z.object({
        src: source,
        heading: z.number().min(0).max(100).default(50),
        points: z.array(z.object({
          section: z.number().int().positive(),
          position: z.tuple([z.number().min(0).max(100), z.number().min(0).max(100)]),
        })).default([]),
      }).optional(),
      materialUses: z.array(z.object({
        area: z.string().trim().min(1),
        surfaceCode: z.string().trim().optional(),
        description: z.string().trim().min(1),
        categories: z.array(slug).default([]),
        point: z.tuple([z.number().min(5).max(95), z.number().min(5).max(95)]).optional(),
      })).default([]),
    }),
  }),
  news: defineCollection({ loader: loader('news'), schema: common }),
};

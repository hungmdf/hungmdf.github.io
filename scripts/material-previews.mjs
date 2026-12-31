import sharp from 'sharp';
import { mkdir, readdir, readFile } from 'node:fs/promises';
const target = 'public/images/samples';
await mkdir(target, { recursive: true });
for (const file of await readdir('content/categories')) {
  if (!file.endsWith('.md')) continue;
  const source = await readFile('content/categories/' + file, 'utf8');
  const image = source.match(/^image:\s*["']?(\/images\/[^"'\r\n]+)["']?$/m)?.[1];
  if (!image || /^showInMaterialGuide: false/m.test(source)) continue;
  await sharp('public' + image)
    .resize(640, 456, { fit: 'cover' })
    .webp({ quality: 82 })
    .toFile(target + '/' + file.slice(0, -3) + '.webp');
}

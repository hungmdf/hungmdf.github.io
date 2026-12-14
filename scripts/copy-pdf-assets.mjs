import { cp, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const source = new URL('../node_modules/pdfjs-dist/', import.meta.url);
const target = new URL('../public/pdf-assets/', import.meta.url);

await mkdir(target, { recursive: true });
await Promise.all(['cmaps', 'standard_fonts', 'wasm', 'iccs', 'LICENSE'].map((name) =>
  cp(fileURLToPath(new URL(name, source)), fileURLToPath(new URL(name, target)), { recursive: true })
));

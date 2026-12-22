// Background removal in its own process (its bundled image library must not share a process with sharp).
// Usage: node scripts/cutout.mjs <input.jpg> <output.png>
import { removeBackground } from '@imgly/background-removal-node';
import { readFile, writeFile } from 'node:fs/promises';

const [, , input, output] = process.argv;
const blob = new Blob([await readFile(input)], { type: 'image/jpeg' });
const res = await removeBackground(blob, { model: 'medium', output: { format: 'image/png', quality: 1 } });
await writeFile(output, Buffer.from(await res.arrayBuffer()));

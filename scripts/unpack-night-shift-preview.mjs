import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';

const output = new URL('../public/play/night-shift-preview/', import.meta.url);
const html = gunzipSync(await readFile(new URL('../assets/game-previews/night-shift.html.gz', import.meta.url)));
const expected = '86c8ac4573f96c9ab3f8adb049cd31fe2a536ccef02e203a2dbaf878d1986ddd';
if (createHash('sha256').update(html).digest('hex') !== expected) throw new Error('Night Shift preview artifact checksum did not match');
await mkdir(fileURLToPath(output), { recursive: true });
await writeFile(new URL('index.html', output), html);

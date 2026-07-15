import { access, readFile } from 'node:fs/promises';

const required = ['index.html', 'src/app.js', 'src/styles.css', 'icon.svg', 'vercel.json'];
await Promise.all(required.map((file) => access(file)));
const html = await readFile('index.html', 'utf8');
if (!html.includes('<title>Signal Sieve')) throw new Error('Missing page title');
if (!html.includes('name="description"')) throw new Error('Missing description metadata');
console.log(`Checked ${required.length} source files and metadata.`);

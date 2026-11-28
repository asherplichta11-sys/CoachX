import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';

const publicFolder = new URL('../public/', import.meta.url);
await mkdir(publicFolder, { recursive: true });
await Promise.all([
  ...['demo.js', 'demo.css', 'demo-tools.css', 'scouting-demo.css', 'scouting-demo.js', 'style.css', 'coachx-wordmark.jpg']
    .map((file) => cp(new URL('../dist/' + file, import.meta.url), new URL(file, publicFolder))),
  ...['demo.html', 'scouting-demo.html'].map(async (file) => {
    const html = await readFile(new URL('../dist/' + file, import.meta.url), 'utf8');
    const marketingRoutes = { 'index.html': '/', 'work.html': '/work', 'packages.html': '/packages' };
    await writeFile(new URL(file, publicFolder), html.replace(
      /href="(index\.html|work\.html|packages\.html)(#[^"]*)?"/g,
      (_, route, hash = '') => 'href="' + marketingRoutes[route] + hash + '"'
    ));
  })
]);

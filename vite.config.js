import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join, relative, resolve, sep } from 'node:path';
import { defineConfig } from 'vite';

function offlineBuild() {
  return {
    name: 'offline-build',
    apply: 'build',
    async writeBundle({ dir }) {
      const output = resolve(dir);
      const worker = await readFile(new URL('./pwa/sw.js', import.meta.url), 'utf8');
      const entries = await readdir(output, { recursive: true, withFileTypes: true });
      const files = entries.filter(entry => entry.isFile())
        .map(entry => relative(output, join(entry.parentPath, entry.name)).split(sep).join('/'))
        .filter(path => path !== 'sw.js')
        .sort();

      const fingerprint = createHash('sha256').update(worker);
      for (const file of files) {
        fingerprint.update(file).update('\0').update(await readFile(join(output, file)));
      }
      const version = fingerprint.digest('hex').slice(0, 16);
      await writeFile(join(output, 'sw.js'),
        'const VERSION = ' + JSON.stringify(version) + ';\n' +
        'const FILES = ' + JSON.stringify(files, null, 2) + ';\n\n' + worker);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [offlineBuild()],
});

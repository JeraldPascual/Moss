import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { z } from 'zod';
import packageInfo from '../package.json';
const schema = z.object({ name: z.string(), version: z.string(), license: z.union([z.string(), z.object({ type: z.string() })]).optional(), homepage: z.string().optional(), dependencies: z.record(z.string(), z.string()).default({}), optionalDependencies: z.record(z.string(), z.string()).default({}) });
function locate(name: string, parent: string): string | null {
  let cursor = parent;
  while (true) {
    const file = join(cursor, 'node_modules', name, 'package.json');
    if (existsSync(file)) return realpathSync(file);
    const next = dirname(cursor); if (next === cursor) return null; cursor = next;
  }
}
const seen = new Set<string>();
const notices: { name: string; version: string; license: string; homepage: string | null; notices: { file: string; text: string }[] }[] = [];
function visit(name: string, parent: string, optional = false) {
  const file = locate(name, parent);
  if (!file) { if (optional) return; throw new Error(`Installed dependency missing: ${name}`); }
  if (seen.has(file)) return; seen.add(file);
  const pkg = schema.parse(JSON.parse(readFileSync(file, 'utf8')));
  const directory = dirname(file);
  const files = readdirSync(directory, { withFileTypes: true }).filter(entry => entry.isFile() && /^(licen[sc]e|copying|notice)([._-]|$)/i.test(entry.name));
  notices.push({ name: pkg.name, version: pkg.version, license: typeof pkg.license === 'string' ? pkg.license : pkg.license?.type ?? 'See package notice', homepage: pkg.homepage ?? null, notices: files.map(entry => ({ file: entry.name, text: readFileSync(join(directory, entry.name), 'utf8') })) });
  for (const dependency of Object.keys(pkg.dependencies)) visit(dependency, directory, dependency in pkg.optionalDependencies);
  for (const dependency of Object.keys(pkg.optionalDependencies)) visit(dependency, directory, true);
}
for (const name of Object.keys(packageInfo.dependencies)) visit(name, process.cwd());
notices.sort((a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version));
await Bun.write('src/legal/notices.json', JSON.stringify(notices, null, 2) + '\n');
console.info(`Generated notices for ${notices.length} installed runtime dependency packages.`);

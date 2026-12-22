import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import notices from '../src/legal/notices.json';
import packageInfo from '../package.json';
test('bundled notices cover direct dependencies and preserve the supplied React license', () => {
  const names = new Set(notices.map(item => item.name));
  for (const name of Object.keys(packageInfo.dependencies)) expect(names.has(name)).toBe(true);
  const react = notices.find(item => item.name === 'react');
  const source = readFileSync('node_modules/react/LICENSE', 'utf8');
  expect(react?.notices.some(notice => notice.text === source)).toBe(true);
  expect(notices.find(item => item.name === '@expo-google-fonts/nunito')?.notices.some(notice => notice.text.includes('SIL OPEN FONT LICENSE'))).toBe(true);
});

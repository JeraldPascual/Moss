import { join } from 'node:path';

const root = join(import.meta.dir, '..');
const fonts = new Map([
  ['/fonts/nunito-600.ttf', '600SemiBold/Nunito_600SemiBold.ttf'],
  ['/fonts/nunito-800.ttf', '800ExtraBold/Nunito_800ExtraBold.ttf'],
  ['/fonts/nunito-900.ttf', '900Black/Nunito_900Black.ttf'],
]);

Bun.serve({
  hostname: '127.0.0.1',
  port: 4179,
  fetch(request) {
    const path = new URL(request.url).pathname;
    if (path === '/' || path === '/preview.html') return new Response(Bun.file(join(root, 'design/preview.html')));
    if (path === '/preview.js') return new Response(Bun.file(join(root, 'design/preview.js')));
    if (path === '/moss-icon.svg') return new Response(Bun.file(join(root, 'assets/branding/moss-icon.svg')));
    if (path === '/moss-foreground.svg') return new Response(Bun.file(join(root, 'assets/branding/moss-foreground.svg')));
    if (path === '/font-license') return new Response(Bun.file(join(root, 'node_modules/@expo-google-fonts/nunito/LICENSE_FONT')));
    const font = fonts.get(path);
    if (font) return new Response(Bun.file(join(root, 'node_modules/@expo-google-fonts/nunito', font)));
    return new Response('Not found', { status: 404 });
  },
});
console.info('Moss design preview: http://127.0.0.1:4179/');

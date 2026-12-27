import { isWebLink } from '../src/main/web-link.js';

test('web addresses go to the browser', () => {
  expect(isWebLink('https://example.com/a?b=c#d')).toBe(true);
  expect(isWebLink('http://intranet.example/page')).toBe(true);
});

test('anything else stays refused', () => {
  for (const address of [
    'file:///etc/passwd',
    'javascript:alert(1)',
    'ms-settings:privacy',
    'nexus-app://app/',
    'https://user:secret@example.com/',
    'not a link',
    `https://example.com/${'a'.repeat(2048)}`,
    undefined,
  ]) {
    expect(isWebLink(address)).toBe(false);
  }
});

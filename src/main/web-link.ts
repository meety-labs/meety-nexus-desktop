/** Links in messages and pages that the window may hand to the browser of the system: web addresses only, never a
 * file, a script or a program's own scheme, and none with a name or password in it. */

const longestLink = 2048;

export function isWebLink(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > longestLink) {
    return false;
  }
  try {
    const url = new URL(value);
    return (
      (url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password
    );
  } catch {
    return false;
  }
}

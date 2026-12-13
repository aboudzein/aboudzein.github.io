import { existsSync } from 'node:fs';
import { join } from 'node:path';

/**
 * The CV link. To publish it: put the PDF at `public/cv.pdf` and set `draft` to false.
 * Until both are true the link is left out of the live site, so nothing points at a missing file.
 * Dev and `SHOW_DRAFTS=1` builds show it as soon as the file exists.
 */
const CV = { draft: true, file: 'cv.pdf' };

const showDrafts = import.meta.env.DEV || process.env.SHOW_DRAFTS === '1';

/** `/cv.pdf` when it should be linked, otherwise undefined. */
export function cvHref(): string | undefined {
  const exists = existsSync(join(process.cwd(), 'public', CV.file));
  return exists && (showDrafts || !CV.draft) ? `/${CV.file}` : undefined;
}

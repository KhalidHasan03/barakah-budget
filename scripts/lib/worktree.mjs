import { createHash } from 'node:crypto';
import path from 'node:path';

/** Worktree naming: one database pair per worktree, derived from its folder name. */

function samePath(a, b) {
  const norm = (p) => path.resolve(p).replace(/\\/g, '/').replace(/\/+$/, '');
  return process.platform === 'win32' || /^[A-Za-z]:/.test(a)
    ? norm(a).toLowerCase() === norm(b).toLowerCase()
    : norm(a) === norm(b);
}

/**
 * Postgres-safe slug for a worktree: lowercase [a-z0-9_], at most 47 chars.
 * @param {string} worktreeRoot
 * @param {string} mainRoot the main checkout (first entry of `git worktree list`)
 */
export function worktreeSlug(worktreeRoot, mainRoot) {
  if (samePath(worktreeRoot, mainRoot)) return 'main';
  const base = path.basename(worktreeRoot.replace(/[\\/]+$/, ''));
  let slug = base
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  if (!slug) slug = 'wt';
  if (/^\d/.test(slug)) slug = `w_${slug}`;
  if (slug === 'main') slug = 'wt_main';
  if (slug.length > 40) {
    const hash = createHash('sha256').update(worktreeRoot).digest('hex').slice(0, 6);
    slug = `${slug.slice(0, 40).replace(/_+$/, '')}_${hash}`;
  }
  return slug;
}

/** @param {string} slug */
export function dbNames(slug) {
  return { dev: `barakah_dev_${slug}`, test: `barakah_test_${slug}` };
}

/** @param {string} porcelain output of `git worktree list --porcelain` */
export function parseWorktreeList(porcelain) {
  return porcelain
    .split(/\r?\n/)
    .filter((l) => l.startsWith('worktree '))
    .map((l) => l.slice('worktree '.length).trim());
}

const DB_PATTERN = /^barakah_(dev|test)_([a-z0-9_]+)$/;

/**
 * Databases belonging to worktrees that no longer exist (never the main checkout's).
 * @param {string[]} existing database names on the server
 * @param {string[]} liveSlugs slugs of current worktrees
 */
export function staleDatabases(existing, liveSlugs) {
  const live = new Set(['main', ...liveSlugs]);
  return existing.filter((name) => {
    const m = DB_PATTERN.exec(name);
    return m !== null && !live.has(m[2]);
  });
}

import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { parse } from 'yaml';

const gh = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../.github');
const load = (rel) => parse(readFileSync(path.join(gh, rel), 'utf8'));

describe('GitHub workflows', () => {
  test('every workflow parses', () => {
    for (const f of readdirSync(path.join(gh, 'workflows'))) {
      expect(() => load(`workflows/${f}`), f).not.toThrow();
    }
  });

  test('CI runs every required check', () => {
    const ci = load('workflows/ci.yml');
    expect(Object.keys(ci.jobs)).toEqual(
      expect.arrayContaining([
        'checks',
        'e2e',
        'migrations',
        'static',
        'pr-title',
        'main-source',
        'docker',
      ]),
    );
    expect(ci.permissions).toEqual({ contents: 'read' });
  });

  test('staging builds through CI and pushes images before deploying', () => {
    const s = load('workflows/deploy-staging.yml');
    expect(s.jobs.ci.uses).toBe('./.github/workflows/ci.yml');
    expect(s.jobs.ci.with['push-images']).toBe(true);
    expect(s.jobs.deploy.needs).toEqual(['ci']);
    expect(s.jobs.deploy.environment.name).toBe('staging');
  });

  test('production deploy is gated on the production environment after promotion', () => {
    const r = load('workflows/release.yml');
    expect(r.on.push.tags).toEqual(['v*.*.*']);
    expect(r.jobs['deploy-production'].needs).toEqual(['promote']);
    expect(r.jobs['deploy-production'].environment.name).toBe('production');
    const steps = JSON.stringify(r.jobs.promote.steps);
    expect(steps).toContain('imagetools create');
    expect(steps).not.toContain('build-push-action');
  });
});

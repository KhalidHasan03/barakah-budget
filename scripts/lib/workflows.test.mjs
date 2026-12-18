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

test('PR image builds use the PR head commit, the one release looks for', () => {
  const ci = load('workflows/ci.yml');
  const checkout = ci.jobs.docker.steps.find((s) => String(s.uses).startsWith('actions/checkout'));
  expect(checkout.with.ref).toContain('github.event.pull_request.head.sha');
});

test('release uploads the env example under a name GitHub keeps', () => {
  const r = load('workflows/release.yml');
  const rel = r.jobs.promote.steps.find((s) => String(s.uses).startsWith('softprops/'));
  expect(rel.with.files).toContain('env.example');
  expect(rel.with.files).not.toContain('.env.example');
});

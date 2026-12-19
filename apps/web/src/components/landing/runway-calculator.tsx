'use client';

import { formatMinor, parseMajorToMinor } from '@barakah/shared';
import Link from 'next/link';
import { useId, useState } from 'react';
import {
  calculateRunway,
  DAYS_PER_MONTH,
  formatRunway,
  RUNWAY_SCALE_MONTHS,
  type RunwayVerdict,
  type SavingsAnswer,
} from '../../lib/runway';

const CURRENCIES = { BDT: 'en-BD', USD: 'en-US' } as const;
type Currency = keyof typeof CURRENCIES;

const ANSWERS: { value: SavingsAnswer; label: string }[] = [
  { value: 'yes', label: 'Yes' },
  { value: 'zero', label: 'Starting from zero' },
  { value: 'undisclosed', label: 'Prefer not to say' },
];

const VERDICT: Record<RunwayVerdict, { title: string; body: string; tone: string }> = {
  critical: {
    title: 'Fragile',
    body: 'Less than a month is covered. A first goal of 30 days of essentials changes a lot.',
    tone: 'expense',
  },
  rebuilding: {
    title: 'Rebuilding',
    body: 'Your first month is covered. A 3-month cushion is the next steady step.',
    tone: 'gold',
  },
  steady: {
    title: 'Steady',
    body: 'A real cushion. Six months of essentials brings lasting stability.',
    tone: 'income',
  },
  resilient: {
    title: 'Resilient',
    body: 'Six months or more is covered. A good moment to plan your giving.',
    tone: 'income',
  },
};

/** '' is zero; anything else must be a valid amount. */
function parseAmount(raw: string): number | null {
  const trimmed = raw.trim();
  return trimmed === '' ? 0 : parseMajorToMinor(trimmed);
}

const AMOUNT_HINT = 'Enter an amount like 25,000 or 25,000.50';

export function RunwayCalculator() {
  const id = useId();
  const [answer, setAnswer] = useState<SavingsAnswer>('yes');
  const [currency, setCurrency] = useState<Currency>('BDT');
  const [savings, setSavings] = useState('150,000');
  const [essentials, setEssentials] = useState('45,000');
  const [sadaqah, setSadaqah] = useState('');

  const savingsMinor = parseAmount(savings);
  const essentialsMinor = parseAmount(essentials);
  const sadaqahMinor = parseAmount(sadaqah);
  const invalid = {
    savings: answer === 'yes' && savingsMinor === null,
    essentials: essentialsMinor === null,
    sadaqah: sadaqahMinor === null,
  };
  const result = calculateRunway({
    answer,
    savingsMinor: savingsMinor ?? 0,
    essentialsMinor: essentialsMinor ?? 0,
    sadaqahMinor: sadaqahMinor ?? 0,
  });
  const money = (minor: number) => formatMinor(minor, currency, CURRENCIES[currency]);
  const hasError = invalid.savings || invalid.essentials || invalid.sadaqah;
  const verdict = VERDICT[result.verdict];

  return (
    <section className="calc card" aria-labelledby={`${id}-title`}>
      <header className="calc-head">
        <p className="eyebrow">Barakah runway</p>
        <h2 id={`${id}-title`}>How long would your savings carry you?</h2>
        <p className="muted">Four quick questions. Nothing you type leaves this page.</p>
      </header>

      <form className="calc-form" onSubmit={(e) => e.preventDefault()} noValidate>
        <fieldset className="calc-step">
          <legend>
            <span className="step-num" aria-hidden="true">
              1
            </span>
            Do you currently have liquid savings?
          </legend>
          <div className="segmented segmented--wrap">
            {ANSWERS.map((a) => (
              <label key={a.value}>
                <input
                  type="radio"
                  name={`${id}-answer`}
                  value={a.value}
                  checked={answer === a.value}
                  onChange={() => setAnswer(a.value)}
                />
                <span>{a.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="calc-step">
          <label className="calc-label" htmlFor={`${id}-savings`}>
            <span className="step-num" aria-hidden="true">
              2
            </span>
            Savings and cash on hand
          </label>
          <div className="money-input">
            <select
              aria-label="Currency"
              className="select"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as Currency)}
            >
              {Object.keys(CURRENCIES).map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <input
              id={`${id}-savings`}
              className="input input--money"
              inputMode="decimal"
              autoComplete="off"
              placeholder={
                answer === 'yes' ? '0' : answer === 'zero' ? 'Starting from zero' : 'Not shared'
              }
              disabled={answer !== 'yes'}
              value={answer === 'yes' ? savings : ''}
              onChange={(e) => setSavings(e.target.value)}
              aria-invalid={invalid.savings || undefined}
              aria-describedby={`${id}-savings-hint`}
            />
          </div>
          <span
            id={`${id}-savings-hint`}
            className={invalid.savings ? 'field-error' : 'field-hint'}
          >
            {invalid.savings
              ? AMOUNT_HINT
              : 'Money you could use this month: cash, bank, mobile wallets.'}
          </span>
        </div>

        <div className="calc-step">
          <label className="calc-label" htmlFor={`${id}-essentials`}>
            <span className="step-num" aria-hidden="true">
              3
            </span>
            Essential spending each month
          </label>
          <input
            id={`${id}-essentials`}
            className="input input--money"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0"
            value={essentials}
            onChange={(e) => setEssentials(e.target.value)}
            aria-invalid={invalid.essentials || undefined}
            aria-describedby={`${id}-essentials-hint`}
          />
          <span
            id={`${id}-essentials-hint`}
            className={invalid.essentials ? 'field-error' : 'field-hint'}
          >
            {invalid.essentials
              ? AMOUNT_HINT
              : 'Housing, food, utilities, transport and family you support.'}
          </span>
        </div>

        <div className="calc-step">
          <label className="calc-label" htmlFor={`${id}-sadaqah`}>
            <span className="step-num" aria-hidden="true">
              4
            </span>
            <span>
              Monthly sadaqah or buffer <span className="faint">(optional)</span>
            </span>
          </label>
          <input
            id={`${id}-sadaqah`}
            className="input input--money"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0"
            value={sadaqah}
            onChange={(e) => setSadaqah(e.target.value)}
            aria-invalid={invalid.sadaqah || undefined}
            aria-describedby={`${id}-sadaqah-hint`}
          />
          <span
            id={`${id}-sadaqah-hint`}
            className={invalid.sadaqah ? 'field-error' : 'field-hint'}
          >
            {invalid.sadaqah ? AMOUNT_HINT : 'Giving you want to keep up even in a lean month.'}
          </span>
        </div>
      </form>

      <div className="calc-result" aria-live="polite" aria-atomic="true">
        {hasError ? (
          <p className="muted">Fix the highlighted amount to see your runway.</p>
        ) : result.status === 'needs-spending' ? (
          <p className="muted">Add your essential monthly spending to see your runway.</p>
        ) : result.status === 'undisclosed' ? (
          <div className="stack-sm">
            <p className="stat-label">Your targets</p>
            <p className="muted">
              No problem. Based on {money(result.monthlyOutflowMinor)} a month, here is what each
              milestone takes.
            </p>
          </div>
        ) : (
          <div className="stack-sm">
            <p className="stat-label">
              {answer === 'zero' ? 'Your starting point' : 'Estimated runway'}
            </p>
            <p className="calc-runway">
              {answer === 'zero' ? 'Starting fresh' : formatRunway(result.months, result.days)}
            </p>
            <p>
              <span className={`badge badge--${verdict.tone}`}>{verdict.title}</span>{' '}
              <span className="muted">{verdict.body}</span>
            </p>
          </div>
        )}
      </div>

      {!hasError && result.status !== 'needs-spending' && (
        <>
          {result.status === 'ok' && (
            <div className="runway-bar" aria-hidden="true">
              <div className="runway-fill" style={{ width: `${result.progress * 100}%` }} />
              {result.milestones.map((m) => (
                <span
                  key={m.key}
                  className={`runway-mark ${m.reached ? 'is-reached' : ''}`}
                  style={{ left: `${(m.months / RUNWAY_SCALE_MONTHS) * 100}%` }}
                >
                  <span>{m.months === 1 ? '30d' : `${m.months}m`}</span>
                </span>
              ))}
            </div>
          )}
          <ul className="milestones">
            {result.milestones.map((m) => (
              <li key={m.key} className={m.reached ? 'is-reached' : ''}>
                <span className="milestone-dot" aria-hidden="true" />
                <span className="milestone-label">{m.label}</span>
                <span className="money milestone-value">
                  {result.status === 'undisclosed'
                    ? money(m.targetMinor)
                    : m.reached
                      ? 'Reached'
                      : `${money(m.shortfallMinor)} to go`}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      <details className="calc-notes">
        <summary>How this is worked out</summary>
        <p>
          Runway is your savings divided by essentials plus any sadaqah or buffer, counting a month
          as {DAYS_PER_MONTH} days. It assumes no new income, and no interest, investment returns or
          inflation. It is a planning aid, not financial advice.
        </p>
        <p>
          <strong>Zakat awareness:</strong> if your savings stay at or above the nisab for a full
          lunar year, zakat may be due on them. This calculator does not assess zakat; please
          confirm with a qualified scholar.
        </p>
      </details>

      <div className="cluster">
        <Link href="/register" className="btn">
          Create an account
        </Link>
        <Link href="/login" className="btn btn--ghost">
          Sign in
        </Link>
      </div>
    </section>
  );
}

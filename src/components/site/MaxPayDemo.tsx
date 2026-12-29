"use client";

import { useEffect, useRef, useState } from "react";

import { useAutoplay } from "./useAutoplay";

// Country rates from the project's constants.py. A new publisher keeps the full
// rate unless an admin sets a lower share, so this demo pays the full rate.
const countries = [
  { code: "US", name: "United States", cpc: 0.1 },
  { code: "GB", name: "United Kingdom", cpc: 0.09 },
  { code: "DE", name: "Germany", cpc: 0.08 },
  { code: "BR", name: "Brazil", cpc: 0.04 },
  { code: "PK", name: "Pakistan", cpc: 0.02 },
];

const REVENUE_SHARE = 1;

type Kind = "real" | "bot" | "repeat";

const traffic: { id: Kind; label: string }[] = [
  { id: "real", label: "Real visitor" },
  { id: "bot", label: "A bot" },
  { id: "repeat", label: "Same visitor again" },
];

type Step = { name: string; detail: string; ok: boolean };

type Result = {
  steps: Step[];
  blocked: boolean;
  earned: number;
  note: string;
};

function run(cpc: number, kind: Kind): Result {
  if (kind === "bot") {
    return {
      blocked: true,
      earned: 0,
      note: "A bot user-agent, so the click is invalid and nothing is paid.",
      steps: [
        { name: "Fraud check", detail: "Blocked: bot user-agent", ok: false },
        { name: "Price the click", detail: "Skipped", ok: false },
        { name: "Pay the publisher", detail: "Skipped", ok: false },
      ],
    };
  }
  if (kind === "repeat") {
    return {
      blocked: true,
      earned: 0,
      note: "Same visitor and publisher today, so it counts once. The repeat is flagged.",
      steps: [
        { name: "Fraud check", detail: "Flagged: duplicate click", ok: false },
        { name: "Price the click", detail: "Skipped", ok: false },
        { name: "Pay the publisher", detail: "Skipped", ok: false },
      ],
    };
  }
  const earned = Math.round(cpc * REVENUE_SHARE * 1e4) / 1e4;
  return {
    blocked: false,
    earned,
    note: "Valid click. The full country rate is added to the balance.",
    steps: [
      { name: "Fraud check", detail: "Passed: looks like a real visitor", ok: true },
      { name: "Price the click", detail: `$${cpc.toFixed(2)} for this country`, ok: true },
      { name: "Pay the publisher", detail: `$${earned.toFixed(2)} added to the balance`, ok: true },
    ],
  };
}

/** Counts smoothly from the last value to the new one. */
function useGlide(target: number) {
  const [shown, setShown] = useState(target);
  const current = useRef(target);

  useEffect(() => {
    const from = current.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const began = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const done = still ? 1 : Math.min(1, Math.max(0, (now - began) / 700));
      current.current = done === 1 ? target : from + (target - from) * (1 - (1 - done) ** 3);
      setShown(current.current);
      if (done < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return shown;
}

export function MaxPayDemo() {
  const [country, setCountry] = useState(countries[0]);
  const [kind, setKind] = useState<Kind>("real");
  const [valid, setValid] = useState(0);
  const [invalid, setInvalid] = useState(0);
  const [balance, setBalance] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const shownBalance = useGlide(balance);

  const send = () => {
    const outcome = run(country.cpc, kind);
    setResult(outcome);
    if (outcome.blocked) {
      setInvalid((n) => n + 1);
    } else {
      setValid((n) => n + 1);
      setBalance((b) => Math.round((b + outcome.earned) * 1e4) / 1e4);
    }
  };

  const reset = () => {
    setValid(0);
    setInvalid(0);
    setBalance(0);
    setResult(null);
  };

  const step = useRef(0);
  const demo = useAutoplay(() => {
    const n = step.current % 6;
    step.current += 1;
    if (n === 5) {
      reset();
      setCountry(countries[0]);
      setKind("real");
      return;
    }
    const nextCountry = n === 3 ? countries[4] : n === 4 ? countries[1] : countries[0];
    const nextKind: Kind = n === 1 ? "bot" : n === 2 ? "repeat" : "real";
    setCountry(nextCountry);
    setKind(nextKind);
    const outcome = run(nextCountry.cpc, nextKind);
    setResult(outcome);
    if (outcome.blocked) setInvalid((count) => count + 1);
    else {
      setValid((count) => count + 1);
      setBalance((amount) => Math.round((amount + outcome.earned) * 1e4) / 1e4);
    }
  }, 2800);

  return (
    <div className="maxpay-demo" ref={demo}>
      <div className="maxpay-controls">
        <p className="label" id="country-label">
          Where is the visitor?
        </p>
        <div className="row" role="group" aria-labelledby="country-label">
          {countries.map((c) => (
            <button
              key={c.code}
              type="button"
              className="chip"
              aria-pressed={country.code === c.code}
              onClick={() => setCountry(c)}
            >
              {c.code} · ${c.cpc.toFixed(2)}
            </button>
          ))}
        </div>

        <p className="label" id="kind-label">
          What kind of click?
        </p>
        <div className="row" role="group" aria-labelledby="kind-label">
          {traffic.map((t) => (
            <button
              key={t.id}
              type="button"
              className="chip"
              aria-pressed={kind === t.id}
              onClick={() => setKind(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="row">
          <button type="button" className="button" onClick={send}>
            Send a click
          </button>
          <button type="button" className="button quiet" onClick={reset}>
            Reset
          </button>
        </div>

        <p className="note">The {country.name} rate is ${country.cpc.toFixed(2)} per click.</p>
      </div>

      <div className="maxpay-out">
        <dl className="maxpay-stats">
          <div>
            <dt>Valid clicks</dt>
            <dd>
              <span key={valid} className="tick">
                {valid}
              </span>
            </dd>
          </div>
          <div>
            <dt>Invalid</dt>
            <dd>
              <span key={invalid} className="tick">
                {invalid}
              </span>
            </dd>
          </div>
          <div>
            <dt>Balance</dt>
            <dd>${shownBalance.toFixed(2)}</dd>
          </div>
        </dl>

        <ol key={valid + invalid} className="pipe" aria-label="What happens to the click">
          {(result?.steps ?? run(country.cpc, kind).steps.map((s) => ({ ...s, ok: false, detail: "Waiting for a click" }))).map(
            (step) => (
              <li key={step.name} className={result ? (step.ok ? "ok" : "no") : "idle"}>
                <span className="pipe-name">{step.name}</span>
                <span className="pipe-detail">{step.detail}</span>
              </li>
            ),
          )}
        </ol>

        <p className="verdict" role="status">
          {result ? (
            <>
              <strong key={valid + invalid} className={result.blocked ? "tag bad" : "tag light"}>
                {result.blocked ? "Invalid" : "Valid"}
              </strong>{" "}
              {result.note}
            </>
          ) : (
            "Pick a visitor and a click type, then send a click."
          )}
        </p>
      </div>
    </div>
  );
}

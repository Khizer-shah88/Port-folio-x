"use client";

import { useEffect, useRef, useState } from "react";

import { SolidityCode } from "./SolidityCode";
import { useAutoplay } from "./useAutoplay";
import { useGlide } from "./useGlide";
import { functions, source } from "./web3Contract";

type Action = keyof typeof functions;

// Gas used by each function, measured by running the contract in a local EVM.
// The first time a wallet receives KHZ costs more, because it fills an empty storage slot.
const GAS = { buy: 32452, sell: 39727, mint: 31809 };
const FIRST_GAS = { buy: 49564, sell: 39727, mint: 48909 };
const REVERTED_GAS = 24082;

const ETH_PRICE = 3000; // a sample price, not a live one

const actions: { id: Action; label: string; button: string; unit: string; amounts: number[] }[] = [
  { id: "buy", label: "ETH to KHZ", button: "Swap ETH for KHZ", unit: "ETH", amounts: [0.1, 0.5, 1] },
  { id: "sell", label: "KHZ to ETH", button: "Swap KHZ for ETH", unit: "KHZ", amounts: [500, 1000, 2000] },
  { id: "mint", label: "Generate KHZ", button: "Generate KHZ", unit: "KHZ", amounts: [500, 1000, 5000] },
];

type Block = { id: number; label: string; ok: boolean };

type Chain = {
  eth: number;
  khz: number;
  poolEth: number;
  poolKhz: number;
  blocks: Block[];
  note: string;
};

const start: Chain = {
  eth: 3,
  khz: 0,
  poolEth: 50,
  poolKhz: 200000,
  blocks: [{ id: 1, label: "Deploy", ok: true }],
  note: "Pick a transaction, then send it.",
};

const coins = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 0 });
const ether = (n: number, digits = 3) => n.toFixed(digits);

/** The contract's own pricing: a 0.3% fee, then x * y = k. */
const priced = (paid: number, from: number, to: number) => (paid * 997 * to) / (from * 1000 + paid * 997);

const gasFor = (chain: Chain, action: Action, amount: number) => {
  if (action === "sell" && amount > chain.khz) return REVERTED_GAS;
  return (chain.khz === 0 ? FIRST_GAS : GAS)[action];
};

const feeFor = (gas: number, gwei: number) => (gas * gwei) / 1e9;

function send(chain: Chain, action: Action, amount: number, gwei: number): Chain {
  const fee = feeFor(gasFor(chain, action, amount), gwei);
  const next = { ...chain, eth: chain.eth - fee };
  let label = "";
  let ok = true;

  if (action === "buy") {
    const out = priced(amount, chain.poolEth, chain.poolKhz);
    next.eth -= amount;
    next.khz += out;
    next.poolEth += amount;
    next.poolKhz -= out;
    label = "Buy";
    next.note = `${amount} ETH became ${coins(out)} KHZ.`;
  } else if (action === "mint") {
    next.khz += amount;
    label = "Mint";
    next.note = `${coins(amount)} new KHZ went to the owner’s wallet.`;
  } else if (amount > chain.khz) {
    ok = false;
    label = "Undone";
    next.note = "Not enough KHZ, so the swap was undone. The gas is still spent.";
  } else {
    const out = priced(amount, chain.poolKhz, chain.poolEth);
    next.khz -= amount;
    next.eth += out;
    next.poolKhz += amount;
    next.poolEth -= out;
    label = "Sell";
    next.note = `${coins(amount)} KHZ became ${ether(out, 4)} ETH.`;
  }
  next.blocks = [...chain.blocks, { id: chain.blocks[chain.blocks.length - 1].id + 1, label, ok }].slice(-4);
  return next;
}

const tour: { action: Action; amount: number; gwei: number }[] = [
  { action: "buy", amount: 0.5, gwei: 20 },
  { action: "mint", amount: 1000, gwei: 20 },
  { action: "sell", amount: 2000, gwei: 45 },
  { action: "buy", amount: 1, gwei: 8 },
];

export function Web3Demo() {
  const [chain, setChain] = useState(start);
  const [action, setAction] = useState<Action>("buy");
  const [amount, setAmount] = useState(0.5);
  const [gwei, setGwei] = useState(20);
  const [pending, setPending] = useState(false);
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>();
  const step = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const current = actions.find(({ id }) => id === action)!;
  const gas = gasFor(chain, action, amount);
  const fee = feeFor(gas, gwei);
  const short = chain.eth < fee + (action === "buy" ? amount : 0);

  const wallet = { eth: useGlide(chain.eth), khz: useGlide(chain.khz) };
  const pool = { eth: useGlide(chain.poolEth), khz: useGlide(chain.poolKhz) };
  const shownFee = useGlide(fee);

  const submit = (nextAction: Action, nextAmount: number, nextGwei: number) => {
    setPending(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setChain((now) => send(now, nextAction, nextAmount, nextGwei));
      setPending(false);
    }, 1100);
  };

  const reset = () => {
    window.clearTimeout(timer.current);
    step.current = 0;
    setPending(false);
    setChain(start);
  };

  const choose = (id: Action) => {
    setAction(id);
    setAmount(actions.find((item) => item.id === id)!.amounts[1]);
  };

  const demo = useAutoplay(() => {
    if (pending) return;
    const next = tour[step.current];
    if (!next || chain.eth < 1.5) {
      reset();
      return;
    }
    step.current += 1;
    setAction(next.action);
    setAmount(next.amount);
    setGwei(next.gwei);
    submit(next.action, next.amount, next.gwei);
  }, 4000);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(source);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="web3-demo" ref={demo}>
      <div className="web3-controls">
        <p className="label" id="web3-action">
          What should the contract do?
        </p>
        <div className="row" role="group" aria-labelledby="web3-action">
          {actions.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              className="chip"
              aria-pressed={action === id}
              disabled={pending}
              onClick={() => choose(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <p className="label" id="web3-amount">
          How much?
        </p>
        <div className="row" role="group" aria-labelledby="web3-amount">
          {current.amounts.map((value) => (
            <button
              key={value}
              type="button"
              className="chip"
              aria-pressed={amount === value}
              disabled={pending}
              onClick={() => setAmount(value)}
            >
              {value.toLocaleString("en-US")} {current.unit}
            </button>
          ))}
        </div>

        <label className="web3-gas">
          <span>Gas price: {gwei} gwei</span>
          <input
            type="range"
            min={1}
            max={100}
            value={gwei}
            disabled={pending}
            onChange={(event) => setGwei(Number(event.target.value))}
          />
        </label>
        <dl className="web3-fee">
          <div>
            <dt>Gas used</dt>
            <dd>{coins(gas)}</dd>
          </div>
          <div>
            <dt>Fee in ETH</dt>
            <dd>{shownFee.toFixed(6)}</dd>
          </div>
          <div>
            <dt>In dollars</dt>
            <dd>${(shownFee * ETH_PRICE).toFixed(2)}</dd>
          </div>
        </dl>

        <div className="row">
          <button
            type="button"
            className="button"
            disabled={pending || short}
            onClick={() => submit(action, amount, gwei)}
          >
            {current.button}
          </button>
          <button type="button" className="button quiet" onClick={reset}>
            Reset
          </button>
        </div>
        <p className="web3-small">
          {short && !pending
            ? "Not enough ETH left in the wallet. Reset to start again."
            : `Sample wallet, with ETH at $${ETH_PRICE.toLocaleString("en-US")}. No real money moves.`}
        </p>
      </div>

      <div className="web3-chain">
        <div className={`web3-flow ${pending ? action : ""}`}>
          <dl>
            <dt>Wallet</dt>
            <dd>{ether(wallet.eth)} ETH</dd>
            <dd>{coins(wallet.khz)} KHZ</dd>
          </dl>
          <div className="web3-lane" aria-hidden="true">
            <i className="coin eth">Ξ</i>
            <i className="coin khz">K</i>
          </div>
          <dl>
            <dt>Swap pool</dt>
            <dd>{ether(pool.eth)} ETH</dd>
            <dd>{coins(pool.khz)} KHZ</dd>
          </dl>
        </div>

        <div className="web3-code">
          <p>
            <span>KhzSwap.sol</span>
            <button type="button" onClick={copy}>
              {copied ? "Copied" : "Copy for Remix"}
            </button>
          </p>
          {/* biome-ignore lint/a11y/noNoninteractiveTabindex: long lines scroll, so it needs keyboard focus */}
          <pre key={action} className="tick" tabIndex={0} aria-label={`The contract’s ${action} function`}>
            <SolidityCode code={functions[action]} />
          </pre>
          {pending && <i className="scan" />}
        </div>

        <ol className="web3-blocks" aria-label="Latest blocks">
          {chain.blocks.map((block) => (
            <li key={block.id} className={block.ok ? "" : "bad"}>
              <span>Block {block.id}</span>
              {block.label}
            </li>
          ))}
          {pending && <li className="next">Pending</li>}
        </ol>
        <p className="web3-note" role="status">
          {pending ? "Waiting for the next block…" : chain.note}
        </p>
      </div>
    </div>
  );
}

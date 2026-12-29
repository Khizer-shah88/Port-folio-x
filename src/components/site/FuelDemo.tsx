"use client";

import { useRef, useState } from "react";

import { useAutoplay } from "./useAutoplay";

type State = { online: boolean; taken: number; waiting: number; message: string };

const first: State = {
  online: true,
  taken: 2,
  waiting: 0,
  message: "Take a reading, or cut the connection first.",
};

const litres = (id: number) => (((id * 7) % 23) + 4.5).toFixed(1);

export function FuelDemo() {
  const [{ online, taken, waiting, message }, setState] = useState(first);
  const step = useRef(0);
  const demo = useAutoplay(() => {
    const n = step.current % 6;
    step.current += 1;
    if (n === 5) {
      setState(first);
      return;
    }
    if (n === 2) toggle();
    else if (n === 4) toggle();
    else read();
  });
  const saved = taken - waiting;
  const recent = [taken, taken - 1, taken - 2, taken - 3].filter((id) => id > 0);

  const read = () =>
    setState((s) => ({
      ...s,
      taken: s.taken + 1,
      waiting: s.online ? 0 : s.waiting + 1,
      message: s.online ? "The reading went straight to the database." : "The device is holding it until the link returns.",
    }));

  const toggle = () =>
    setState((s) => {
      if (s.online) return { ...s, online: false, message: "The device keeps reading while it’s offline." };
      const sent = s.waiting;
      return {
        ...s,
        online: true,
        waiting: 0,
        message:
          sent === 0
            ? "Nothing was waiting."
            : `${sent} held ${sent === 1 ? "reading was" : "readings were"} saved. None were lost.`,
      };
    });

  return (
    <div className="fuel-demo" ref={demo}>
      <dl className="big-numbers">
        <div>
          <dt>Readings taken</dt>
          <dd>
            <span key={taken} className="tick">
              {taken}
            </span>
          </dd>
        </div>
        <div>
          <dt>Readings saved</dt>
          <dd>
            <span key={saved} className="tick">
              {saved}
            </span>
          </dd>
        </div>
      </dl>

      <div className={online ? "flow" : "flow cut"} aria-hidden="true">
        <span>Pump</span>
        <i className="wire">
          <b key={taken} />
        </i>
        <span className="held">
          Device
          {waiting > 0 && <em key={waiting}>{waiting}</em>}
        </span>
        <i className="wire link">
          <b key={saved} />
        </i>
        <span>Database</span>
      </div>

      <table>
        <caption>Latest readings, with sample data</caption>
        <thead>
          <tr>
            <th scope="col">Reading</th>
            <th scope="col">Litres</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {recent.map((id) => (
            <tr key={id}>
              <td>nozzle-1 / {String(id).padStart(3, "0")}</td>
              <td>{litres(id)}</td>
              <td>{id > saved ? "Waiting" : "Saved"}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="row">
        <button type="button" className="button" onClick={read}>
          Take a reading
        </button>
        <button type="button" className="button quiet" onClick={toggle}>
          {online ? "Cut the connection" : "Reconnect"}
        </button>
      </div>
      <p className="verdict" role="status">
        <strong className={online ? "tag light" : "tag bad"}>{online ? "Online" : "Offline"}</strong> {message}
      </p>
    </div>
  );
}

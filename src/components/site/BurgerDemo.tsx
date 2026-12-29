"use client";

import { useState } from "react";

import { useAutoplay } from "./useAutoplay";

const stages = [
  { name: "Order placed", customer: "The restaurant has your order.", action: "Start cooking" },
  { name: "Preparing", customer: "Your burger is on the grill.", action: "Hand to the rider" },
  { name: "On its way", customer: "Your rider has left the restaurant.", action: "Mark as delivered" },
  { name: "Delivered", customer: "Enjoy your meal.", action: "Take a new order" },
];

export function BurgerDemo() {
  const [stage, setStage] = useState(0);
  const [order, setOrder] = useState(1);
  const now = stages[stage];

  const advance = () => {
    if (stage === stages.length - 1) {
      setStage(0);
      setOrder(order + 1);
    } else {
      setStage(stage + 1);
    }
  };
  const demo = useAutoplay(advance, 2400);

  return (
    <div className="burger-demo" ref={demo}>
      <div className="panel">
        <p className="label">You run the kitchen</p>
        <p className="panel-title">
          <span key={order} className="tick">
            Sample order {order}
          </span>
        </p>
        <p>1 × Classic burger, 1 × Fries</p>
        <button type="button" className="button" onClick={advance}>
          <span key={stage} className="tick">
            {now.action}
          </span>
        </button>
      </div>

      <div className="panel customer">
        <p className="label">The customer sees</p>
        <p className="panel-title" role="status">
          <span key={stage} className="tick">
            {now.customer}
          </span>
        </p>
        <ol className="stages">
          {stages.map(({ name }, index) => (
            <li
              key={name}
              className={index <= stage ? "done" : undefined}
              aria-current={index === stage ? "step" : undefined}
            >
              {name}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

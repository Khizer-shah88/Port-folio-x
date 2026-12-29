"use client";

import { useRef, useState } from "react";

import { useAutoplay } from "./useAutoplay";

// Positions are kilometres from the person searching, who is at the centre.
const MAP = { width: 16, height: 10 };
const cars = [
  { name: "City", x: 1.1, y: -1.3 },
  { name: "Corolla", x: -2.4, y: 1.1 },
  { name: "Swift", x: 3.4, y: 1.7 },
  { name: "Sportage", x: -3.9, y: -2.5 },
  { name: "Civic", x: 5.3, y: -2.6 },
  { name: "Hilux", x: -6.1, y: 2.9 },
].map((car) => ({ ...car, km: Math.hypot(car.x, car.y) }));

export function DriveDemo() {
  const [radius, setRadius] = useState(4);
  const [picked, setPicked] = useState("Corolla");
  const [booked, setBooked] = useState<string[]>([]);

  const free = cars.filter((car) => car.km <= radius && !booked.includes(car.name));
  const car = cars.find(({ name }) => name === picked)!;
  const isBooked = booked.includes(picked);
  const inRange = car.km <= radius;

  const toggle = () =>
    setBooked((list) => (isBooked ? list.filter((name) => name !== picked) : [...list, picked]));

  const step = useRef(0);
  const demo = useAutoplay(() => {
    const n = step.current % 6;
    step.current += 1;
    if (n === 0) {
      setRadius(4);
      setPicked("Corolla");
      setBooked([]);
    } else if (n === 1) setPicked("Swift");
    else if (n === 2) setBooked(["Swift"]);
    else if (n === 3) setBooked([]);
    else if (n === 4) {
      setRadius(2);
      setPicked("City");
    } else {
      setRadius(7);
      setPicked("Hilux");
    }
  }, 2800);

  return (
    <div className="drive-demo" ref={demo}>
      <p className="drive-line" role="status">
        <strong>
          {free.length} {free.length === 1 ? "car" : "cars"}
        </strong>{" "}
        free within {radius} km.{" "}
        {isBooked
          ? `The ${picked} is booked, so nobody else can take it.`
          : inRange
            ? `The ${picked} is ${car.km.toFixed(1)} km away.`
            : `The ${picked} is too far away.`}
      </p>

      <div className="map" role="group" aria-label="Sample cars on a map">
        <svg viewBox={`${-MAP.width / 2} ${-MAP.height / 2} ${MAP.width} ${MAP.height}`} aria-hidden="true">
          <g className="roads">
            <path d="M-8 -1.9 C-4 -3.4 -1 .6 8 -.9" />
            <path d="M-8 3.6 C-3 2.2 2 4.2 8 2.6" />
            <path d="M-5 -5 C-4.4 -1 -1.2 1 -1.7 5" />
            <path d="M4.4 -5 C3.2 -1 5.6 2 4.6 5" />
          </g>
          <circle className="range" r={radius} />
          <circle className="pulse" r={radius} />
          {inRange && !isBooked && (
            <path
              key={picked}
              className="route"
              pathLength={1}
              d={`M0 0 Q${car.x / 2} ${car.y / 2 - 0.9} ${car.x} ${car.y}`}
            />
          )}
          <circle className="you" r=".16" />
        </svg>
        {cars.map(({ name, x, y, km }) => {
          const taken = booked.includes(name);
          return (
            <button
              key={name}
              type="button"
              className={`pin${taken ? " taken" : ""}${km > radius ? " far" : ""}`}
              style={{ left: `${50 + (x / MAP.width) * 100}%`, top: `${50 + (y / MAP.height) * 100}%` }}
              aria-pressed={picked === name}
              aria-label={`${name}, ${km.toFixed(1)} km away${taken ? ", booked" : ""}`}
              onClick={() => setPicked(name)}
            >
              <span>{name}</span>
            </button>
          );
        })}
      </div>

      <div className="drive-controls">
        <label>
          Search within {radius} km
          <input
            type="range"
            min={1}
            max={8}
            value={radius}
            onChange={(event) => setRadius(Number(event.target.value))}
          />
        </label>
        <button type="button" className="button" onClick={toggle} disabled={!inRange && !isBooked}>
          {isBooked ? `Return the ${picked}` : `Book the ${picked}`}
        </button>
      </div>
    </div>
  );
}

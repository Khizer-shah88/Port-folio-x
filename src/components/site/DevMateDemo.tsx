"use client";

import { useRef, useState } from "react";

import { useAutoplay } from "./useAutoplay";

const node = (cmd: string) => `FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app ./
USER node
EXPOSE 3000
CMD ${cmd}`;

const stacks = {
  "Next.js": node('["npm", "start"]'),
  NestJS: node('["node", "dist/main.js"]'),
  Laravel: `FROM composer:2.7 AS vendor
WORKDIR /app
COPY . .
RUN composer install --no-dev --optimize-autoloader

FROM php:8.3-fpm-alpine
WORKDIR /var/www
RUN docker-php-ext-install pdo_mysql
COPY --from=vendor --chown=www-data /app ./
USER www-data
EXPOSE 9000
CMD ["php-fpm"]`,
};

type Stack = keyof typeof stacks;

/** Returns the first problem found, or null when the file is safe to use. */
function findProblem(file: string): string | null {
  const lines = file.split("\n").map((line) => line.trim());
  const froms = lines.filter((line) => /^FROM\s/i.test(line));
  if (froms.length === 0) return "There is no base image.";

  const stages = new Set<string>();
  for (const from of froms) {
    const [, image = "", , stage] = from.replace(/--platform=\S+\s+/i, "").split(/\s+/);
    const pinned = image.includes("@sha256:") || (/:[^/]+$/.test(image) && !image.endsWith(":latest"));
    if (!stages.has(image) && !pinned) return `${image || "The base image"} has no fixed version.`;
    if (stage) stages.add(stage);
  }

  if (lines.some((line) => /^(ENV|ARG)\s+\w*(KEY|SECRET|TOKEN|PASSWORD)\w*[=\s]\S+/i.test(line))) {
    return "A secret is written into the image.";
  }

  const last = lines.slice(lines.lastIndexOf(froms[froms.length - 1]));
  const user = last.filter((line) => /^USER\s/i.test(line)).pop();
  if (!user || /^USER\s+(root|0)\b/i.test(user)) return "The container would run as root.";
  if (!last.some((line) => /^(CMD|ENTRYPOINT)\s/i.test(line))) return "Nothing starts the app.";
  return null;
}

const breaks: { label: string; apply: (file: string) => string }[] = [
  { label: "Unpin the version", apply: (f) => f.replace(/^(FROM\s+[^\s:]+):\S+/m, "$1:latest") },
  { label: "Run as root", apply: (f) => f.replace(/^USER\s+.*$/m, "USER root") },
  {
    label: "Paste in a key",
    apply: (f) => (f.includes("OPENAI_API_KEY") ? f : f.replace(/^EXPOSE/m, "ENV OPENAI_API_KEY=sk-sample\nEXPOSE")),
  },
];

const names = Object.keys(stacks) as Stack[];

export function DevMateDemo() {
  const [stack, setStack] = useState<Stack>("Next.js");
  const [file, setFile] = useState(stacks["Next.js"]);
  const [scan, setScan] = useState(0);
  const problem = findProblem(file);
  const typed = useRef(false);
  const step = useRef(0);
  const live = useRef({ stack, file });
  live.current = { stack, file };

  // Swaps the file and runs the scan line over it. Typing in the editor doesn't replay it.
  const load = (next: string | ((file: string) => string)) => {
    typed.current = false;
    setFile(next);
    setScan((n) => n + 1);
  };

  const choose = (next: Stack) => {
    setStack(next);
    load(stacks[next]);
  };

  const controls = useAutoplay(() => {
    // A visitor's own edits stay until they pick something else.
    if (typed.current) return;
    const n = step.current % 8;
    step.current += 1;
    const now = live.current;
    if (n < 3) {
      choose(names[n]);
      return;
    }
    if (n === 3 || n === 5 || n === 7) {
      load(stacks[now.stack]);
      return;
    }
    const broken = n === 4 ? breaks[0] : breaks[1];
    load(broken.apply(stacks[now.stack]));
  }, 2800);

  return (
    <>
      <div className="devmate-controls" ref={controls}>
        <p className="label" id="stack-label">
          Pick a stack
        </p>
        <div className="row" role="group" aria-labelledby="stack-label">
          {(Object.keys(stacks) as Stack[]).map((name) => (
            <button
              key={name}
              type="button"
              className="chip"
              aria-pressed={stack === name}
              onClick={() => choose(name)}
            >
              {name}
            </button>
          ))}
        </div>

        <p className="label" id="break-label">
          Now break its Dockerfile
        </p>
        <div className="row" role="group" aria-labelledby="break-label">
          {breaks.map(({ label, apply }) => (
            <button key={label} type="button" className="button quiet small" onClick={() => load(apply)}>
              {label}
            </button>
          ))}
          <button type="button" className="button small" onClick={() => load(stacks[stack])}>
            Start again
          </button>
        </div>

        <p className="verdict" role="status">
          <strong key={`${scan}${problem}`} className={problem ? "tag bad" : "tag"}>{problem ? "Blocked" : "Passed"}</strong>{" "}
          {problem ?? "Safe to build. You can edit the file too."}
        </p>
        <p className="note">Sample files, checked by rules that run in your browser.</p>
      </div>

      <label className="editor">
        <span>Dockerfile</span>
        {scan > 0 && <i key={scan} className={problem ? "scan bad" : "scan"} aria-hidden="true" />}
        <textarea
          value={file}
          onChange={(event) => {
            typed.current = true;
            setFile(event.target.value);
          }}
          rows={16}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
        />
      </label>
    </>
  );
}

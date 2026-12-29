"use client";

import { Fragment, useRef, useState } from "react";

import { resume, type ResumeEntry } from "@/app/resources/resume";
import { rangesOf, terms, termsIn, type Term } from "./skillTerms";
import { useAutoplay } from "./useAutoplay";

const quickSkills = ["Next.js", "NestJS", "Docker", "AWS", "Haskell"];
const sampleJob = "We need Next.js, Docker, AWS, Python and Terraform.";

const strings = (value: unknown): string[] =>
  typeof value === "string" ? [value] : Object.values(value as object).flatMap(strings);
const lines = strings(resume);

const countOf = ({ find }: Term) => lines.reduce((sum, line) => sum + rangesOf(line, [find]).length, 0);
const named = (name: string) => terms.find((term) => term.name === name)!;

type JobResult = { listed: Term[]; missing: Term[] } | "empty" | "none";

function Marked({ text, find }: { text: string; find: RegExp[] }) {
  let from = 0;
  const parts = rangesOf(text, find).map(([start, end]) => {
    const before = text.slice(from, start);
    from = end;
    return (
      <Fragment key={start}>
        {before}
        <mark>{text.slice(start, end)}</mark>
      </Fragment>
    );
  });
  return (
    <>
      {parts}
      {text.slice(from)}
    </>
  );
}

function Entries({ entries, find }: { entries: ResumeEntry[]; find: RegExp[] }) {
  return (
    <>
      {entries.map(({ title, role, aside = [], points }) => (
        <div key={title} className="sheet-entry">
          <p className="sheet-line">
            <b>
              <Marked text={title} find={find} />
            </b>
            <span>
              <Marked text={aside[0] ?? ""} find={find} />
            </span>
          </p>
          {role && (
            <p className="sheet-line">
              <span>{role}</span>
              <span>{aside[1]}</span>
            </p>
          )}
          <ul>
            {points.map((point) => (
              <li key={point}>
                <Marked text={point} find={find} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}

function SheetBody({ find }: { find: RegExp[] }) {
  return (
    <div aria-hidden="true">
      <i className="scan" />
      <p className="sheet-head">Summary</p>
      <p>
        <Marked text={resume.summary} find={find} />
      </p>

      <p className="sheet-head">Work experience</p>
      <Entries entries={resume.work} find={find} />

      <p className="sheet-head">Skills</p>
      {resume.skills.map(([area, items]) => (
        <p key={area} className="sheet-skill">
          <b>{area}</b>
          <span>
            <Marked text={items} find={find} />
          </span>
        </p>
      ))}

      <p className="sheet-head">Projects</p>
      <Entries entries={resume.projects} find={find} />

      <p className="sheet-head">Education</p>
      <Entries entries={resume.education} find={find} />

      <p className="sheet-head">Certifications</p>
      <ul>
        {resume.certifications.map((item) => (
          <li key={item}>
            <Marked text={item} find={find} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function CvCheck({ pdf, linkedin, portfolio }: { pdf: string; linkedin: string; portfolio: string }) {
  const [skill, setSkill] = useState<string | null>(quickSkills[0]);
  const [post, setPost] = useState("");
  const [job, setJob] = useState<JobResult | null>(null);

  const askFor = (name: string) => {
    setSkill(name);
    setJob(null);
  };

  const checkText = (text: string) => {
    setSkill(null);
    if (!text.trim()) return setJob("empty");
    const asked = termsIn(text);
    if (asked.length === 0) return setJob("none");
    setJob({
      listed: asked.filter((term) => countOf(term) > 0),
      missing: asked.filter((term) => countOf(term) === 0),
    });
  };

  const checkJob = (event: React.FormEvent) => {
    event.preventDefault();
    checkText(post);
  };

  const step = useRef(0);
  const controls = useAutoplay(() => {
    // Leave a job post the visitor pasted, and its result, alone.
    if (post.trim() && post !== sampleJob) return;
    const n = step.current % (quickSkills.length + 2);
    step.current += 1;
    if (n < quickSkills.length) {
      setPost("");
      setJob(null);
      setSkill(quickSkills[n]);
      return;
    }
    if (n === quickSkills.length) {
      setPost(sampleJob);
      checkText(sampleJob);
      return;
    }
    setPost("");
    setJob(null);
    setSkill(quickSkills[0]);
  }, 2800);

  const result = job && typeof job === "object" ? job : null;
  const shown = skill ? [named(skill)] : (result?.listed ?? []);
  const count = skill ? countOf(named(skill)) : 0;

  return (
    <>
      <div className="cv-controls" ref={controls}>
        <p className="label" id="skill-label">
          Ask for a skill:
        </p>
        <div className="row" role="group" aria-labelledby="skill-label">
          {quickSkills.map((name) => (
            <button
              key={name}
              type="button"
              className="chip solid"
              aria-pressed={skill === name}
              onClick={() => askFor(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <p className="cv-answer" role="status">
          {skill && (
            <>
              <strong key={skill} className={count ? "tag bad" : "tag"}>{count ? "Found" : "Not found"}</strong>{" "}
              {count === 0
                ? "It isn’t on my résumé."
                : `It’s on my résumé ${count === 1 ? "once" : `${count} times`}.`}
            </>
          )}
        </p>

        <form onSubmit={checkJob}>
          <label className="label" htmlFor="job-post">
            Or paste a job post:
          </label>
          <textarea id="job-post" rows={4} value={post} onChange={(event) => setPost(event.target.value)} />
          <p className="note">The text stays in your browser.</p>
          <button type="submit" className="button">
            Check this job
          </button>
        </form>

        <div className="cv-job">
          <p role="status">
            {job === "empty" && "Paste a job post first."}
            {job === "none" && "I couldn’t spot any skills in that text."}
            {result && (
              <>
                <strong className="tag bad">Checked</strong> {result.listed.length} on my résumé,{" "}
                {result.missing.length} not.
              </>
            )}
          </p>
          {result && (
            <>
              <dl>
                {result.listed.length > 0 && (
                  <div>
                    <dt>On my résumé</dt>
                    <dd>{result.listed.map(({ name }) => name).join(", ")}</dd>
                  </div>
                )}
                {result.missing.length > 0 && (
                  <div>
                    <dt>Not on it</dt>
                    <dd>{result.missing.map(({ name }) => name).join(", ")}</dd>
                  </div>
                )}
              </dl>
              <p className="note">It looks for {terms.length} common skills and ignores the rest.</p>
            </>
          )}
        </div>
      </div>

      <div className="sheet-link">
        <a className="sheet-open" href={pdf} target="_blank" rel="noopener" aria-label="Open my résumé (PDF, new tab)" />
        <div className="sheet">
          <p className="sheet-name">{resume.name}</p>
          <p className="sheet-role">{resume.role}</p>
          <p className="sheet-contact">
            {resume.contact} |{" "}
            <a href={linkedin} target="_blank" rel="noopener">
              LinkedIn
            </a>{" "}
            |{" "}
            <a href={portfolio} target="_blank" rel="noopener">
              Portfolio
            </a>
          </p>
          <SheetBody key={shown.map(({ name }) => name).join()} find={shown.map(({ find }) => find)} />
        </div>
      </div>
    </>
  );
}

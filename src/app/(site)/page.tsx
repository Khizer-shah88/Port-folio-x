import Image from "next/image";
import Link from "next/link";

import { baseURL } from "@/app/resources";
import { certifications, experience, moreProjects, profile, skills } from "@/app/resources/site";
import { BurgerDemo } from "@/components/site/BurgerDemo";
import { CopyEmail } from "@/components/site/CopyEmail";
import { CvCheck } from "@/components/site/CvCheck";
import { DevMateDemo } from "@/components/site/DevMateDemo";
import { DriveDemo } from "@/components/site/DriveDemo";
import { EmailLink } from "@/components/site/EmailLink";
import { FuelDemo } from "@/components/site/FuelDemo";
import { HeroLines } from "@/components/site/HeroLines";
import { MaxPayDemo } from "@/components/site/MaxPayDemo";
import { ScrollMotion } from "@/components/site/ScrollMotion";
import { Web3Demo } from "@/components/site/Web3Demo";

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: `https://${baseURL}`,
  image: `https://${baseURL}${profile.photo}`,
  jobTitle: profile.role,
  email: profile.email,
  address: { "@type": "PostalAddress", addressLocality: "Lahore", addressCountry: "PK" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "The Islamia University of Bahawalpur" },
  sameAs: [profile.github, profile.linkedin],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <ScrollMotion />
      <a className="skip" href="#projects">
        Skip to projects
      </a>

      <header className="hero">
        <HeroLines />
        <nav className="wrap" aria-label="Main">
          <a href="#projects">Projects</a>
          <a href="#experience">Experience</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
        <div className="wrap hero-title">
          <h1>
            <span>{profile.firstName}</span> <span>{profile.lastName}</span>
          </h1>
          <div className="hero-intro">
            <p>{profile.intro}</p>
            <div className="row">
              <a className="button" href={profile.resume} target="_blank" rel="noopener">
                Résumé
              </a>
              <EmailLink className="button quiet" email={profile.email}>
                Email me
              </EmailLink>
            </div>
          </div>
        </div>
      </header>

      <main>
        <h2 className="wrap lead" id="projects">
          Projects you can try
        </h2>

        <article className="wrap project devmate" id="devmate">
          <h3>DevMate</h3>
          <div className="tell">
            <p>My AI DevOps platform writes a repository’s deployment files, then checks them before they’re used.</p>
            <p className="stack">Next.js, OpenAI, Docker, GitHub Actions, AWS</p>
          </div>
          <DevMateDemo />
          <details>
            <summary>How DevMate works</summary>
            <div className="columns">
              <div>
                <h4>It reads the repository first</h4>
                <p>
                  DevMate detects the framework, dependencies and deployment target, so the Dockerfile, Nginx config and
                  GitHub Actions workflow fit the project.
                </p>
              </div>
              <div>
                <h4>It doesn’t trust the model</h4>
                <p>
                  Generated files go through validation and a sandboxed test run before anything touches a live
                  environment. Failed output is retried.
                </p>
              </div>
              <div>
                <h4>It deploys to AWS</h4>
                <p>
                  Teams connect GitHub, then manage their EC2 deployments from a subscription dashboard.{" "}
                  <Link href="/work/ai-devops-saas">Read the case study</Link> or{" "}
                  <a href="https://github.com/Khizer-shah88/Ai-Devops-OpsMate-SaaS">see the code</a>.
                </p>
              </div>
            </div>
          </details>
        </article>

        <section className="tint">
          <article className="wrap project fuel" id="fuel">
            <h3>Fuel Monitor</h3>
            <FuelDemo />
            <div className="tell">
              <p>I built the device firmware and backend that record every litre at a fuel pump, even when the link drops.</p>
              <p className="stack">ESP8266, NestJS, Prisma, PostgreSQL</p>
              <p>
                <a href="https://github.com/Khizer-shah88/Fuel_analyser">Code on GitHub</a>
              </p>
            </div>
            <details>
              <summary>How Fuel Monitor works</summary>
              <div className="columns">
                <div>
                  <h4>From nozzle to dashboard</h4>
                  <p>
                    Arduino sensors pass readings to an ESP8266 over a serial link. It sends them to NestJS, and the
                    dashboard updates over WebSockets.
                  </p>
                </div>
                <div>
                  <h4>A queue on the device</h4>
                  <p>Sensors fire in bursts, so the firmware queues readings and reconnects by itself after a drop.</p>
                </div>
                <div>
                  <h4>Saving in bulk</h4>
                  <p>
                    The backend inserts readings in batches, which keeps up with several nozzles at once.{" "}
                    <Link href="/work/iot-fuel-monitoring">Read the case study</Link>.
                  </p>
                </div>
              </div>
            </details>
          </article>
        </section>

        <section className="dark">
          <article className="wrap project web3" id="token-swap">
            <h3>Token Swap</h3>
            <div className="tell">
              <p>My Solidity contract generates a token, KHZ, and swaps it for ETH. Send a transaction and watch the gas fee.</p>
              <p className="stack">Solidity, Ethereum, Remix IDE</p>
              <p>
                <Link href="/work/solidity-token-swap">See the whole contract</Link>
              </p>
            </div>
            <Image
              className="web3-banner"
              src="/images/projects/token-swap/cover.webp"
              alt="Solidity code for a token swap beside an ETH coin turning into a KHZ coin"
              width={1600}
              height={900}
              sizes="(max-width: 960px) 100vw, 58vw"
            />
            <Web3Demo />
            <details>
              <summary>How Token Swap works</summary>
              <div className="columns">
                <div>
                  <h4>The pool sets the price</h4>
                  <p>
                    The contract holds ETH and KHZ. Buying KHZ leaves less of it in the pool, so the next one costs a
                    little more. Each swap pays a 0.3% fee.
                  </p>
                </div>
                <div>
                  <h4>Gas, turned into money</h4>
                  <p>
                    Gas used times the gas price gives the fee in gwei, and a billion gwei is one ETH. The gas figures
                    come from running this contract in a local EVM.
                  </p>
                </div>
                <div>
                  <h4>It all happens, or none of it</h4>
                  <p>
                    If the price moves too far or the wallet is short, the contract undoes the swap. Only the owner can
                    generate new tokens.
                  </p>
                </div>
              </div>
            </details>
          </article>
        </section>

        <article className="wrap project burger" id="burgerbite">
          <h3>BurgerBite</h3>
          <div className="tell">
            <p>When the kitchen updates an order on my food delivery platform, the customer sees it straight away.</p>
            <p className="stack">Next.js, Node.js, MongoDB, AWS</p>
          </div>
          <BurgerDemo />
          <details>
            <summary>How BurgerBite works</summary>
            <div className="columns">
              <div>
                <h4>Separate services</h4>
                <p>
                  Login, orders, menus and notifications run as separate Docker containers on AWS EC2, so a busy one can
                  scale alone. Response time improved by 40%.
                </p>
              </div>
              <div>
                <h4>Live updates</h4>
                <p>Each change of status is pushed over a WebSocket, so the customer never has to refresh.</p>
              </div>
              <div>
                <h4>Three kinds of user</h4>
                <p>
                  Customers, admins and riders each get their own permissions.{" "}
                  <Link href="/work/burgerbite-food-delivery">Read the case study</Link>.
                </p>
              </div>
            </div>
          </details>
        </article>

        <section className="tint">
          <article className="wrap project maxpay" id="maxpayads">
            <h3>MaxPayAds</h3>
            <MaxPayDemo />
            <div className="tell">
              <p>My ad network records a click, checks it for fraud, prices it by country and credits the publisher.</p>
              <p className="stack">FastAPI, MongoDB, Redis, RabbitMQ, Next.js</p>
              <p>
                <a href="https://github.com/Khizer-shah88/maxpayads">Code on GitHub</a>
              </p>
            </div>
            <details>
              <summary>How MaxPayAds works</summary>
              <div className="columns">
                <div>
                  <h4>The click never waits</h4>
                  <p>
                    A click is logged and the visitor is redirected first. The heavier work, model scoring and
                    earnings, runs behind it on a RabbitMQ queue.
                  </p>
                </div>
                <div>
                  <h4>Rules first, then a model</h4>
                  <p>
                    Bot user-agents, datacenter IPs, rate limits and duplicate clicks are caught by rules, then an
                    Isolation Forest model scores whatever is left.
                  </p>
                </div>
                <div>
                  <h4>Priced by country</h4>
                  <p>
                    A CPC table sets each click’s value, from $0.10 in the US to $0.02 in Pakistan. A new publisher
                    keeps the full rate unless an admin sets a custom share.
                  </p>
                </div>
              </div>
            </details>
          </article>
        </section>

        <section className="dark">
          <article className="wrap project drive" id="drive-hub">
            <h3>Drive Hub</h3>
            <DriveDemo />
            <div className="tell">
              <p>My car rental app finds cars near you, and a booked car disappears for everyone else.</p>
              <p className="stack">React Native, Firebase, Redux, Google Maps</p>
              <p>
                <a href="https://github.com/Khizer-shah88/Drive-Hub">Code on GitHub</a>
              </p>
            </div>
            <details>
              <summary>How Drive Hub works</summary>
              <div className="columns">
                <div>
                  <h4>One codebase, two platforms</h4>
                  <p>The same React Native app runs on iOS and Android, with Redux holding each booking in progress.</p>
                </div>
                <div>
                  <h4>Everyone sees the same cars</h4>
                  <p>Firebase syncs availability to every phone, and its listeners are set up to avoid double bookings.</p>
                </div>
                <div>
                  <h4>A map that stays quick</h4>
                  <p>
                    Nearby pins are grouped together, so a crowded area still scrolls smoothly.{" "}
                    <Link href="/work/drivehub-car-rental">Read the case study</Link>.
                  </p>
                </div>
              </div>
            </details>
          </article>
        </section>

        <article className="wrap project cv" id="cv-check">
          <h3>CV Check</h3>
          <div className="tell">
            <p>Ask for a skill or paste a job post, and see where it appears on my résumé.</p>
            <p className="stack">Next.js, React, TypeScript</p>
          </div>
          <CvCheck pdf={profile.resume} linkedin={profile.linkedin} portfolio={`https://${baseURL}`} />
          <details>
            <summary>How CV Check works</summary>
            <div className="columns two">
              <div>
                <h4>It searches the real text</h4>
                <p>
                  The résumé here is text, not a picture. Every answer comes from searching it, so a skill only counts if
                  it’s written there.
                </p>
              </div>
              <div>
                <h4>It knows the different spellings</h4>
                <p>
                  “Postgres” finds PostgreSQL and “K8s” finds Kubernetes, while “React Native” isn’t mistaken for React.
                </p>
              </div>
            </div>
          </details>
        </article>

        <section className="wrap band" aria-labelledby="more">
          <h2 id="more">More projects</h2>
          <div className="more">
            {moreProjects.map((project) => (
              <details key={project.name}>
                <summary>
                  <span className="more-name">{project.name}</span>
                  <span>{project.line}</span>
                </summary>
                <div className="more-body">
                  <p>{project.body}</p>
                  <p className="stack">{project.stack}</p>
                  {project.links.length > 0 && (
                    <p className="row">
                      {project.links.map((link) => (
                        <a key={link.href} href={link.href}>
                          {link.label}
                        </a>
                      ))}
                    </p>
                  )}
                </div>
              </details>
            ))}
          </div>
        </section>

        <section className="wrap band" aria-labelledby="skills">
          <h2 id="skills">What I work with</h2>
          <dl className="ruled">
            {skills.map(({ area, items }) => (
              <div key={area}>
                <dt>{area}</dt>
                <dd>{items}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="wrap band" aria-labelledby="experience">
          <h2 id="experience">Experience</h2>
          <ol className="jobs">
            {experience.map((job) => (
              <li key={job.company}>
                <p>
                  {job.when && <span>{job.when}</span>}
                  <span>{job.where}</span>
                </p>
                <h3>{job.company}</h3>
                <div>
                  <h4>{job.role}</h4>
                  <p>{job.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="tint" aria-labelledby="about">
          <div className="wrap about">
            <figure className="about-photo">
              <Image
                src={profile.photo}
                alt="Khizer Shah in a navy suit and tie"
                width={1000}
                height={1000}
                sizes="(max-width: 700px) 110vw, 31rem"
              />
            </figure>
            <div>
              <h2 id="about">About</h2>
              <p className="about-text">
                I’m Khizer, a software engineer in Lahore, Pakistan. I studied computer science at IUB from 2023 to
                2027.
              </p>
              <h3>Certificates</h3>
              <ul>
                {certifications.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer className="dark contact">
        <div className="wrap">
          <h2 id="contact">Get in touch</h2>
          <EmailLink className="email" email={profile.email}>
            {profile.email.split("@")[0]}
            <wbr />@{profile.email.split("@")[1]}
          </EmailLink>
          <ul>
            <li>
              <CopyEmail email={profile.email} />
            </li>
            <li>
              <a href={`mailto:${profile.email}`}>Open email app</a>
            </li>
            <li>
              <a href={profile.github}>GitHub</a>
            </li>
            <li>
              <a href={profile.linkedin}>LinkedIn</a>
            </li>
            <li>
              <a href={profile.resume} target="_blank" rel="noopener">
                Résumé
              </a>
            </li>
          </ul>
          <p>© {new Date().getFullYear()} {profile.name}</p>
        </div>
      </footer>
    </>
  );
}

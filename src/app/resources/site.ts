// Everything the main site says about you lives here.
// Source: resume.pdf (public/resume.pdf). Keep the two in step.

export const profile = {
  firstName: "Khizer",
  lastName: "Shah",
  name: "Khizer Shah",
  role: "Software Engineer",
  intro:
    "Full-stack software engineer in Lahore, working across AI, cloud and connected devices.",
  email: "khizershah493@gmail.com",
  github: "https://github.com/Khizer-shah88",
  linkedin: "https://www.linkedin.com/in/khizer-shah-418744355/",
  resume: "/resume.pdf",
  photo: "/images/khizer.webp",
};

export const moreProjects = [
  {
    name: "Web3 smart contracts",
    line: "Token generation, token swaps and USDT.",
    stack: "Solidity, Remix IDE, Ethereum, USDT",
    body: "I wrote Solidity smart contracts for a client in Remix, the Ethereum IDE. The work covered generating tokens, working with USDT (Tether), token swaps, and converting gas amounts into ETH fees.",
    links: [],
  },
  {
    name: "Vega Navigator",
    line: "A career guidance platform for exploring career paths.",
    stack: "Laravel, Next.js, MySQL, Azure",
    body: "I contributed features to Vega, which helps people make informed decisions about their careers. The work spans a Laravel backend and a Next.js front end, running on Microsoft Azure.",
    links: [],
  },
  {
    name: "Developer Hub",
    line: "An agency website with services, case studies and booking.",
    stack: "Next.js, Tailwind CSS, Vercel",
    body: "I delivered the agency’s production site, from service pages to appointment booking. Search optimisation improved its organic visibility by 60% in three months.",
    links: [
      { label: "Visit the live site", href: "https://developershub-agency-frontend-7exw.vercel.app/" },
      { label: "Case study", href: "/work/developershub-agency" },
    ],
  },
  {
    name: "Client projects",
    line: "Restaurant ordering, a business landing page and WhatsApp bots.",
    stack: "React, Next.js, WhatsApp Business API",
    body: "I built an ordering system with a staff dashboard for i-Rabian Kabab, a landing page for Quetta Chemical Services, and WhatsApp bots that answer customers and send order updates.",
    links: [{ label: "Case study", href: "/work/commercial-client-projects" }],
  },
];

export const skills = [
  { area: "Frontend", items: "TypeScript, React, Next.js, React Native, Tailwind CSS, shadcn/ui" },
  {
    area: "Backend and data",
    items: "Laravel, Node.js, Express, NestJS, PostgreSQL, MongoDB, Prisma, Firebase",
  },
  { area: "AI", items: "OpenAI API, GPT, prompt engineering, AI agents, voice AI" },
  {
    area: "Cloud and DevOps",
    items: "AWS (EC2, S3, Lambda), Docker, Kubernetes, Nginx, GitHub Actions, Prometheus, Grafana",
  },
  {
    area: "APIs and hardware",
    items: "REST, JWT, OAuth2, webhooks, ESP8266, Arduino",
  },
  { area: "Web3", items: "Solidity, Remix IDE, Ethereum, smart contracts, token generation, token swaps, gas conversion" },
];

export const experience = [
  {
    when: "",
    where: "Lahore / USA",
    company: "TABSGI",
    role: "Software Engineer",
    body: "Web applications, REST APIs and cloud deployments for US-based business solutions, with AI tooling to automate the team’s workflows.",
  },
  {
    when: "April to June 2026",
    where: "Islamabad",
    company: "OGDCL",
    role: "Backend Developer",
    body: "Optimised Oracle Database queries, fixed the slow pages they were causing, and maintained the medical management system.",
  },
  {
    when: "March to April 2026",
    where: "Islamabad",
    company: "DevelopersHub Corporation",
    role: "Full Stack Developer",
    body: "Built and deployed a software agency platform with Next.js, NestJS, PostgreSQL and Docker, including its APIs and authentication.",
  },
];

export const certifications = [
  "Docker Foundations Professional Certificate, Docker, Inc.",
  "Google Prompting Essentials, Google",
  "Training completion certificate, OGDCL",
];

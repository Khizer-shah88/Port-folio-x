// The text of public/resume.pdf, shown and searched in the CV Check section.
// After changing it, run `npm run resume` to rebuild the PDF.

export type ResumeEntry = {
  title: string;
  role?: string;
  aside?: string[];
  points: string[];
};

export const resume = {
  name: "Khizer Shah",
  role: "Software Engineer",
  contact: "khizershah493@gmail.com | +92 317 3555632 | Lahore, Pakistan",
  summary:
    "Software Engineer with 2+ years of experience building scalable web applications, cloud infrastructure, and AI-powered solutions. Skilled in PHP Laravel, Next.js, React, NestJS, Node.js, Docker, AWS, and CI/CD, with hands-on experience integrating LLMs (OpenAI API, GPT), and automating DevOps workflows with generative AI. Experienced in REST API design, containerized deployments, and database and application performance optimization. Also works in Web3, writing Solidity smart contracts for token generation and swaps.",
  work: [
    {
      title: "TABSGI Trans Atlantic Business Solutions (TGI)",
      role: "Software Engineer",
      aside: ["Lahore / USA"],
      points: [
        "Design, develop, and maintain scalable web applications and REST APIs for U.S.-based business solutions.",
        "Collaborate with cross-functional teams to deliver reliable, production-ready software and cloud deployments.",
        "Apply AI and LLM-based tooling to automate workflows and improve engineering productivity.",
      ],
    },
    {
      title: "OGDCL (Oil & Gas Development Company Limited)",
      role: "Backend Developer",
      aside: ["Islamabad, Pakistan", "April 2026 – June 2026"],
      points: [
        "Optimized Oracle Database queries, significantly improving data retrieval performance.",
        "Resolved frontend performance issues caused by slow database operations from Backend.",
        "Debugged and maintained the medical management system.",
        "Collaborated with the development team to deliver performance improvements and bug fixes.",
      ],
    },
    {
      title: "DevelopersHub Corporation",
      role: "Full Stack Developer",
      aside: ["Islamabad, Pakistan", "March 2026 – April 2026"],
      points: [
        "Developed and deployed a full-stack software agency platform using Next.js, NestJS, PostgreSQL, and Docker.",
        "Built REST APIs, responsive UI, and authentication features.",
      ],
    },
  ] as ResumeEntry[],
  skills: [
    ["Frontend", "TypeScript, React.js, Next.js, React Native, Tailwind CSS, ShadCN, UI/UX"],
    [
      "Backend & Database",
      "PHP Laravel, Node.js, Express.js, NestJS, MongoDB, PostgreSQL, Prisma ORM, Firebase (Firestore, Realtime)",
    ],
    [
      "AI & LLM",
      "OpenAI API, GPT, LLM Integration, Prompt Engineering, Generative AI, AI Agents, Voice AI (Agents, AI Driven Automation)",
    ],
    [
      "Cloud & DevOps",
      "AWS (EC2, S3, Lambda), Docker, Kubernetes, Linux, Nginx, CI/CD, GitHub Actions, Prometheus, Grafana",
    ],
    ["Web3", "Solidity, Remix IDE, Ethereum, Smart Contracts, Token Generation, Token Swaps, Gas Conversion"],
    ["APIs, Auth & Tools", "REST API, JWT, OAuth2, Webhooks, ESP8266, Arduino, Serial Communication, Git"],
  ] as [string, string][],
  projects: [
    {
      title: "Vega Navigator Career Guidance Platform",
      points: [
        "Contributed to Vega, a career guidance platform that helps users explore career paths and make informed decisions.",
        "Developed scalable, high-performance, and user-friendly features using Laravel, Next.js, and MySQL on Microsoft Azure.",
      ],
    },
    {
      title: "AI DevOps SaaS Platform (DevMate)",
      points: [
        "Built AI-powered CI/CD and cloud automation SaaS using Next.js, OpenAI, GitHub OAuth, Docker, GitHub Actions, and AWS.",
        "Built subscription dashboard for AWS EC2 deployment.",
      ],
    },
    {
      title: "Web3 Smart Contracts",
      aside: ["Solidity, Remix IDE, Ethereum, USDT"],
      points: [
        "Developed Solidity smart contracts in Remix for a client, covering token generation and work with USDT (Tether).",
        "Worked on token swaps and converted gas amounts between gwei and ETH to work out transaction fees.",
      ],
    },
    {
      title: "IoT Fuel Monitoring",
      aside: ["ESP8266, NestJS, Prisma, PostgreSQL"],
      points: [
        "Developed end-to-end IoT system for real-time fuel nozzle monitoring across multiple stations.",
        "Built high-concurrency NestJS backend processing sensor events.",
      ],
    },
    {
      title: "Developer Hub Digital Agency",
      aside: ["Next.js, Tailwind CSS, Vercel"],
      points: [
        "Delivered production-ready agency platform with SEO optimization, improving organic visibility by 60% in 3 months.",
      ],
    },
    {
      title: "Drive Hub Car Rental App",
      aside: ["React Native, Firebase, Redux, Google Maps API"],
      points: ["Built cross-platform mobile app with real-time booking; integrated Firebase auth."],
    },
    {
      title: "BurgerBite Food Delivery",
      aside: ["Next.js, MongoDB, Node.js, AWS"],
      points: [
        "Developed scalable food delivery ecosystem with microservices on AWS EC2/Docker, improving response time by 40%.",
      ],
    },
  ] as ResumeEntry[],
  education: [
    {
      title: "Bachelor of Science in Software Engineering, The Islamia University of Bahawalpur",
      aside: ["2022 – 2026"],
      points: [
        "Coursework: Data Structures & Algorithms, DBMS, Software Architecture, Cloud Computing, DevOps",
        "Additional: Arfa Kareem Software Park, Lahore",
      ],
    },
  ] as ResumeEntry[],
  certifications: [
    "Docker Foundations Professional Certificate, Docker, Inc.",
    "Google Prompting Essentials, Google AI (Prompt Engineering, Generative AI, LLM Interaction)",
    "OGDCL Training Completion Certificate (DBMS optimization, Data Rendering)",
  ],
};

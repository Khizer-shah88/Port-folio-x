// Skills CV Check can recognise. Whether one counts as "on my résumé" is worked out
// from the résumé's text, so this list never needs to say.

export type Term = { name: string; find: RegExp };

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");

/** Whole-word match for a plain name, ignoring case. */
const word = (name: string): Term => ({
  name,
  find: new RegExp(`(?<![\\w])${escape(name)}(?![\\w+#])`, "gi"),
});

/** For names that need their own pattern: spelling variants, or everyday words such as "Go". */
const custom = (name: string, find: RegExp): Term => ({ name, find });

export const terms: Term[] = [
  // Languages
  ...["TypeScript", "JavaScript", "Python", "Java", "PHP", "Kotlin", "Haskell", "Scala", "Solidity", "SQL"].map(word),
  custom("Go", /\bGolang\b|\bGo\b(?=\s*(?:[,/);.]|$|(?:is|or|developer|engineer|programming)\b))/g),
  custom("Rust", /\bRust\b/g),
  custom("Ruby", /\bRuby\b/g),
  custom("Swift", /\bSwift\b/g),
  custom("C++", /\bC\+\+/gi),
  custom("C#", /\bC#/gi),
  custom(".NET", /\.NET\b/g),
  custom("HTML", /\bHTML5?\b/gi),
  custom("CSS", /(?<!Tailwind )\bCSS3?\b/gi),

  // Front end and mobile
  custom("React", /\bReact(?:\.?js)?\b(?![\s-]Native)/gi),
  custom("React Native", /\bReact[\s-]Native\b/gi),
  custom("Next.js", /\bNext\.?js\b/gi),
  custom("Tailwind CSS", /\bTailwind(?:\s?CSS)?\b/gi),
  custom("shadcn/ui", /\bshadcn(?:\/ui)?\b/gi),
  custom("Vue", /\bVue(?:\.?js)?\b/gi),
  custom("Angular", /\bAngular(?:JS)?\b/gi),
  custom("Svelte", /\bSvelte(?:Kit)?\b/gi),
  ...["Redux", "Flutter", "UI/UX", "Figma", "WordPress", "Google Maps"].map(word),

  // Back end
  custom("Node.js", /\bNode(?:\.?js)\b|\bNode\b(?=\s*(?:[,/);.]|$|and\b|or\b))/g),
  custom("Express", /\bExpress(?:\.?js)?\b/g),
  custom("NestJS", /\bNest\.?js\b/gi),
  custom("Spring Boot", /\bSpring Boot\b/gi),
  custom("REST APIs", /\bREST(?:ful)?\b(?:\sAPIs?\b)?/g),
  custom("Webhooks", /\bwebhooks?\b/gi),
  custom("WebSockets", /\bweb\s?sockets?\b/gi),
  custom("Microservices", /\bmicro-?services?\b/gi),
  custom("OAuth", /\bOAuth(?:\s?2(?:\.0)?)?(?!\w)/gi),
  ...["Laravel", "Django", "Flask", "FastAPI", "GraphQL", "gRPC", "JWT"].map(word),

  // Data
  custom("PostgreSQL", /\bPostgres(?:QL)?\b/gi),
  custom("MongoDB", /\bMongo(?:DB)?\b/gi),
  custom("Oracle Database", /\bOracle\b(?:\s(?:Database|DB)\b)?/g),
  ...["MySQL", "Prisma", "Firebase", "Supabase", "Redis", "Kafka", "RabbitMQ", "Elasticsearch", "DynamoDB"].map(word),
  ...["Snowflake", "Databricks", "PySpark", "Power BI"].map(word),

  // AI
  custom("LLMs", /\bLLMs?\b/g),
  custom("OpenAI API", /\bOpenAI\b(?:\sAPIs?\b)?/gi),
  custom("GPT", /\bGPT(?:-?4o)?\b/gi),
  custom("Prompt engineering", /\bprompt engineering\b/gi),
  custom("Generative AI", /\b(?:generative|gen)[\s-]?AI\b/gi),
  custom("AI agents", /\bAI agents?\b/gi),
  custom("RAG", /\bRAG\b/g),
  ...["Voice AI", "LangChain", "PyTorch", "TensorFlow"].map(word),

  // Cloud and DevOps
  custom("AWS", /\bAWS\b|\bAmazon Web Services\b/g),
  custom("Google Cloud", /\bGCP\b|\bGoogle Cloud\b/gi),
  custom("Kubernetes", /\bKubernetes\b|\bK8s\b/gi),
  custom("CI/CD", /\bCI\s?\/\s?CD\b/gi),
  ...["EC2", "S3", "Azure", "Docker", "Linux", "Nginx", "GitHub Actions", "Git", "Vercel"].map(word),
  ...["Prometheus", "Grafana", "Terraform", "Ansible", "Jenkins"].map(word),
  custom("Lambda", /\bLambda\b/g),

  // Hardware and web3
  ...["ESP8266", "Arduino", "IoT", "Web3", "SEO", "Ethereum", "Remix IDE", "Hardhat", "Foundry"].map(word),
  custom("Smart contracts", /\bsmart[\s-]contracts?\b/gi),
  custom("Token swaps", /\btoken[\s-]swap(?:s|ping)?\b/gi),
  custom("ERC-20", /\bERC-?20\b/gi),
  custom("USDT", /\bUSDT\b|\bTether\b/gi),
];

export type Range = [start: number, end: number];

/** Where the terms appear in the text, in order, with overlaps joined. */
export function rangesOf(text: string, find: RegExp[]): Range[] {
  const found = find
    .flatMap((pattern) => Array.from(text.matchAll(pattern), (m): Range => [m.index!, m.index! + m[0].length]))
    .sort((a, b) => a[0] - b[0]);

  const joined: Range[] = [];
  for (const [start, end] of found) {
    const last = joined[joined.length - 1];
    if (last && start < last[1]) last[1] = Math.max(last[1], end);
    else joined.push([start, end]);
  }
  return joined;
}

export const termsIn = (text: string) => terms.filter(({ find }) => rangesOf(text, [find]).length > 0);

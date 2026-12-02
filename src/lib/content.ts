/**
 * Single source of truth for every fact on the site. Sections and the
 * terminal both read from here, so a correction only has to happen once.
 * Nothing in this file is a measured benchmark; placeholders are explicit.
 */

export const profile = {
  name: "Manne Rithvik",
  short: "Rithvik",
  role: "Machine Learning Engineer / AI Systems Engineer",
  tagline: "Engineering intelligence beyond the model.",
  intro:
    "I build intelligent systems at the intersection of machine learning, systems engineering, and applied AI.",
  statement:
    "I don't just want to use intelligent systems. I want to understand how they work, optimize them, and build what comes next.",
  focus: ["ML Systems", "AI Infrastructure", "Applied AI"],
  email: "mannerithvik708@gmail.com",
  github: { user: "rithvik-708", url: "https://github.com/rithvik-708" },
  linkedin: { user: "manne-rithvik", url: "https://www.linkedin.com/in/manne-rithvik/" },
  location: "IIT Hyderabad, India",
  resume: "/resume.pdf",
} as const;

export const education = {
  institution: "Indian Institute of Technology Hyderabad",
  short: "IIT Hyderabad",
  degree: "B.Tech, Engineering Science",
  specialization: "Mathematics and Computing",
  graduation: "2027",
} as const;

export const about = [
  "I study Engineering Science at IIT Hyderabad, specialising in Mathematics and Computing. Most of my time goes into the space where machine learning meets systems programming.",
  "Training a model is only part of the work. What keeps pulling me in is everything underneath it: how weights get from disk into memory, how attention runs on a CPU without wasting cycles, how data reaches a model in real time, and how requests get routed across models and providers.",
  "I like taking an idea from a paper, such as grouped-query attention or rotary embeddings, and turning it into code that runs. My current interests are efficient LLM inference, LLM routing, AI systems engineering and agentic systems.",
];

export type Experience = {
  id: string;
  role: string;
  org: string;
  start: string;
  end: string;
  startISO: string;
  endISO: string;
  location: string;
  summary: string;
  points: string[];
  focus: string[];
};

export const experience: Experience[] = [
  {
    id: "corelax",
    role: "Software Engineer",
    org: "Corelax JP",
    start: "Dec 2025",
    end: "Mar 2026",
    startISO: "2025-12",
    endISO: "2026-03",
    location: "Japan · Remote / On-site",
    summary:
      "Built the ML infrastructure behind a real-time recommendation system driven by physiological data.",
    points: [
      "Architected an end-to-end ML data pipeline that ingests physiological telemetry and feeds real-time recommendation models.",
      "Deployed GPU inference infrastructure on NVIDIA hardware, built for low-latency, high-throughput model serving.",
      "Designed a closed-loop recommendation engine that maps physiological data to edge-node availability to schedule treatments automatically.",
    ],
    focus: ["ML infrastructure", "Real-time data processing", "GPU inference", "Recommendation systems", "Edge computing"],
  },
  {
    id: "bluestock",
    role: "Machine Learning Engineer Intern",
    org: "BlueStock FinTech",
    start: "Mar 2024",
    end: "Jul 2024",
    startISO: "2024-03",
    endISO: "2024-07",
    location: "Hyderabad, India",
    summary:
      "Built the data layer for financial market analysis: ingestion, validation, features and caching.",
    points: [
      "Built an asynchronous Python pipeline that ingests and validates real-time financial market data from REST APIs.",
      "Optimised time-series feature engineering with NumPy and Pandas for large-scale historical market analysis.",
      "Containerised the analytics pipeline with Docker and added Redis caching to raise throughput and work within API rate limits.",
    ],
    focus: ["Financial data engineering", "Time-series analysis", "Python data pipelines", "Async processing", "Redis caching", "Docker"],
  },
];

export type Project = {
  id: "turbo" | "devsense" | "studygraph" | "carbon";
  code: string;
  name: string;
  title: string;
  category: string;
  positioning: string;
  stack: string[];
  problem: string;
  approach: string[];
  outcome: string[];
  /** Exact GitHub repo names to look for in the live API data (case-insensitive). */
  repoCandidates: string[];
  benchmarks?: { label: string; placeholder: string }[];
};

export const projects: Project[] = [
  {
    id: "turbo",
    code: "P/01",
    name: "Turbo.cpp",
    title: "High-Performance LLM Inference Engine",
    category: "Systems Engineering / AI Infrastructure",
    positioning: "A zero-dependency LLM inference engine, written from first principles in C++20.",
    stack: ["C++20", "POSIX", "OpenMP", "AVX2", "GGUF"],
    problem:
      "LLM inference is expensive in both compute and memory. On constrained hardware, how weights are loaded, how work is split across cores and how memory is managed decide whether a model runs well or at all.",
    approach: [
      "Zero-dependency inference engine in C++20",
      "Zero-copy GGUF weight loading with POSIX mmap()",
      "AVX2 SIMD instructions on the hot math paths",
      "OpenMP multithreading across cores",
      "Transformer decoder with Grouped Query Attention (GQA), Rotary Positional Embeddings (RoPE) and a dynamic KV cache",
    ],
    outcome: [
      "Model weights mapped straight from disk, with no copy step",
      "SIMD-accelerated computation",
      "Multithreaded inference",
      "Memory-efficient Transformer execution",
    ],
    repoCandidates: ["Turbo.cpp"],
    benchmarks: [
      { label: "Decode throughput", placeholder: "[ADD MEASURED TOKENS/SECOND BENCHMARK]" },
      { label: "Model load time", placeholder: "[ADD MEASURED LOAD TIME: mmap vs read()]" },
      { label: "Peak memory", placeholder: "[ADD MEASURED PEAK RSS]" },
    ],
  },
  {
    id: "devsense",
    code: "P/02",
    name: "DevSense CLI",
    title: "Developer Intelligence Agent",
    category: "Applied AI / Developer Tools",
    positioning: "A developer-focused AI CLI that reads your codebase and acts on it from the terminal.",
    stack: ["TypeScript", "Node.js", "LLM APIs"],
    problem:
      "Developers often have to understand unfamiliar codebases, find the project context that matters, and repeat the same kinds of code analysis.",
    approach: [
      "Developer-focused AI command-line interface",
      "Modular provider architecture that integrates multiple LLM providers",
      "Project context retrieval",
      "Tool-execution workflows for AI-assisted code analysis and development",
    ],
    outcome: [
      "Multi-provider LLM architecture",
      "Context-aware code analysis",
      "Agentic tool execution",
      "Developer workflow automation",
    ],
    repoCandidates: ["devsense.io", "devsense", "devsense-cli"],
  },
  {
    id: "studygraph",
    code: "P/03",
    name: "StudyGraph MCP",
    title: "Agent-Native Student Management Platform",
    category: "AI Agents / MCP Infrastructure",
    positioning: "A study management platform built from scratch for AI agents, with academic data exposed over MCP.",
    stack: ["TypeScript", "Model Context Protocol", "SQLite", "Drizzle ORM"],
    problem:
      "Student management systems are built for manual use, so AI agents have no structured way to read academic information or carry out useful workflows with it.",
    approach: [
      "Architected an agent-native study management platform from scratch",
      "TypeScript MCP server exposing syllabi, academic progress, study sessions and examination data",
      "Provider-agnostic LLM tool-calling layer for Anthropic and NVIDIA NIM",
      "Automated agent demonstrations with execution transcripts",
    ],
    outcome: [
      "Structured academic context exposed through MCP",
      "Provider-agnostic AI integrations",
      "Agent-accessible academic workflows",
      "Transparent tool execution",
    ],
    repoCandidates: ["studygraph", "studygraph-mcp", "StudyGraph.io"],
  },
  {
    id: "carbon",
    code: "P/04",
    name: "Carbon Coach",
    title: "AI Carbon Footprint Coach",
    category: "Applied AI / Sustainability",
    positioning: "AI-powered carbon footprint tracking with personalised insights and gamified community engagement.",
    stack: ["Next.js", "Supabase", "Tailwind CSS", "NVIDIA NIM API"],
    problem:
      "Most people have no clear picture of their own environmental impact, or of which everyday choices change it.",
    approach: [
      "Carbon footprint tracking platform built on Next.js and Supabase",
      "Personalised insights generated through the NVIDIA NIM API",
      "Gamified community engagement",
    ],
    outcome: ["Personalised AI insights on each user's footprint", "Community features that keep people engaged"],
    repoCandidates: ["carboncoach.io", "carbon-coach", "carboncoach"],
  },
];

export type Achievement = {
  id: string;
  rank: string;
  rankSup?: string;
  title: string;
  meta: string;
  description: string;
  stats: { label: string; value: string; count?: number; suffix?: string }[];
};

export const achievements: Achievement[] = [
  {
    id: "npci",
    rank: "1",
    rankSup: "st",
    title: "NPCI Development Hackathon",
    meta: "National level · 2024",
    description:
      "Built a cross-platform reward-points conversion app in Node.js and Dart, so points can move smoothly between stores.",
    stats: [
      { label: "Competing teams", value: "150", count: 150 },
      { label: "Prize", value: "₹1.5 lakh" },
    ],
  },
  {
    id: "odoo",
    rank: "Top 10",
    title: "IIT Madras Odoo Hackathon",
    meta: "National level · 2024",
    description:
      "Designed, built and deployed an end-to-end marketplace application with Next.js, MongoDB and WebSockets.",
    stats: [
      { label: "Competing teams", value: "800+", count: 800, suffix: "+" },
      { label: "Sprint", value: "36 h", count: 36, suffix: " h" },
    ],
  },
  {
    id: "codeforces",
    rank: "Specialist",
    title: "Codeforces",
    meta: "Competitive programming",
    description: "Specialist rating on Codeforces, built on data structures, algorithms and problem solving under time limits.",
    stats: [
      { label: "Rating title", value: "Specialist" },
      { label: "Focus", value: "DSA" },
    ],
  },
];

export const research = [
  {
    id: "inference",
    code: "M/01",
    title: "Efficient LLM Inference",
    points: [
      "Reducing the computational and memory overhead of LLM inference.",
      "Optimising model-serving infrastructure.",
    ],
    related: "Turbo.cpp",
  },
  {
    id: "routing",
    code: "M/02",
    title: "Dynamic LLM Routing",
    points: [
      "Routing between models based on cost, latency, quality and reliability.",
      "Building cost-efficient AI orchestration systems.",
    ],
    related: "Exploring",
  },
  {
    id: "systems",
    code: "M/03",
    title: "AI Systems Engineering",
    points: [
      "Bridging systems programming and machine learning.",
      "Running AI workloads efficiently on constrained hardware.",
    ],
    related: "Turbo.cpp · Corelax GPU serving",
  },
  {
    id: "agents",
    code: "M/04",
    title: "Agentic AI Systems",
    points: [
      "AI agents that interact with external tools and structured environments.",
      "Model Context Protocol and agent infrastructure.",
    ],
    related: "StudyGraph MCP · DevSense CLI",
  },
] as const;

export type SkillCategory = "programming" | "ml" | "ai" | "systems" | "backend";

export const skillCategories: { id: SkillCategory; label: string }[] = [
  { id: "programming", label: "Programming" },
  { id: "ml", label: "Machine Learning" },
  { id: "ai", label: "AI Infrastructure" },
  { id: "systems", label: "Systems Engineering" },
  { id: "backend", label: "Backend & Databases" },
];

export type Skill = { id: string; name: string; cat: SkillCategory; note: string; links?: string[] };

export const skills: Skill[] = [
  { id: "cpp", name: "C++", cat: "programming", note: "Systems language behind Turbo.cpp (C++20).", links: ["avx2", "openmp", "posix", "llminf"] },
  { id: "rust", name: "Rust", cat: "programming", note: "Memory-safe systems programming.", links: ["linux"] },
  { id: "python", name: "Python", cat: "programming", note: "ML work and async data pipelines.", links: ["pytorch", "numpy", "pandas", "sklearn", "flask"] },
  { id: "ts", name: "TypeScript", cat: "programming", note: "Agents, MCP servers and CLIs.", links: ["node", "mcp", "agents"] },
  { id: "sql", name: "SQL", cat: "programming", note: "Querying relational data.", links: ["postgres", "mysql"] },

  { id: "pytorch", name: "PyTorch", cat: "ml", note: "Deep learning framework.", links: ["transformers"] },
  { id: "sklearn", name: "Scikit-learn", cat: "ml", note: "Classical machine learning." },
  { id: "numpy", name: "NumPy", cat: "ml", note: "Vectorised numerics; time-series features at BlueStock.", links: ["pandas", "timeseries"] },
  { id: "pandas", name: "Pandas", cat: "ml", note: "Tabular and time-series data work.", links: ["timeseries"] },
  { id: "rl", name: "Reinforcement Learning", cat: "ml", note: "Learning from interaction and reward." },
  { id: "timeseries", name: "Time-Series Analysis", cat: "ml", note: "Historical market analysis at BlueStock.", links: ["redis"] },
  { id: "transformers", name: "Transformer Architectures", cat: "ml", note: "GQA, RoPE and KV caching, implemented in Turbo.cpp.", links: ["llminf"] },

  { id: "llminf", name: "LLM Inference", cat: "ai", note: "Running LLMs efficiently; the core of Turbo.cpp.", links: ["serving", "avx2"] },
  { id: "serving", name: "Model Serving", cat: "ai", note: "Low-latency serving at Corelax.", links: ["gpuinfra", "docker"] },
  { id: "gpuinfra", name: "NVIDIA GPU Infrastructure", cat: "ai", note: "GPU inference infrastructure deployed at Corelax.", links: ["gpu"] },
  { id: "llmapi", name: "LLM APIs", cat: "ai", note: "Multi-provider integrations in DevSense and StudyGraph.", links: ["agents"] },
  { id: "mcp", name: "MCP", cat: "ai", note: "Model Context Protocol server in StudyGraph.", links: ["agents"] },
  { id: "agents", name: "AI Agents", cat: "ai", note: "Tool-using agents in DevSense CLI and StudyGraph MCP." },

  { id: "linux", name: "Linux", cat: "systems", note: "Primary development environment.", links: ["posix", "docker"] },
  { id: "posix", name: "POSIX", cat: "systems", note: "mmap() zero-copy weight loading in Turbo.cpp." },
  { id: "openmp", name: "OpenMP", cat: "systems", note: "Multithreaded inference in Turbo.cpp.", links: ["avx2"] },
  { id: "avx2", name: "AVX2", cat: "systems", note: "SIMD kernels in Turbo.cpp." },
  { id: "gpu", name: "GPU Computing", cat: "systems", note: "Accelerated compute for model serving." },
  { id: "docker", name: "Docker", cat: "systems", note: "Containerised analytics pipeline at BlueStock.", links: ["redis"] },
  { id: "redis", name: "Redis", cat: "systems", note: "Caching to work within API rate limits at BlueStock." },

  { id: "node", name: "Node.js", cat: "backend", note: "Runtime for CLIs, servers and hackathon builds.", links: ["fastify", "rest", "graphql", "mongo"] },
  { id: "fastify", name: "Fastify", cat: "backend", note: "Fast Node.js web framework." },
  { id: "flask", name: "Flask", cat: "backend", note: "Python web framework." },
  { id: "graphql", name: "GraphQL", cat: "backend", note: "Typed API query language." },
  { id: "rest", name: "REST APIs", cat: "backend", note: "Ingested real-time market data from REST APIs.", links: ["python"] },
  { id: "postgres", name: "PostgreSQL", cat: "backend", note: "Relational database." },
  { id: "mongo", name: "MongoDB", cat: "backend", note: "Document database; used in the Odoo hackathon marketplace." },
  { id: "mysql", name: "MySQL", cat: "backend", note: "Relational database." },
];

export const navItems = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "research", label: "Research" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
] as const;

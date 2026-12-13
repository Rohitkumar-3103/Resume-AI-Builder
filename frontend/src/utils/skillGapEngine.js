// SkillSync AI Engine for ResumeCraft — deterministic skill extraction, gap analysis,
// learning roadmap generation, course/project recommendations, and local history storage.

const STORAGE_KEY = "resumecraft_skillsync_history_v1";

export const SKILL_CATALOG = [
  // Frontend
  { name: "React", category: "Frontend", aliases: ["reactjs", "react.js"], adjacent: ["Next.js", "Vue", "Angular", "TypeScript"], hours: 18 },
  { name: "Next.js", category: "Frontend", aliases: ["nextjs", "next"], adjacent: ["React", "TypeScript"], hours: 14 },
  { name: "TypeScript", category: "Frontend", aliases: ["ts"], adjacent: ["JavaScript", "React"], hours: 16 },
  { name: "JavaScript", category: "Frontend", aliases: ["js", "es6", "ecmascript"], adjacent: ["TypeScript", "Node.js"], hours: 20 },
  { name: "Tailwind CSS", category: "Frontend", aliases: ["tailwind", "tailwindcss"], adjacent: ["CSS3", "Bootstrap"], hours: 8 },
  { name: "HTML5 & CSS3", category: "Frontend", aliases: ["html", "html5", "css", "css3", "sass", "scss"], adjacent: ["Tailwind CSS"], hours: 10 },
  { name: "Redux Toolkit", category: "Frontend", aliases: ["redux", "rtk", "zustand"], adjacent: ["React"], hours: 10 },
  { name: "GSAP", category: "Frontend", aliases: ["greensock", "framer motion", "motion"], adjacent: ["HTML5 & CSS3", "React"], hours: 8 },

  // Backend
  { name: "Node.js", category: "Backend", aliases: ["nodejs", "node"], adjacent: ["Express.js", "JavaScript", "TypeScript"], hours: 16 },
  { name: "Express.js", category: "Backend", aliases: ["express"], adjacent: ["Node.js", "REST APIs"], hours: 10 },
  { name: "Python", category: "Backend", aliases: ["py", "python3"], adjacent: ["FastAPI", "Django", "Machine Learning"], hours: 20 },
  { name: "FastAPI", category: "Backend", aliases: ["django", "flask"], adjacent: ["Python", "REST APIs"], hours: 12 },
  { name: "REST APIs", category: "Backend", aliases: ["rest", "restful", "api design"], adjacent: ["GraphQL", "Express.js"], hours: 10 },
  { name: "GraphQL", category: "Backend", aliases: ["apollo", "gql"], adjacent: ["REST APIs", "Node.js"], hours: 12 },
  { name: "Authentication & JWT", category: "Backend", aliases: ["jwt", "oauth", "oauth2", "auth", "bcrypt"], adjacent: ["Express.js", "Node.js"], hours: 8 },

  // Databases
  { name: "MongoDB", category: "Databases", aliases: ["mongoose", "nosql"], adjacent: ["PostgreSQL", "Redis"], hours: 12 },
  { name: "PostgreSQL", category: "Databases", aliases: ["postgres", "sql", "mysql", "supabase"], adjacent: ["MongoDB", "Prisma"], hours: 14 },
  { name: "Redis", category: "Databases", aliases: ["caching", "cache"], adjacent: ["MongoDB", "PostgreSQL"], hours: 8 },

  // Cloud & DevOps
  { name: "Docker", category: "Cloud & DevOps", aliases: ["containers", "containerization", "docker-compose"], adjacent: ["Kubernetes", "CI/CD"], hours: 14 },
  { name: "Kubernetes", category: "Cloud & DevOps", aliases: ["k8s"], adjacent: ["Docker", "AWS"], hours: 20 },
  { name: "AWS", category: "Cloud & DevOps", aliases: ["amazon web services", "ec2", "s3", "lambda", "gcp", "azure"], adjacent: ["Docker", "CI/CD"], hours: 22 },
  { name: "CI/CD", category: "Cloud & DevOps", aliases: ["github actions", "jenkins", "gitlab ci"], adjacent: ["Docker", "Git"], hours: 10 },
  { name: "Git & GitHub", category: "Cloud & DevOps", aliases: ["git", "github", "gitlab"], adjacent: ["CI/CD"], hours: 6 },

  // AI & Data
  { name: "Google Gemini / LLMs", category: "AI & Data", aliases: ["gemini", "openai", "llm", "llms", "langchain", "generative ai"], adjacent: ["Prompt Engineering", "RAG"], hours: 14 },
  { name: "RAG & Vector DBs", category: "AI & Data", aliases: ["rag", "pinecone", "embeddings", "vector"], adjacent: ["Google Gemini / LLMs", "Python"], hours: 14 },
  { name: "Prompt Engineering", category: "AI & Data", aliases: ["prompts", "ai workflows"], adjacent: ["Google Gemini / LLMs"], hours: 6 },
  { name: "Machine Learning", category: "AI & Data", aliases: ["ml", "scikit-learn", "pytorch", "tensorflow"], adjacent: ["Python", "Google Gemini / LLMs"], hours: 24 },

  // Testing & Tools
  { name: "Testing (Jest / Vitest / Playwright)", category: "Testing & Quality", aliases: ["jest", "vitest", "cypress", "playwright", "unit testing", "testing"], adjacent: ["TypeScript", "CI/CD"], hours: 12 },
  { name: "System Design", category: "Architecture", aliases: ["microservices", "scalability", "distributed systems", "architecture"], adjacent: ["Redis", "Docker", "AWS"], hours: 18 },
  { name: "Agile & Collaboration", category: "Soft Skills", aliases: ["agile", "scrum", "mentoring", "leadership", "communication"], adjacent: [], hours: 6 }
];

export const ROLE_PRESETS = [
  {
    id: "fullstack",
    title: "Full-Stack Software Engineer",
    jd: `We are looking for a Full-Stack Software Engineer proficient in React, TypeScript, Next.js, Tailwind CSS, Node.js, Express.js, REST APIs, MongoDB, PostgreSQL, Docker, CI/CD, Testing (Jest / Vitest), and Git & GitHub. Experience with AWS, Redis, and System Design is a strong plus.`
  },
  {
    id: "ai-engineer",
    title: "AI Application Engineer",
    jd: `Seeking an AI Application Engineer with strong skills in Python, FastAPI, React, TypeScript, Google Gemini / LLMs, RAG & Vector DBs, Prompt Engineering, PostgreSQL, Docker, REST APIs, and Cloud deployment (AWS).`
  },
  {
    id: "frontend",
    title: "Senior Frontend Engineer",
    jd: `Hiring a Senior Frontend Engineer skilled in React, TypeScript, Next.js, Tailwind CSS, HTML5 & CSS3, Redux Toolkit, GSAP animations, GraphQL, REST APIs, Jest / Playwright testing, and Git & GitHub.`
  },
  {
    id: "backend-cloud",
    title: "Backend & Cloud Engineer",
    jd: `Looking for a Backend & Cloud Engineer experienced in Node.js, Python, Express.js, PostgreSQL, MongoDB, Redis, Authentication & JWT, Docker, Kubernetes, AWS, CI/CD, and System Design.`
  }
];

export const SAMPLE_RESUME_TEXT = `Alex Rivera — Full-Stack Developer
Skills: React, JavaScript, HTML5 & CSS3, Tailwind CSS, Node.js, Express.js, MongoDB, REST APIs, Git & GitHub, JWT Authentication, Google Gemini AI.
Experience: Built a MERN e-commerce platform with Redux Toolkit, integrated Gemini API for resume scoring, and deployed responsive React apps.`;

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hasSkillInText(textLower, skill) {
  const terms = [skill.name, ...(skill.aliases || [])];
  return terms.some((term) => {
    const clean = term.toLowerCase();
    if (clean.length <= 2) {
      return new RegExp(`\\b${escapeRegExp(clean)}\\b`, "i").test(textLower);
    }
    return textLower.includes(clean);
  });
}

export function resumeObjectToText(resume) {
  if (!resume) return "";
  const joinFields = (...fields) => fields.filter(Boolean).join(" ");
  const parts = [
    resume.title,
    resume.personalInfo?.fullName,
    resume.personalInfo?.summary,
    Array.isArray(resume.skills) ? resume.skills.join(", ") : resume.skills,
    ...(resume.experience || []).map((e) => joinFields(e.position, e.company, e.description)),
    ...(resume.projects || []).map((p) => joinFields(p.title, p.technologies, p.description)),
    ...(resume.education || []).map((ed) => joinFields(ed.degree, ed.institution || ed.school))
  ];
  return parts.filter(Boolean).join("\n");
}

function buildResourceSuggestions(skill) {
  const q = encodeURIComponent(`${skill.name} full course tutorial`);
  return {
    skill: skill.name,
    category: skill.category,
    estimatedHours: skill.hours,
    priority: skill.hours >= 14 ? "High Impact" : "Quick Win",
    courseTitle: `Mastering ${skill.name} — Hands-on Production Guide`,
    courseUrl: `https://www.youtube.com/results?search_query=${q}`,
    docsUrl: `https://www.google.com/search?q=${encodeURIComponent(skill.name + " official documentation")}`,
    projectIdea: `Build a mini portfolio module demonstrating ${skill.name} integrated with your existing ResumeCraft or full-stack project.`
  };
}

export function analyzeSkillGap({ resumeText = "", jobDescription = "", roleTitle = "Target Role" }) {
  const resumeLower = resumeText.toLowerCase();
  const jdLower = jobDescription.toLowerCase();

  const resumeSkills = SKILL_CATALOG.filter((s) => hasSkillInText(resumeLower, s));
  const jdSkills = SKILL_CATALOG.filter((s) => hasSkillInText(jdLower, s));

  const targetSkills = jdSkills.length > 0 ? jdSkills : SKILL_CATALOG.slice(0, 10);
  const resumeSkillNames = new Set(resumeSkills.map((s) => s.name));

  const matchedSkills = [];
  const partialSkills = [];
  const missingSkills = [];

  targetSkills.forEach((skill) => {
    if (resumeSkillNames.has(skill.name)) {
      matchedSkills.push({ ...skill, status: "matched" });
    } else {
      const adjacentHit = (skill.adjacent || []).find((adj) => resumeSkillNames.has(adj));
      if (adjacentHit) {
        partialSkills.push({
          ...skill,
          status: "partial",
          matchedVia: adjacentHit
        });
      } else {
        missingSkills.push({
          ...skill,
          status: "missing",
          priority: skill.hours >= 14 ? "High" : "Medium"
        });
      }
    }
  });

  const weightedScore =
    targetSkills.length === 0
      ? 0
      : Math.round(
          ((matchedSkills.length + partialSkills.length * 0.5) / targetSkills.length) * 100
        );

  // Category breakdown for charts
  const categoryMap = {};
  targetSkills.forEach((skill) => {
    if (!categoryMap[skill.category]) {
      categoryMap[skill.category] = { category: skill.category, total: 0, matched: 0, partial: 0, missing: 0 };
    }
    categoryMap[skill.category].total += 1;
    if (matchedSkills.some((m) => m.name === skill.name)) {
      categoryMap[skill.category].matched += 1;
    } else if (partialSkills.some((p) => p.name === skill.name)) {
      categoryMap[skill.category].partial += 1;
    } else {
      categoryMap[skill.category].missing += 1;
    }
  });

  const categoryBreakdown = Object.values(categoryMap).map((c) => ({
    ...c,
    coverage: c.total ? Math.round(((c.matched + c.partial * 0.5) / c.total) * 100) : 0
  }));

  // 3-phase learning roadmap
  const gapsToLearn = [...partialSkills, ...missingSkills];
  const roadmap = [
    {
      phase: "Phase 1: Core Foundations",
      timeline: "Week 1 – Week 2",
      items: gapsToLearn.slice(0, Math.ceil(gapsToLearn.length / 3)).map((s, idx) => ({
        id: `p1-${idx}-${s.name}`,
        skill: s.name,
        category: s.category,
        hours: s.hours,
        action: s.matchedVia
          ? `Bridge from ${s.matchedVia} to ${s.name} syntax & core patterns`
          : `Learn ${s.name} fundamentals and build a focused starter lab`
      }))
    },
    {
      phase: "Phase 2: Practical Integration",
      timeline: "Week 3 – Week 4",
      items: gapsToLearn
        .slice(Math.ceil(gapsToLearn.length / 3), Math.ceil((gapsToLearn.length * 2) / 3))
        .map((s, idx) => ({
          id: `p2-${idx}-${s.name}`,
          skill: s.name,
          category: s.category,
          hours: s.hours,
          action: `Integrate ${s.name} into a real feature with tests and error handling`
        }))
    },
    {
      phase: "Phase 3: Portfolio & Interview Readiness",
      timeline: "Week 5 – Week 6",
      items: gapsToLearn.slice(Math.ceil((gapsToLearn.length * 2) / 3)).map((s, idx) => ({
        id: `p3-${idx}-${s.name}`,
        skill: s.name,
        category: s.category,
        hours: s.hours,
        action: `Ship ${s.name} in a deployed project & add quantified bullets to your resume`
      }))
    }
  ].filter((phase) => phase.items.length > 0);

  const recommendations = gapsToLearn.map(buildResourceSuggestions);

  return {
    id: `analysis_${Date.now()}`,
    createdAt: new Date().toISOString(),
    roleTitle: roleTitle || "Target Role",
    matchPercentage: weightedScore,
    totalRequired: targetSkills.length,
    resumeSkillsCount: resumeSkills.length,
    matchedSkills,
    partialSkills,
    missingSkills,
    categoryBreakdown,
    roadmap,
    recommendations,
    completedMilestones: []
  };
}

export function loadAnalysisHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveAnalysisToHistory(analysis) {
  const existing = loadAnalysisHistory();
  const next = [analysis, ...existing.filter((item) => item.id !== analysis.id)].slice(0, 20);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function updateAnalysisMilestones(analysisId, completedMilestones) {
  const existing = loadAnalysisHistory();
  const next = existing.map((item) =>
    item.id === analysisId ? { ...item, completedMilestones } : item
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function deleteAnalysisFromHistory(analysisId) {
  const existing = loadAnalysisHistory();
  const next = existing.filter((item) => item.id !== analysisId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

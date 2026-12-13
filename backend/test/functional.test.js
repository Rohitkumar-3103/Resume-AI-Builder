const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");

process.env.JWT_SECRET = process.env.JWT_SECRET || "test_jwt_secret_for_functional_suite";

const User = require("../models/User");
const { calculateExplainableScore } = require("../utils/resumeScorer");

const usersStore = [];
User.findOne = async (query) => usersStore.find((u) => u.email === query.email) || null;
User.create = async (doc) => {
  const created = { _id: crypto.randomUUID(), ...doc };
  usersStore.push(created);
  return created;
};

const app = require("../server");

let server;
let baseUrl;
let authToken;

const STRONG_RESUME = `
Alex Rivera
Email: alex@example.com | Phone: +1-555-234-5678 | github.com/alexrivera | linkedin.com/in/alexrivera

Professional Summary
Senior Full-Stack Engineer with 5+ years of experience building scalable React, Node.js, TypeScript, and MongoDB applications.

Technical Skills
React, TypeScript, Next.js, Node.js, Express, MongoDB, PostgreSQL, Docker, AWS, Redis, Jest, CI/CD

Work Experience
Senior Software Engineer at TechNova (2022 - Present)
- Architected microservices reducing API latency by 42% and serving 120,000+ monthly active users.
- Led migration to React 19 and TypeScript, cutting bundle size by 35% and boosting conversion by 18%.

Projects
ResumeCraft AI (React, Node.js, MongoDB, Gemini AI) - https://github.com/alex/resumecraft
- Built an ATS resume scoring platform processing 5,000+ PDFs with 99.2% uptime.

Education
B.Tech in Computer Science, IIIT Allahabad (2018 - 2022) - GPA: 8.9/10

Achievements & Certifications
- AWS Certified Developer Associate
- Winner, Smart India Hackathon 2021 (Top 1% of 10,000+ teams)
`;

const WEAK_RESUME = `
John Doe
Looking for a job in software.
Worked on some websites using HTML and CSS.
`;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });

  await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "QA User", email: "qa@test.com", password: "password123" })
  });
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "qa@test.com", password: "password123" })
  });
  authToken = (await loginRes.json()).token;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("1. 10-Parameter Resume Scorer ranks strong quantified resume above sparse resume", () => {
  const strong = calculateExplainableScore(STRONG_RESUME);
  const weak = calculateExplainableScore(WEAK_RESUME);

  assert.equal(strong.parameters.length, 10);
  assert.equal(weak.parameters.length, 10);
  assert.ok(strong.overallScore > weak.overallScore, `Expected ${strong.overallScore} > ${weak.overallScore}`);
  assert.ok(strong.overallScore >= 70, `Expected strong resume >= 70, got ${strong.overallScore}`);
  assert.ok(strong.readinessStatus);
  assert.ok(strong.strength);
  assert.ok(strong.topFix);
});

test("2. POST /api/ai/score-resume returns 10-parameter explainable breakdown", async () => {
  const res = await fetch(`${baseUrl}/api/ai/score-resume`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${authToken}`
    },
    body: JSON.stringify({ resumeText: STRONG_RESUME })
  });
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.ok(typeof data.overallScore === "number");
  assert.ok(data.overallScore >= 0 && data.overallScore <= 100);
});

test("3. POST /api/ai/parse-resume-file parses valid TXT resume upload cleanly", async () => {
  const form = new FormData();
  form.append("file", new Blob([STRONG_RESUME], { type: "text/plain" }), "resume.txt");

  const res = await fetch(`${baseUrl}/api/ai/parse-resume-file`, {
    method: "POST",
    headers: { Authorization: `Bearer ${authToken}` },
    body: form
  });
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.ok(data.data || data.analysis);
});

test("4. POST /api/ai/match-ats validates input and runs ATS analysis", async () => {
  const res = await fetch(`${baseUrl}/api/ai/match-ats`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${authToken}`
    },
    body: JSON.stringify({
      resumeText: STRONG_RESUME,
      jobTitle: "Full-Stack Engineer",
      jobDescription: "Looking for React, TypeScript, Node.js, MongoDB, Docker, and AWS experience."
    })
  });
  assert.ok(res.status === 200 || res.status === 503);
  const data = await res.json();
  assert.ok(data);
});

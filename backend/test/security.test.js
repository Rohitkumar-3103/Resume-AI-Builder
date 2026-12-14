const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");

process.env.JWT_SECRET = process.env.JWT_SECRET || "test_jwt_secret_for_security_suite";

const User = require("../models/User");
const Resume = require("../models/Resume");

// In-memory stores so security tests run deterministically without requiring external MongoDB
const usersStore = [];
const resumesStore = [];

User.findOne = async (query) => {
  return usersStore.find((u) => (query.email ? u.email === query.email : u._id === query._id)) || null;
};

User.create = async (doc) => {
  const created = { _id: crypto.randomUUID(), ...doc };
  usersStore.push(created);
  return created;
};

Resume.create = async (doc) => {
  const created = { _id: crypto.randomUUID(), ...doc };
  resumesStore.push(created);
  return created;
};

Resume.find = async (query) => {
  return resumesStore.filter((r) => !query.userId || r.userId === query.userId);
};

Resume.findOne = async (query) => {
  return (
    resumesStore.find(
      (r) =>
        (!query._id || r._id === query._id) &&
        (!query.userId || r.userId === query.userId)
    ) || null
  );
};

Resume.findOneAndUpdate = async (query, update) => {
  const idx = resumesStore.findIndex((r) => r._id === query._id && r.userId === query.userId);
  if (idx === -1) return null;
  resumesStore[idx] = { ...resumesStore[idx], ...update };
  return resumesStore[idx];
};

Resume.findOneAndDelete = async (query) => {
  const idx = resumesStore.findIndex((r) => r._id === query._id && r.userId === query.userId);
  if (idx === -1) return null;
  const [deleted] = resumesStore.splice(idx, 1);
  return deleted;
};

const app = require("../server");

let server;
let baseUrl;
let tokenA;
let tokenB;
let resumeIdA;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("1. Registration validates input and never returns password hash", async () => {
  const badRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Test", email: "short@test.com", password: "123" })
  });
  assert.equal(badRes.status, 400);

  const okRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Alice", email: "alice@test.com", password: "password123" })
  });
  assert.equal(okRes.status, 201);
  const body = await okRes.json();
  assert.equal(body.email, "alice@test.com");
  assert.equal(body.name, "Alice");
  assert.ok(body.id);
  assert.equal(body.password, undefined);

  // Register second user for ownership isolation tests
  const resB = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Bob", email: "bob@test.com", password: "password123" })
  });
  assert.equal(resB.status, 201);
});

test("2. Login rejects wrong password and issues JWT for valid credentials", async () => {
  const wrongRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "alice@test.com", password: "wrongpassword" })
  });
  assert.equal(wrongRes.status, 400);

  const loginA = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "alice@test.com", password: "password123" })
  });
  assert.equal(loginA.status, 200);
  const dataA = await loginA.json();
  assert.ok(dataA.token);
  tokenA = dataA.token;

  const loginB = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "bob@test.com", password: "password123" })
  });
  assert.equal(loginB.status, 200);
  tokenB = (await loginB.json()).token;
});

test("3. Protected resume routes reject missing/invalid JWT and allow valid JWT", async () => {
  const noAuth = await fetch(`${baseUrl}/api/resumes`);
  assert.equal(noAuth.status, 401);

  const badAuth = await fetch(`${baseUrl}/api/resumes`, {
    headers: { Authorization: "Bearer invalid.jwt.token" }
  });
  assert.equal(badAuth.status, 401);

  const createRes = await fetch(`${baseUrl}/api/resumes`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${tokenA}`
    },
    body: JSON.stringify({ title: "Alice Resume" })
  });
  assert.equal(createRes.status, 201);
  resumeIdA = (await createRes.json())._id;

  const listRes = await fetch(`${baseUrl}/api/resumes`, {
    headers: { Authorization: `Bearer ${tokenA}` }
  });
  assert.equal(listRes.status, 200);
  const list = await listRes.json();
  assert.equal(list.length, 1);
});

test("4. User ownership prevents User B from reading or deleting User A's resume", async () => {
  const getOther = await fetch(`${baseUrl}/api/resumes/${resumeIdA}`, {
    headers: { Authorization: `Bearer ${tokenB}` }
  });
  assert.equal(getOther.status, 404);

  const delOther = await fetch(`${baseUrl}/api/resumes/${resumeIdA}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${tokenB}` }
  });
  assert.equal(delOther.status, 404);
});

test("5. Every /api/ai endpoint returns 401 when unauthenticated", async () => {
  const aiPaths = [
    "/api/ai/generate-summary",
    "/api/ai/generate-experience",
    "/api/ai/generate-cover-letter",
    "/api/ai/detect",
    "/api/ai/humanize",
    "/api/ai/parse-resume-file",
    "/api/ai/match-ats",
    "/api/ai/score-resume",
    "/api/ai/interview-prep"
  ];

  for (const p of aiPaths) {
    const res = await fetch(`${baseUrl}${p}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({})
    });
    assert.equal(res.status, 401, `Expected 401 on ${p} without JWT`);
  }
});

test("6. Upload rejects files larger than 5 MB", async () => {
  const form = new FormData();
  const bigBuffer = new Uint8Array(5 * 1024 * 1024 + 1024);
  form.append("file", new Blob([bigBuffer], { type: "text/plain" }), "large.txt");

  const res = await fetch(`${baseUrl}/api/ai/parse-resume-file`, {
    method: "POST",
    headers: { Authorization: `Bearer ${tokenA}` },
    body: form
  });
  assert.equal(res.status, 400);
  const data = await res.json();
  assert.match(data.message, /too large/i);
});

test("7. Upload rejects MIME and extension mismatches", async () => {
  const form = new FormData();
  form.append("file", new Blob(["fake-binary"], { type: "image/png" }), "resume.pdf");

  const res = await fetch(`${baseUrl}/api/ai/parse-resume-file`, {
    method: "POST",
    headers: { Authorization: `Bearer ${tokenA}` },
    body: form
  });
  assert.equal(res.status, 400);
  const data = await res.json();
  assert.match(data.message, /Supported formats/i);
});

test("8. Upload rejects invalid/malformed PDF with 400 and keeps server responsive", async () => {
  const form = new FormData();
  form.append("file", new Blob(["NOT_A_REAL_PDF_12345"], { type: "application/pdf" }), "broken.pdf");

  const res = await fetch(`${baseUrl}/api/ai/parse-resume-file`, {
    method: "POST",
    headers: { Authorization: `Bearer ${tokenA}` },
    body: form
  });
  assert.equal(res.status, 400);
  const data = await res.json();
  assert.ok(data.message);

  // Confirm server remains healthy and responsive after malformed upload
  const ping = await fetch(`${baseUrl}/api/resumes`, {
    headers: { Authorization: `Bearer ${tokenA}` }
  });
  assert.equal(ping.status, 200);
});

test("9. AI API rate limiter enforces 429 after 30 authenticated requests", async () => {
  // User B has 0 AI requests so far; send 30 requests (missing jobTitle -> 400 after auth & rate limiter)
  for (let i = 0; i < 30; i += 1) {
    const r = await fetch(`${baseUrl}/api/ai/generate-summary`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenB}`
      },
      body: JSON.stringify({})
    });
    assert.equal(r.status, 400);
  }

  // 31st request for User B must hit 429 rate limit
  const limited = await fetch(`${baseUrl}/api/ai/generate-summary`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${tokenB}`
    },
    body: JSON.stringify({})
  });
  assert.equal(limited.status, 429);
  const body = await limited.json();
  assert.match(body.message, /limit reached/i);
});

test("10. Health endpoint reports server readiness", async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.ok, true);
});

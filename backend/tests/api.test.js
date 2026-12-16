import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../src/app.js';

async function startTestServer() {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hiretrack-test-'));
  const dataFile = path.join(tempDir, 'db.json');
  const app = createApp({ dataFile });

  const server = await new Promise((resolve) => {
    const instance = app.listen(0, () => resolve(instance));
  });
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  return {
    baseUrl,
    cleanup: () =>
      new Promise((resolve) => {
        server.close(() => {
          fs.rmSync(tempDir, { recursive: true, force: true });
          resolve();
        });
      }),
  };
}

test('HireTrack API auth, application CRUD, and ATS analyzer flow', async () => {
  const ctx = await startTestServer();
  try {
    // 1. Health check
    const health = await fetch(`${ctx.baseUrl}/api/health`);
    assert.equal(health.status, 200);

    // 2. Rejects unauthenticated requests
    const unauth = await fetch(`${ctx.baseUrl}/api/applications`);
    assert.equal(unauth.status, 401);

    // 3. Register new user
    const reg = await fetch(`${ctx.baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Vignan',
        email: 'vignan.test@example.com',
        password: 'Password123!',
      }),
    });
    assert.equal(reg.status, 201);
    const { token } = await reg.json();
    assert.ok(token);

    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };

    // 4. Create application
    const createRes = await fetch(`${ctx.baseUrl}/api/applications`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        company: 'Datadog',
        role: 'Full-Stack Engineer',
        status: 'Applied',
        location: 'Remote',
      }),
    });
    assert.equal(createRes.status, 201);
    const { application } = await createRes.json();
    assert.equal(application.company, 'Datadog');

    // 5. Update application status
    const patchRes = await fetch(`${ctx.baseUrl}/api/applications/${application.id}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ status: 'Interview' }),
    });
    assert.equal(patchRes.status, 200);
    const patched = await patchRes.json();
    assert.equal(patched.application.status, 'Interview');

    // 6. Stats summary
    const statsRes = await fetch(`${ctx.baseUrl}/api/applications/stats`, {
      headers: authHeaders,
    });
    assert.equal(statsRes.status, 200);
    const stats = await statsRes.json();
    assert.equal(stats.total, 1);
    assert.equal(stats.byStatus.Interview, 1);

    // 7. ATS analyzer
    const atsRes = await fetch(`${ctx.baseUrl}/api/ats/analyze`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        targetRole: 'Full-Stack Engineer',
        resumeText: 'Built React, TypeScript, and Node.js REST API services with PostgreSQL.',
        jobDescription: 'Seeking React, TypeScript, Node.js, PostgreSQL, and Docker skills.',
      }),
    });
    assert.equal(atsRes.status, 200);
    const { scan } = await atsRes.json();
    assert.ok(scan.matchScore >= 60);
    assert.ok(scan.missingKeywords.includes('docker'));

    // 8. Delete application
    const delRes = await fetch(`${ctx.baseUrl}/api/applications/${application.id}`, {
      method: 'DELETE',
      headers: authHeaders,
    });
    assert.equal(delRes.status, 200);
  } finally {
    await ctx.cleanup();
  }
});

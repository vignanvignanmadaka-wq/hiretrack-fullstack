import express from 'express';
import crypto from 'node:crypto';
import { requireAuth } from '../middleware/authMiddleware.js';
import { analyzeResumeAgainstJob } from '../utils/atsMatcher.js';

export function createAtsRouter(store) {
  const router = express.Router();
  router.use(requireAuth);

  router.post('/analyze', (req, res) => {
    const resumeText = String(req.body?.resumeText || '').trim();
    const jobDescription = String(req.body?.jobDescription || '').trim();
    const targetRole = String(req.body?.targetRole || '').trim();

    if (!resumeText || !jobDescription) {
      return res.status(400).json({ error: 'Both resumeText and jobDescription are required' });
    }

    const analysis = analyzeResumeAgainstJob(resumeText, jobDescription);
    const scanRecord = {
      id: crypto.randomUUID(),
      userId: req.user.id,
      targetRole,
      ...analysis,
      createdAt: new Date().toISOString(),
    };

    const db = store.read();
    db.atsScans.unshift(scanRecord);
    db.atsScans = db.atsScans.slice(0, 50);
    store.write(db);

    return res.json({ scan: scanRecord });
  });

  router.get('/history', (req, res) => {
    const db = store.read();
    const scans = db.atsScans.filter((s) => s.userId === req.user.id).slice(0, 10);
    return res.json({ scans });
  });

  return router;
}

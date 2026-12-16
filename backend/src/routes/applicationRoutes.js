import express from 'express';
import crypto from 'node:crypto';
import { requireAuth } from '../middleware/authMiddleware.js';
import { VALID_STATUSES } from '../store/dataStore.js';

export function createApplicationRouter(store) {
  const router = express.Router();
  router.use(requireAuth);

  router.get('/stats', (req, res) => {
    const db = store.read();
    const userApps = db.applications.filter((a) => a.userId === req.user.id);
    const byStatus = Object.fromEntries(VALID_STATUSES.map((s) => [s, 0]));
    for (const app of userApps) {
      if (byStatus[app.status] !== undefined) byStatus[app.status] += 1;
    }
    const appliedOrBeyond = userApps.filter((a) => a.status !== 'Wishlist').length;
    const responses = byStatus.Interview + byStatus.Offer + byStatus.Rejected;
    const responseRate = appliedOrBeyond ? Math.round((responses / appliedOrBeyond) * 100) : 0;

    return res.json({
      total: userApps.length,
      byStatus,
      responseRate,
    });
  });

  router.get('/', (req, res) => {
    const statusFilter = String(req.query.status || 'all');
    const search = String(req.query.q || '').trim().toLowerCase();

    const db = store.read();
    let list = db.applications.filter((a) => a.userId === req.user.id);

    if (statusFilter !== 'all') {
      list = list.filter((a) => a.status === statusFilter);
    }
    if (search) {
      list = list.filter((a) =>
        [a.company, a.role, a.location, a.notes].join(' ').toLowerCase().includes(search)
      );
    }

    list.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    return res.json({ applications: list });
  });

  router.post('/', (req, res) => {
    const company = String(req.body?.company || '').trim();
    const role = String(req.body?.role || '').trim();
    const status = String(req.body?.status || 'Applied');

    if (!company || !role) {
      return res.status(400).json({ error: 'Company and role are required' });
    }
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid status value' });
    }

    const now = new Date().toISOString();
    const item = {
      id: crypto.randomUUID(),
      userId: req.user.id,
      company,
      role,
      status,
      location: String(req.body?.location || '').trim(),
      salaryRange: String(req.body?.salaryRange || '').trim(),
      jobUrl: String(req.body?.jobUrl || '').trim(),
      notes: String(req.body?.notes || '').trim(),
      appliedDate: String(req.body?.appliedDate || now.slice(0, 10)),
      createdAt: now,
      updatedAt: now,
    };

    const db = store.read();
    db.applications.push(item);
    store.write(db);
    return res.status(201).json({ application: item });
  });

  router.patch('/:id', (req, res) => {
    const db = store.read();
    const idx = db.applications.findIndex((a) => a.id === req.params.id && a.userId === req.user.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Application not found' });
    }

    const current = db.applications[idx];
    const nextStatus = req.body?.status ?? current.status;
    if (!VALID_STATUSES.includes(nextStatus)) {
      return res.status(400).json({ error: 'Invalid status value' });
    }

    const updated = {
      ...current,
      company: req.body?.company !== undefined ? String(req.body.company).trim() : current.company,
      role: req.body?.role !== undefined ? String(req.body.role).trim() : current.role,
      status: nextStatus,
      location: req.body?.location !== undefined ? String(req.body.location).trim() : current.location,
      salaryRange: req.body?.salaryRange !== undefined ? String(req.body.salaryRange).trim() : current.salaryRange,
      jobUrl: req.body?.jobUrl !== undefined ? String(req.body.jobUrl).trim() : current.jobUrl,
      notes: req.body?.notes !== undefined ? String(req.body.notes).trim() : current.notes,
      updatedAt: new Date().toISOString(),
    };

    if (!updated.company || !updated.role) {
      return res.status(400).json({ error: 'Company and role cannot be empty' });
    }

    db.applications[idx] = updated;
    store.write(db);
    return res.json({ application: updated });
  });

  router.delete('/:id', (req, res) => {
    const db = store.read();
    const idx = db.applications.findIndex((a) => a.id === req.params.id && a.userId === req.user.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Application not found' });
    }

    const [removed] = db.applications.splice(idx, 1);
    store.write(db);
    return res.json({ deletedId: removed.id });
  });

  return router;
}

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { hashPassword } from '../utils/auth.js';

export const VALID_STATUSES = ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'];

/**
 * File-backed repository store mirroring the SQL schema for zero-native-build portability.
 */
export class DataStore {
  constructor(filePath) {
    this.filePath = filePath;
    this.ensureInitialized();
  }

  ensureInitialized() {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(this.filePath)) {
      const seed = this.createSeedData();
      this.write(seed);
    }
  }

  createSeedData() {
    const demoUserId = 'user-demo-vignan';
    const now = new Date().toISOString();
    return {
      users: [
        {
          id: demoUserId,
          name: 'Vignan Madaka',
          email: 'demo@hiretrack.dev',
          passwordHash: hashPassword('DemoPass123!'),
          createdAt: now,
        },
      ],
      applications: [
        {
          id: crypto.randomUUID(),
          userId: demoUserId,
          company: 'Vercel',
          role: 'Frontend Software Engineer',
          status: 'Interview',
          location: 'Remote',
          salaryRange: '$130k - $160k',
          jobUrl: 'https://vercel.com/careers',
          notes: 'System design + React performance round scheduled next week.',
          appliedDate: now.slice(0, 10),
          createdAt: now,
          updatedAt: now,
        },
        {
          id: crypto.randomUUID(),
          userId: demoUserId,
          company: 'Stripe',
          role: 'Full-Stack Engineer, New Grad',
          status: 'Applied',
          location: 'Bengaluru / Hybrid',
          salaryRange: 'Competitive',
          jobUrl: 'https://stripe.com/jobs',
          notes: 'Highlighted webhook idempotency & REST API projects on resume.',
          appliedDate: now.slice(0, 10),
          createdAt: now,
          updatedAt: now,
        },
        {
          id: crypto.randomUUID(),
          userId: demoUserId,
          company: 'Atlassian',
          role: 'Backend Developer (Node.js)',
          status: 'Wishlist',
          location: 'Hyderabad',
          salaryRange: '',
          jobUrl: '',
          notes: 'Tailor resume for PostgreSQL query optimization and Docker.',
          appliedDate: '',
          createdAt: now,
          updatedAt: now,
        },
      ],
      atsScans: [],
    };
  }

  read() {
    const raw = fs.readFileSync(this.filePath, 'utf8');
    return JSON.parse(raw);
  }

  write(data) {
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2), 'utf8');
  }
}

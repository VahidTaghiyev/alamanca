import 'dotenv/config';
import { createApp } from './app.js';
import { prisma } from './lib/db.js';
import { ensureAdminUser } from './services/auth.js';

const PORT = Number(process.env.PORT) || 3001;
const EXPIRE_MS = 60 * 60 * 1000;

async function expireStalePayments() {
  const cutoff = new Date(Date.now() - EXPIRE_MS);
  await prisma.order.updateMany({
    where: {
      paymentStatus: 'pending',
      status: 'pending_payment',
      createdAt: { lt: cutoff },
    },
    data: { status: 'expired', paymentStatus: 'failed' },
  });
}

async function main() {
  await ensureAdminUser();
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`alamanca API listening on http://localhost:${PORT}`);
  });
  setInterval(() => {
    expireStalePayments().catch((err) => console.error('[expire]', err.message));
  }, 5 * 60 * 1000);
}

main().catch(async (err) => {
  console.error(err);
  await prisma.$disconnect();
  process.exit(1);
});

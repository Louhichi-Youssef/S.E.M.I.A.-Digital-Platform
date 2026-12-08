import 'dotenv/config';
import app from './app.js';
import { prisma } from './lib/prisma.js';

// Allow TLS bypass for external services in environments with local SSL inspection
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const PORT = parseInt(process.env.PORT ?? '5000', 10);

async function startServer() {
  try {
    // Verify DB connectivity on startup
    await prisma.$queryRaw`SELECT 1`;
    console.log('✅ Database connection established.');

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 SEMIA API running on http://0.0.0.0:${PORT}`);
      console.log(`📋 Health check: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

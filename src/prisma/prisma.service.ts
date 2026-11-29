import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    // strip sslmode so a platform-set 'require'/'verify-full' can't override the ssl object below
    const url = new URL(process.env.DATABASE_URL!);
    url.searchParams.delete('sslmode');

    const adapter = new PrismaPg({
      connectionString: url.toString(),
      // Aiven uses a self-signed CA; skip strict verification for this demo.
      // Local Postgres has no SSL, so DB_SSL=false turns it off.
      ssl:
        process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false },
    });
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}

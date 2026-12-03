import { drizzle, PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { ConfigService } from '@nestjs/config';
import postgres from 'postgres';
import { sql } from 'drizzle-orm';
import * as schema from './schema';

export const DRIZZLE = Symbol('DRIZZLE');

export type DrizzleDb = PostgresJsDatabase<typeof schema>;

export const DrizzleProvider = {
  provide: DRIZZLE,
  inject: [ConfigService],
  useFactory: async (configService: ConfigService): Promise<DrizzleDb> => {
    const connectionString = configService.getOrThrow('POSTGRES_DATABASE_URL');

    const client = postgres(connectionString);

    const db = drizzle(client, { schema });
    await db.execute(sql`SELECT 1`);

    return db;
  },
};

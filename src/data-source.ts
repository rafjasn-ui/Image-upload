import { DataSource, DataSourceOptions } from 'typeorm';
import { config } from 'dotenv';
import { join } from 'path';

const envFile = process.env.NODE_ENV === 'test' ? '.env.test' : '.env';

config({ path: join(process.cwd(), envFile) });

export const dataSourceOptions: DataSourceOptions = {
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    entities: [__dirname + '/database/entities/*.entity{.ts,.js}'],
    migrations: [__dirname + '/database/migrations/*{.ts,.js}'],
    migrationsTableName: 'migrations',
};

export const AppDataSource = new DataSource(dataSourceOptions);

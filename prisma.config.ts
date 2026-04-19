import { defineConfig, env } from "prisma/config";
import "dotenv/config";

console.log('database URL: ', env("DATABASE_URL"))

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: env("DATABASE_URL"),
  },
  migrations: {
    seed: 'tsx prisma/seed.ts',
  },
});
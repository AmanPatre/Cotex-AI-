import "dotenv/config"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "../generated/prisma/client.ts"

// Prisma 7 talks to Postgres through a driver adapter (node-postgres here)
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })

// Single shared instance for the whole service
const prisma = new PrismaClient({ adapter })

export default prisma

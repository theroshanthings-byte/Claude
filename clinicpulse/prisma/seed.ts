import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { ensureDemo } from "../src/lib/demo/seed";

const db = new PrismaClient();
ensureDemo(db, (pw) => bcrypt.hash(pw, 12))
  .then((id) => console.log("Demo clinic seeded:", id))
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => db.$disconnect());

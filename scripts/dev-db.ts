// Starts a local MongoDB on port 27017 for development (no install needed).
// Data is kept in ./.mongo-data so it survives restarts.  Stop with Ctrl+C.
import { mkdirSync } from "node:fs";
import { MongoMemoryServer } from "mongodb-memory-server";

const dbPath = ".mongo-data";
mkdirSync(dbPath, { recursive: true });

async function main() {
  const server = await MongoMemoryServer.create({
    instance: { port: 27017, ip: "127.0.0.1", dbPath, storageEngine: "wiredTiger" },
  });
  console.log(`MongoDB is running at ${server.getUri()}  (Ctrl+C to stop)`);

  const stop = async () => {
    await server.stop({ doCleanup: false });
    process.exit(0);
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

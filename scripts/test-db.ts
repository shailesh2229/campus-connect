// Throw-away in-memory MongoDB for the Playwright tests (port 27018).
// Nothing is saved to disk, so every test run starts from an empty database.
import { MongoMemoryServer } from "mongodb-memory-server";

async function main() {
  const port = Number(process.env.TEST_DB_PORT ?? 27018);
  const server = await MongoMemoryServer.create({ instance: { port, ip: "127.0.0.1" } });
  console.log(`Test MongoDB ready at ${server.getUri()}`);
  const stop = async () => {
    await server.stop();
    process.exit(0);
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

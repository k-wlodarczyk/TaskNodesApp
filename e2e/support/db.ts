import { MongoClient } from "mongodb";
import { MONGO_URI } from "../env";

const E2E_DB_NAME = "tasknodes_e2e";

export async function resetDatabase() {
  const client = new MongoClient(MONGO_URI);

  try {
    await client.connect();
    const db = client.db();

    if (db.databaseName !== E2E_DB_NAME) {
      throw new Error(`Refusing to reset database "${db.databaseName}"`);
    }

    const collections = await db.collections();
    await Promise.all(collections.map((c) => c.deleteMany({})));
  } finally {
    await client.close();
  }
}

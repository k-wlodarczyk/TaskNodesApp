import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { afterAll, afterEach, beforeAll } from "vitest";
import { getTestJwks, TEST_SUPABASE_URL } from "./auth";

let mongo: MongoMemoryServer;

beforeAll(async () => {
  process.env.SUPABASE_URL = TEST_SUPABASE_URL;
  process.env.AUTH_PUBLIC_JWKS = JSON.stringify(await getTestJwks());
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());

  await Promise.all(
    mongoose.modelNames().map((name) => mongoose.model(name).init()),
  );
});

afterEach(async () => {
  await Promise.all(
    Object.values(mongoose.connection.collections).map((collection) =>
      collection.deleteMany({}),
    ),
  );
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

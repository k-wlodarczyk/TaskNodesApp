import "dotenv/config";
import mongoose from "mongoose";
import app from "./app";

const port = Number(process.env.PORT) || 3000;
const mongoUri = process.env.MONGO_URI;

async function start() {
  if (!mongoUri) {
    throw new Error("MONGO_URI is not defined");
  }

  mongoose.connection.on("disconnected", () =>
    console.error("MongoDB disconnected"),
  );
  mongoose.connection.on("error", (err) =>
    console.error("MongoDB error: ", err),
  );
  mongoose.connection.on("reconnected", () =>
    console.log("MongoDB reconnected"),
  );

  await mongoose.connect(mongoUri);
  console.log("MongoDB connected");

  app.listen(port, () => {
    console.log(`API listening on http://127.0.0.1:${port}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server: ", err);
  process.exit(1);
});

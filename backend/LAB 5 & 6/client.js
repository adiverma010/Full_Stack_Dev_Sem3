import { MongoClient } from "mongodb";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

dotenv.config({ path: fileURLToPath(new URL("./.env", import.meta.url)) });

let client;

export async function connectToMongoDB() {
  const uri = process.env.MONGO_URL;
  if (!uri) {
    throw new Error("MONGO_URL must be set in the environment or .env file");
  }

  if (client) {
    return client;
  }

  const newClient = new MongoClient(uri);
  try {
    await newClient.connect();
    client = newClient;
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (error) {
    await newClient.close().catch(() => {});
    console.error("MongoDB connection error:", error.message);
    throw error;
  }
}

// Call this only when the application terminates.
export async function disconnectFromMongoDB() {
  if (client) {
    await client.close();
    client = undefined;
  }
}

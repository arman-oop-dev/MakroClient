import { symmetricDecrypt } from "better-auth/crypto";
import { MongoClient } from "mongodb";

const apply = process.argv.includes("--apply");
const databaseUrl = process.env.BETTER_AUTH_DB_URL;
const secret = process.env.BETTER_AUTH_SECRET;

if (!databaseUrl) {
  throw new Error("BETTER_AUTH_DB_URL is missing from the environment");
}

if (!secret) {
  throw new Error("BETTER_AUTH_SECRET is missing from the environment");
}

const mongo = new MongoClient(databaseUrl);
const summary = {
  scanned: 0,
  valid: 0,
  unreadable: 0,
  deleted: 0,
};
const unreadableKeys = [];

try {
  await mongo.connect();

  const jwks = mongo.db("markro").collection("jwks");
  const keys = await jwks.find({}).toArray();

  for (const key of keys) {
    summary.scanned += 1;

    let readable = false;
    let reason = "";

    try {
      const encrypted = JSON.parse(key.privateKey);
      const decrypted = await symmetricDecrypt({ key: secret, data: encrypted });
      JSON.parse(decrypted);
      readable = true;
    } catch (error) {
      reason = error instanceof Error ? error.message : String(error);
    }

    if (readable) {
      summary.valid += 1;
      continue;
    }

    summary.unreadable += 1;
    unreadableKeys.push({
      id: String(key._id),
      createdAt: key.createdAt ?? null,
      reason,
    });

    if (apply) {
      const result = await jwks.deleteOne({ _id: key._id });
      summary.deleted += result.deletedCount ?? 0;
    }
  }
} finally {
  await mongo.close();
}

console.log(
  JSON.stringify(
    {
      mode: apply ? "applied" : "dry-run",
      summary,
      unreadableKeys,
    },
    null,
    2,
  ),
);

if (!apply && summary.unreadable > 0) {
  console.log(
    "\nRun again with --apply to delete keys that cannot be decrypted with the current BETTER_AUTH_SECRET. Better Auth will create a new signing key on the next JWKS request.",
  );
}

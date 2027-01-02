import fs from "fs";
import path from "path";
import { initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
  : JSON.parse(
      fs.readFileSync(
        path.resolve("serviceAccountKey.json"),
        "utf-8",
      ),
    );

const app = initializeApp({
  credential: cert(serviceAccount),
});

const auth = getAuth(app);

export { app, auth };
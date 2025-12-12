/*
  scripts/setAdmin.js
  Usage:
    1) Create a Firebase service account JSON and save locally, e.g. serviceAccountKey.json
    2) Run: node scripts/setAdmin.js <UID> <path/to/serviceAccountKey.json>

  The script will set /admins/<UID> = true in your Realtime Database using the Admin SDK.
*/

const admin = require('firebase-admin');
const fs = require('fs');

async function main() {
  const args = process.argv.slice(2);
  if (args.length < 2) {
    console.error('Usage: node scripts/setAdmin.js <UID> <serviceAccountJsonPath>');
    process.exit(1);
  }
  const [uid, serviceAccountPath] = args;

  if (!fs.existsSync(serviceAccountPath)) {
    console.error('Service account file not found:', serviceAccountPath);
    process.exit(1);
  }

  const serviceAccount = require(serviceAccountPath);

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: serviceAccount.databaseURL || process.env.FIREBASE_DATABASE_URL,
  });

  const db = admin.database();
  try {
    await db.ref(`admins/${uid}`).set(true);
    console.log(`Successfully set admins/${uid} = true`);
    process.exit(0);
  } catch (err) {
    console.error('Failed to set admin flag:', err);
    process.exit(2);
  }
}

main();

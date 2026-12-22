import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const serviceAccountBase64 = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;

if (!serviceAccountBase64) {
  throw new Error(
    'FIREBASE_SERVICE_ACCOUNT_BASE64 is missing from backend .env'
  );
}

let serviceAccount;

try {
  const decodedCredentials = Buffer.from(
    serviceAccountBase64,
    'base64'
  ).toString('utf8');

  serviceAccount = JSON.parse(decodedCredentials);
} catch {
  throw new Error('Firebase service-account credentials are invalid.');
}

const firebaseApp =
  getApps().length > 0
    ? getApps()[0]
    : initializeApp({
        credential: cert(serviceAccount),
        projectId: serviceAccount.project_id,
      });

const firebaseAuth = getAuth(firebaseApp);

export { firebaseApp, firebaseAuth };
export default firebaseAuth;
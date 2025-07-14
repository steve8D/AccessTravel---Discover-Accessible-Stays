import admin from "firebase-admin";

import serviceAccount from "../../adminAccountKey.json";

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount as never),
});

export { admin };

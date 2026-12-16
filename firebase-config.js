// Web config from the Firebase console. Set window.FIREBASE to null to switch off sign-in and cloud saves.
// These values are public by design: firestore.rules is what protects each player's save. Never put a service account key here.
// scripts/build.sh fills in apiKey, so the key never sits in the repository.
window.FIREBASE={
  apiKey:'__FIREBASE_API_KEY__',
  authDomain:'kings-and-candles.firebaseapp.com',
  projectId:'kings-and-candles',
  storageBucket:'kings-and-candles.firebasestorage.app',
  messagingSenderId:'49334704418',
  appId:'1:49334704418:web:b1412b817e4535fc986d7b',
  emailLinks:false // the emails land in spam until they are sent from the game's own domain
};

const firebaseConfig = {
  apiKey: "AIzaSyB_Li6I-h2fTxKDm07Aj3c0wKbebM5dK1o",
  authDomain: "dental-d91a2.firebaseapp.com",
  projectId: "dental-d91a2",
  storageBucket: "dental-d91a2.firebasestorage.app",
  messagingSenderId: "393448895965",
  appId: "1:393448895965:web:baedc738bcd5aa6000b234",
  measurementId: "G-78YSR6M4T9"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

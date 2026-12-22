import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyC5EykdwU3lit4CqSjd9jV6tkRzHY3NdhU",
  authDomain: "premium-ecommerce-48893.firebaseapp.com",
  projectId: "premium-ecommerce-48893",
  storageBucket: "premium-ecommerce-48893.firebasestorage.app",
  messagingSenderId: "833651604631",
  appId: "1:833651604631:web:de5e8cf311f61d87e37dd2",
  measurementId: "G-3BHLFGQWL1"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export default app;
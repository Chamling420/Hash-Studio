import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyBT8BJ3nZ6WYVKRxyssVF4xHCRQlsAbfFQ',
  authDomain: 'hash-studio.firebaseapp.com',
  projectId: 'hash-studio',
  storageBucket: 'hash-studio.firebasestorage.app',
  messagingSenderId: '607821228386',
  appId: '1:607821228386:web:09c062aad8ded125bfe43b',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

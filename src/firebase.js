import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDPIjZyDQpcCz646HyKgd4WmNCuMMMJMLI",
  authDomain: "hijrahwatercustomer.firebaseapp.com",
  projectId: "hijrahwatercustomer",
  storageBucket: "hijrahwatercustomer.firebasestorage.app",
  messagingSenderId: "154487966228",
  appId: "1:154487966228:web:0c1c654ac3430f8a8f3501"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
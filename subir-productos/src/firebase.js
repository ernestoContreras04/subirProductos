import { initializeApp } from 'firebase/app';
import { getFirestore, collection } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Configuración de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDnGAwyCaGqSxhDX8woS9nbR-1kGc5D360",
  authDomain: "farmacia-9737f.firebaseapp.com",
  projectId: "farmacia-9737f",
  storageBucket: "farmacia-9737f.firebasestorage.app",
  messagingSenderId: "265524327894",
  appId: "1:265524327894:web:2b8f935db21ddf24362077",
  measurementId: "G-T5V39CTSDF"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Configurar Firestore con la base de datos específica 'farmacia'
export const db = getFirestore(app, 'farmacia');

// Configurar colección de productos
export const productsCollection = collection(db, 'productos');

// Configurar Storage
export const storage = getStorage(app);

console.log('✅ Firebase configurado con base de datos "farmacia"');
console.log('✅ Colección de productos configurada');

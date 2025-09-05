# Aplicación de Registro de Productos

Esta es una aplicación web en React con Vite para registrar productos en Firebase.

## Características

- Formulario de registro de productos con validación
- Subida de imágenes a Firebase Storage
- Almacenamiento de datos en Cloud Firestore
- Interfaz moderna con TailwindCSS
- Validación de formularios en tiempo real

## Configuración de Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Crea un nuevo proyecto o selecciona uno existente
3. Habilita Authentication, Firestore Database y Storage
4. En la configuración del proyecto, obtén las credenciales de la app web
5. Edita el archivo `src/firebase.js` y completa la configuración:

```javascript
const firebaseConfig = {
  apiKey: "tu-api-key",
  authDomain: "tu-proyecto.firebaseapp.com",
  projectId: "tu-proyecto",
  storageBucket: "tu-proyecto.appspot.com",
  messagingSenderId: "123456789",
  appId: "tu-app-id"
};
```

## Reglas de Firestore

Configura las reglas de Firestore para permitir escritura:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /productos/{document} {
      allow write: if true;
      allow read: if true;
    }
  }
}
```

## Reglas de Storage

Configura las reglas de Storage para permitir subida de imágenes:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /productos/{allPaths=**} {
      allow read, write: if true;
    }
  }
}
```

## Instalación y Ejecución

1. Instala las dependencias:
```bash
npm install
```

2. Ejecuta la aplicación en modo desarrollo:
```bash
npm run dev
```

3. Abre tu navegador en la URL que se muestre (generalmente http://localhost:5173)

## Estructura del Proyecto

- `src/App.jsx` - Componente principal con el formulario
- `src/firebase.js` - Configuración de Firebase
- `src/index.css` - Estilos de TailwindCSS
- `tailwind.config.js` - Configuración de TailwindCSS

## Campos del Formulario

- **Nombre**: Texto requerido
- **Descripción**: Texto requerido  
- **Precio**: Número requerido mayor a 0
- **Tipo**: Texto requerido
- **Marca**: Texto requerido
- **Imagen**: Archivo de imagen requerido

## Funcionalidades

- Validación de formularios en tiempo real
- Subida de imágenes a Firebase Storage
- Almacenamiento en Firestore con timestamp
- Mensajes de éxito y error
- Indicador de carga durante la subida
- Limpieza automática del formulario después del envío

# Brújula Universitaria - Frontend Móvil (React Native + Expo)

Frontend móvil para el sistema de navegación y orientación en campus universitario, desarrollado con **React Native (Expo SDK 58)** y **TypeScript**, alineado con la **Ficha Técnica del Proyecto Brújula Universitaria**.

---

## 🏗️ Arquitectura y Estructura del Proyecto

```
front/
├── app.json                    # Configuración de Expo (plugins, deep linking 'brujula://', typedRoutes)
├── package.json
├── tsconfig.json               # Configuración de TypeScript con alias @/*
├── .env.example                # Variables de entorno de conexión hacia Django
└── src/
    ├── api/                    # Clientes HTTP (Axios) para consumo de Django REST Framework
    │   ├── client.ts           # Instancia base con interceptores y manejo tipado de errores
    │   ├── campus.ts           # Servicios de campus, zonas, pabellones, niveles y ubicaciones
    │   ├── navigation.ts       # Nodos, aristas y métodos de origen (QR/NFC)
    │   ├── chat.ts             # Envío de consultas conversacionales y auditoría/calificación
    │   └── sync.ts             # Control de versión global del campus
    ├── app/                    # Rutas y navegación basadas en Expo Router (File-based Routing)
    │   ├── _layout.tsx         # Root Layout con Stack Navigator, Gestures y AppProvider
    │   ├── (tabs)/             # Navegación por Pestañas (Bottom Tabs)
    │   │   ├── _layout.tsx     # Configuración visual de pestañas
    │   │   ├── index.tsx       # Pantalla principal: Interfaz Chat con Rich Cards
    │   │   ├── directorio.tsx  # Explorador de aulas, pabellones y búsqueda
    │   │   ├── favoritos.tsx   # Ubicaciones guardadas para acceso rápido
    │   │   └── ajustes.tsx     # Preferencias (accesibilidad, rutas alternativas, sincronización)
    │   └── ruta.tsx            # Pantalla de trazado de ruta: Croquis 2D + carrusel de pasos
    ├── components/
    │   ├── chat/
    │   │   └── UbicacionCardView.tsx       # Rich Cards con feedback y selección de destino
    │   └── navigation/
    │       ├── CroquisMap.tsx              # Renderizado vectorial de nodos y aristas (react-native-svg)
    │       ├── RouteStepsCarousel.tsx      # Carrusel interactivo paso a paso (react-native-reanimated-carousel)
    │       └── ImageViewerModal.tsx        # Visualizador con zoom y gestos (react-native-image-zoom-viewer)
    ├── context/
    │   └── AppContext.tsx      # Estado global (sesión, favoritos, historial y sincronización)
    ├── storage/
    │   ├── preferences.ts      # Persistencia de preferencias con @react-native-async-storage/async-storage
    │   └── database.ts         # Base de datos SQLite local para modo offline (expo-sqlite)
    ├── theme/
    │   └── index.ts            # Paleta de colores, tipografía y espaciados
    └── types/
        ├── models.ts           # Tipos TypeScript reflejando el esquema de base de datos de Django
        └── navegacion.ts       # Contrato JSON estándar de navegación para el pipeline móvil-backend
```

---

## 🚀 Requisitos e Instalación

1. **Dependencias previas**: Node.js v20+ o v22+.
2. **Instalar módulos**:
   ```bash
   cd front
   npm install
   ```

3. **Configurar el entorno**:
   Copia el archivo `.env.example` como `.env`:
   ```bash
   cp .env.example .env
   ```
   * En emulador Android utiliza: `http://10.0.2.2:8000`
   * En dispositivo físico (Expo Go) utiliza la IP local de tu computadora: `http://192.168.X.X:8000`

---

## 📲 Ejecución en Desarrollo

- **Iniciar el servidor de desarrollo de Expo**:
  ```bash
  npm start
  ```
- **Abrir en Android**: presiona `a` en la terminal o ejecuta `npm run android`.
- **Abrir en Web (depuración rápida)**: presiona `w` en la terminal o ejecuta `npm run web`.

---

## 🛠️ Verificaciones de Código

- **Comprobar tipos de TypeScript**:
  ```bash
  npx tsc --noEmit
  ```

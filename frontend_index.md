# Mapa de Referencia y Arquitectura Frontend - Brújula Universitaria

Este documento constituye la **Biblia oficial de referencia técnica, navegación y arquitectura frontend** del proyecto **Brújula Universitaria**. Ha sido elaborado mediante inspección estricta del código fuente, configuraciones del empaquetador y especificaciones funcionales descritas en la Ficha Técnica del Proyecto. Su propósito es servir como mapa de navegación integral para desarrolladores, arquitectos de software y asistentes de inteligencia artificial.

---

## 1. Introducción y Pilares de Arquitectura

### Resumen Ejecutivo
**Brújula Universitaria** es una aplicación móvil multiplataforma (iOS, Android y Web) diseñada para resolver la problemática de orientación espacial y navegación indoor en campus universitarios complejos. A diferencia de las soluciones convencionales de cartografía exterior que dependen de triangulación satelital, este frontend opera sin dependencia de señal GPS mediante una combinación de interfaces conversacionales (Chatbot en lenguaje natural con Rich Cards), exploración gráfica en croquis 2D vectoriales y algoritmos topológicos de cálculo de rutas sobre grafos.

El proyecto está construido como una aplicación móvil compilada mediante **React Native 0.88.1** impulsada por el ecosistema **Expo SDK ~58.0.26** bajo arquitectura de **Continuous Native Generation (CNG)** y **Expo Router ~58.0.32** (File-based Routing con rutas estrictamente tipadas). El estilizado se gestiona mediante un sistema de diseño modular impulsado por clases atómicas vía **twrnc (Tailwind React Native Classnames)** complementado con tokens de diseño centralizados. La operación offline-first se sustenta en una **Fuente Única de Datos estáticos JSON/GeoJSON** (`campus_fixture.json` y `pabellon_b_indoor.geojson.ts`), persistencia clave-valor con **AsyncStorage** (`preferences.ts`) y una capa relacional **SQLite (`expo-sqlite`)** preparada en `database.ts` para futura sincronización completa de catálogo.

#### Matriz de Tecnologías y Versiones Detectadas
- **Core Framework**: React `19.3.0` / React DOM `19.3.0` / React Native `0.88.1` / React Native Web `^0.21.4`
- **Plataforma y SDK**: Expo SDK `~58.0.26` (`expo-constants` `~58.0.13`, `expo-crypto` `~58.0.8`, `expo-status-bar` `~58.0.5`, `expo-linking` `~58.0.17`)
- **Enrutador**: Expo Router `~58.0.32` con `experiments.typedRoutes: true` y `extra.router.asyncRoutes.web: true`
- **Lenguaje / Compilador**: TypeScript `~6.0.3` con soporte de alias `@/*` y modo estricto
- **Motor de Estilos**: `twrnc` `^4.16.0` alineado con `tailwind.config.js` y tokens en `src/theme/index.ts`
- **Capa de Red / Cliente HTTP**: Axios `^1.20.0` con interceptores JWT y manejo unificado de errores, `@react-native-community/netinfo` `12.0.1`
- **Gestión de Estado / Persistencia**: React Context API (`AppContext`), `@react-native-async-storage/async-storage` `2.2.0`, `expo-sqlite` `~58.0.18` (capa preparada en modo WAL)
- **Visualización Vectorial y Croquis**: `react-native-svg` `15.16.0` (`GeoJsonIndoorMap` 2.5D, `InteractiveFloorMap`, `CroquisMap`)
- **Gestos, Safe Area y Animaciones**: `react-native-reanimated` `4.7.1`, `react-native-worklets` `0.13.0`, `react-native-gesture-handler` `~3.3.0`, `react-native-screens` `~4.30.1`, `react-native-safe-area-context` `~5.11.1`
- **Componentes Especializados**: `react-native-reanimated-carousel` `^5.2.0` (carrusel de pasos paso a paso), `react-native-image-zoom-viewer` `^3.0.1` (zoom modal en croquis arquitectónicos)
- **Pruebas Automatizadas**: `jest` `~30.5.2`, `jest-expo` `~58.0.15`, `@testing-library/react-native` `^14.1.0`, `@types/jest` `30.0.0`

---

### Pilares Arquitectónicos

1. **Navegación Topológica Desacoplada del GPS (Grafo Lógico)**:
   La aplicación no confía en coordenadas geográficas absolutas (latitud/longitud) debido a la degradación de señal satelital en interiores. En su lugar, el frontend renderiza recorridos sustentados en una red de **Nodos** (puntos de decisión, cruces de pasillos, escaleras, ascensores, accesos) y **Aristas dirigidas** con atributos físicos (distancia en metros, tiempo estimado en segundos, sentido y tipo de conexión). Los destinos humanos del catálogo ("Laboratorio de Redes", "Aula A-204") están completamente desacoplados de la topología y se vinculan a través de nodos de acceso.

2. **Estrategia Offline-First con Fuente Única de Datos JSON/GeoJSON y Sincronización Versionada**:
   Diseñado para operar sin pérdida de funcionalidad ante ausencia de red celular/Wi-Fi en interiores. El frontend organiza la persistencia y datos en tres capas:
   - **Catálogo y Topología Canónica (JSON / GeoJSON)**: `campus_fixture.json` (Pabellones A, B y C, niveles, nodos, aristas y alias) y `pabellon_b_indoor.geojson.ts` (polígonos vectoriales indoor 2.5D) alimentan dinámicamente el motor `globalNavigationEngine` y toda la UI.
   - **Persistencia de Sesión y Preferencias (AsyncStorage)**: Almacena identificador de sesión (`brujula:session_id`), preferencias, favoritos, historial local, versión del campus y cuentas/sesión local (`brujula:users`, `brujula:current_user`).
   - **Capa Relacional Preparada (SQLite / WAL)**: El módulo `src/storage/database.ts` (`localDb`) define el esquema `brujula.db` y el volcado atómico `replaceCatalog`, listo para activarse cuando se integre la descarga completa del catálogo desde Django. Por ahora, `checkCampusUpdates()` consulta `syncApi.getVersion(campusId)` para comparar `campus_version`.

3. **Asistente Conversacional Local y Contrato Backend Preparado**:
   La experiencia principal (`/(tabs)/index`) combina un explorador dinámico de rutas filtrables por pabellón/nivel/tipo con un chat interactivo en lenguaje natural. Actualmente las consultas se resuelven 100% localmente vía `globalNavigationEngine.resolve()` (`FOUND`, `AMBIGUOUS`, `NOT_FOUND`) con cálculo inmediato de ruta Dijkstra y desambiguación mediante chips interactivos. En paralelo, el cliente `chatApi` y el contrato tipado `RespuestaConsulta` (6 estados + `UbicacionCardView`) quedan definidos para la futura integración directa con el pipeline NLP de Django.

4. **Accesibilidad Universal e Inclusión Física Dinámica**:
   El frontend incorpora como regla de negocio obligatoria el filtro de accesibilidad física para personas con movilidad reducida (`preferences.accesible`). Al activarse, las solicitudes al motor de rutas y las consultas locales instruyen la exclusión de conexiones que involucren escaleras fijas o accesos sin rampas/ascensores habilitados, alterando dinámicamente el trazado visual del mapa y las indicaciones por voz/texto.

5. **Proyección Matemática de Coordenadas Normalizadas en Croquis 2D**:
   Para independizar los planos arquitectónicos de las distintas resoluciones y densidades de pantalla móvil, las coordenadas de los nodos se registran en formato flotante normalizado $(X, Y \in [0.0, 1.0])$. La capa de renderizado vectorial (`CroquisMap`) proyecta estas coordenadas en tiempo de ejecución al tamaño exacto del viewport del dispositivo, superponiendo líneas punteadas, halos de posición y marcadores de llegada de manera fluida y nítida.

---

## 2. Árbol de Directorios Anotado (ASCII Tree)

```text
front/
├── .env.example                                      # Plantilla de variables de entorno (URL base de Django y UUID de campus)
├── .expo/                                            # Metadatos locales de compilación y tipos autogenerados por Expo CLI
│   └── types/                                        # Declaraciones de tipos autogeneradas para rutas tipadas (typedRoutes)
│       └── router.d.ts                               # Mapeo estricto de rutas de Expo Router en TypeScript
├── .gitignore                                        # Exclusiones de Git (node_modules, .expo, builds locales, variables de entorno)
├── AGENTS.md                                         # Directrices de desarrollo, precisión quirúrgica y Regla Fundamental de Datos JSON
├── app.json                                          # Configuración del ecosistema Expo (scheme 'brujula://', plugins, asyncRoutes web, EAS projectId)
├── assets/                                           # Recursos estáticos de la aplicación
│   ├── android-icon-background.png                   # Fondo del icono adaptativo para el launcher de Android
│   ├── android-icon-foreground.png                   # Primer plano del icono adaptativo de Android
│   ├── android-icon-monochrome.png                   # Versión monocromática del icono para temas dinámicos de Android
│   ├── favicon.png                                   # Icono de pestaña para la versión web
│   ├── icon.png                                      # Icono principal de la aplicación en iOS y Android
│   └── splash-icon.png                               # Imagen gráfica proyectada durante la pantalla de bienvenida (Splash Screen)
├── Brújula Universitaria — pantallas.html            # Prototipo visual interactivo y especificación de UI entregada por diseño
├── dist/                                             # Salida de exportación web generada por Expo (artefacto de build)
├── eas.json                                          # Perfiles de compilación EAS Build (development, preview APK, production)
├── expo-env.d.ts                                     # Declaraciones de tipos de entorno de Expo
├── frontend_index.md                                 # Mapa oficial de referencia y arquitectura frontend (este documento)
├── jest.config.js                                    # Configuración de Jest con preset jest-expo y mapeo de alias @/*
├── jest.setup.js                                     # Inicialización y mocks globales para la suite de pruebas Jest
├── LICENSE                                           # Términos de licencia y derechos de autor del proyecto
├── package.json                                      # Manifiesto de dependencias npm, scripts de ejecución y versiones exactas
├── package-lock.json                                 # Árbol de resolución determinista de dependencias npm
├── README.md                                         # Documentación general de instalación, configuración y ejecución del frontend
├── src/                                              # Código fuente TypeScript del frontend
│   ├── __tests__/                                    # Suite de pruebas unitarias y de integración automatizadas (15 archivos)
│   │   ├── accessibility_preferences.test.tsx        # Pruebas de accesibilidad global, simulación de bloqueos de arista y favoritos
│   │   ├── auth_routing.test.tsx                     # Pruebas de validación de correos UPN/visitante, LoginScreen y RegistroScreen
│   │   ├── Button.test.tsx                           # Pruebas de renderizado, interacción táctil y estado deshabilitado del botón UI
│   │   ├── chatbot.test.tsx                          # Pruebas de integración del chatbot, filtros dinámicos, NLP, ambigüedades y guiado
│   │   ├── client.test.ts                            # Pruebas del clasificador de errores ApiError y tokens JWT
│   │   ├── CroquisMap.test.tsx                       # Pruebas de trazado de aristas y renderizado de nodos vectoriales SVG
│   │   ├── GeoJsonIndoorMap.test.tsx                 # Pruebas de renderizado 2.5D GeoJSON (niveles 1 y 2) y selección táctil de aulas
│   │   ├── graph.test.ts                             # Pruebas del motor Dijkstra, multinivel, accesibilidad, aristas bloqueadas y NLP
│   │   ├── InteractiveFloorMap.test.tsx              # Pruebas nativas de interacción táctil y selección de ambientes (Pab. A y B)
│   │   ├── InteractiveFloorMap.web.test.tsx          # Pruebas de compatibilidad y renderizado HTML en navegador web
│   │   ├── navigation_flow.test.tsx                  # Pruebas integradas de flujo: Directorio Offline-First, Detalle y Resumen de Ruta
│   │   ├── offline_audit.test.tsx                    # Pruebas de auditoría de historial persistente, modo offline y cierre de sesión
│   │   ├── preferences.test.ts                       # Pruebas de persistencia en AsyncStorage (sesión, favoritos, historial)
│   │   ├── prototype_e2e_validation.test.tsx         # Validación E2E del prototipo: integridad 40×40 del grafo, filtros Pab. C/N3, croquis y guiado
│   │   └── UbicacionCardView.test.tsx                # Pruebas de Rich Cards conversacionales (atributos, favoritos, selección)
│   ├── api/                                          # Capa de comunicación HTTP con la API REST de Django
│   │   ├── campus.ts                                 # Endpoints de estructura física (activo en Directorio con fallback offline)
│   │   ├── chat.ts                                   # Endpoints conversacionales preparados para integración backend (/chat/consultar/)
│   │   ├── client.ts                                 # Cliente Axios base, soporte de Bearer tokens y clasificador de ApiError
│   │   ├── navigation.ts                             # Endpoints del grafo topológico preparados para integración backend
│   │   └── sync.ts                                   # Endpoints de verificación de versión global de campus (activo en AppContext)
│   ├── core/                                         # Núcleo de lógica empresarial, autenticación, grafo topológico y resolución NLP
│   │   ├── auth/                                     # Reglas de validación de identidad y roles
│   │   │   └── authValidation.ts                     # Normalización y validación de correos UPN (estudiante/docente) y visitantes
│   │   ├── graph/                                    # Motor topológico de navegación
│   │   │   ├── dijkstra.ts                           # Algoritmo de rutas mínimas con pesos, accesibilidad (silla de ruedas) y bloqueo de aristas
│   │   │   ├── instructionGenerator.ts               # Generador de indicaciones comprensibles paso a paso con puntos de referencia
│   │   │   └── types.ts                              # Definiciones de tipo TypeScript para el dataset canónico del campus
│   │   ├── navigation/                               # Orquestación de navegación y acceso a datos
│   │   │   └── NavigationEngine.ts                   # Servicio unificado de consulta y cálculo de rutas sobre campus_fixture.json
│   │   └── nlp/                                      # Procesamiento de lenguaje natural y resolución defensiva
│   │       └── entityResolver.ts                     # Normalizador de texto, búsqueda difusa por alias y detector de ambigüedades
│   ├── data/                                         # Fuente Única de Datos estáticos estructurados (JSON / GeoJSON)
│   │   ├── campus_fixture.json                       # Dataset canónico local (Pabellones A, B y C; niveles 1–3, aulas, nodos, aristas y alias)
│   │   ├── pabellon_b_indoor.geojson.ts              # Geometría vectorial GeoJSON indoor (Pabellones B y C, niveles 1, 2 y 3)
│   │   └── users_fixture.json                        # Cuentas semilla locales (estudiante, docente, visitante) para pruebas/demo offline
│   ├── app/                                          # Sistema de navegación y rutas de pantalla basado en Expo Router
│   │   ├── (tabs)/                                   # Grupo de navegación protegido por Auth Guard (redirige a /login si !isAuthenticated)
│   │   │   ├── _layout.tsx                           # Tabs Layout con guardia de autenticación y tab bar nativo oculto
│   │   │   ├── ajustes.tsx                           # Pantalla auxiliar de preferencias avanzadas y simulación de bloqueo de escaleras
│   │   │   ├── directorio.tsx                        # Pantalla auxiliar de catálogo conectado a campusApi con fallback local
│   │   │   ├── favoritos.tsx                         # Listado de ubicaciones guardadas por el usuario con trazado directo a /guiado
│   │   │   ├── historial.tsx                         # Auditoría visual de consultas previas con filtros Todos/Resueltas y buscador
│   │   │   ├── index.tsx                             # Pantalla principal: Origen seleccionable, filtros dinámicos de rutas y chatbot local
│   │   │   └── mapa.tsx                              # Reexportación de croquis.tsx dentro del grupo (tabs)
│   │   ├── _layout.tsx                               # Root Layout: Stack Navigator, GestureHandlerRootView y proveedor de AppContext
│   │   ├── croquis.tsx                               # Pantalla de visualización interactiva del plano 2D/2.5D con filtros dinámicos y favoritos
│   │   ├── guiado.tsx                                # Modo de navegación en vivo paso a paso (Turn-by-Turn) con mapa recortado
│   │   ├── login.tsx                                 # Pantalla de bienvenida e inicio de sesión (Estudiante/Docente, Visitante o Invitado)
│   │   ├── offline.tsx                               # Panel dual de Modo Offline, sincronización, accesibilidad y Perfil/Cerrar sesión
│   │   ├── registro.tsx                              # Pantalla de creación de cuenta local validada por rol (UPN o visitante)
│   │   ├── resultado.tsx                             # Vista de detalle de un destino resuelto con métricas reales, favorito y acciones
│   │   └── ruta.tsx                                  # Pantalla de trazado de ruta completa: CroquisMap vectorial + carrusel de pasos
│   ├── components/                                   # Componentes modulares y reutilizables de interfaz de usuario
│   │   ├── chat/                                     # Componentes asociados a tarjetas de ubicación
│   │   │   └── UbicacionCardView.tsx                 # Tarjeta de destino (Rich Card) usada en Favoritos y Directorio
│   │   ├── map/                                      # Componentes de cartografía y croquis interactivos
│   │   │   ├── GeoJsonIndoorMap.tsx                  # Mapa vectorial GeoJSON 2.5D con extrusión isométrica, zoom, filtros y pulso de ruta
│   │   │   └── InteractiveFloorMap.tsx               # Renderizado vectorial SVG dinámico (Pabellón A y fallback GeoJSON)
│   │   ├── navigation/                               # Componentes para soporte de rutas, origen y pasos
│   │   │   ├── CroquisMap.tsx                        # Proyector SVG de nodos y aristas normalizadas sobre el plano del piso
│   │   │   ├── ImageViewerModal.tsx                  # Modal inmersivo con zoom táctil para visualizar croquis de alta resolución
│   │   │   ├── OriginPickerModal.tsx                 # Modal "¿Dónde te encuentras?" para fijar dinámicamente el punto de partida
│   │   │   └── RouteStepsCarousel.tsx                # Carrusel animado con tarjetas paso a paso sincronizadas con el croquis
│   │   └── ui/                                       # Componentes atómicos del sistema de diseño (Design System)
│   │       ├── BottomNavBar.tsx                      # Barra de navegación inferior flotante tipo cápsula con iconos y tabs activos
│   │       ├── Button.tsx                            # Botón estandarizado con 4 variantes de color (dk, tq, sf, tn) y spinner de carga
│   │       ├── Card.tsx                              # Contenedor con esquinas redondeadas en variantes white, dark y tealSoft
│   │       ├── Chip.tsx                              # Píldora de estado, filtrado y categorías interactivas
│   │       ├── Icons.tsx                             # Librería de iconos vectoriales SVG nativos sin dependencias externas
│   │       └── Input.tsx                             # Caja de entrada de texto con soporte de iconos prefijados y acciones a la derecha
│   ├── config/                                       # Configuración estática y variables de entorno del cliente
│   │   └── env.ts                                    # Centralización tipada de variables EXPO_PUBLIC_* con valores de respaldo
│   ├── context/                                      # Proveedores de estado global mediante React Context
│   │   └── AppContext.tsx                            # Contexto raíz: sesión anónima, favoritos, historial, preferencias y sync
│   ├── storage/                                      # Capa de almacenamiento y persistencia en el dispositivo
│   │   ├── database.ts                               # Gestión de base de datos relacional SQLite local (expo-sqlite) para modo offline
│   │   └── preferences.ts                            # Almacenamiento clave-valor de configuración con AsyncStorage
│   ├── theme/                                        # Sistema de diseño, paleta cromática y utilitarios CSS
│   │   ├── index.ts                                  # Tokens de colores (Navy, Teal, Coral), espaciados y radios de borde
│   │   └── tailwind.ts                               # Instancia configurada de twrnc basada en el tailwind.config.js
│   └── types/                                        # Declaraciones de tipos e interfaces TypeScript
│       ├── models.ts                                 # Espejo estricto de las entidades y modelos de datos de Django REST Framework
│       └── navegacion.ts                             # Contrato JSON estándar del pipeline de navegación móvil-backend
├── tailwind.config.js                                # Configuración de Tailwind CSS con paleta institucional y radios personalizados
└── tsconfig.json                                     # Configuración de compilador TypeScript con modo estricto y resolución de rutas @/*
```

---

## 3. Catálogo de Rutas y Páginas Frontend

El sistema de navegación de Brújula Universitaria está gobernado por **Expo Router**, organizando las pantallas en un Root Stack Navigator y un grupo de pestañas persistentes `(tabs)` con barra de navegación flotante estandarizada (`BottomNavBar`).

| Ruta (URL) | Componente / Archivo | Nivel de Acceso / Acceso desde UI | Propósito y Descripción de Negocio |
| :--- | :--- | :--- | :--- |
| `/(tabs)` ó `/(tabs)/index` | [`front/src/app/(tabs)/index.tsx`](front/src/app/(tabs)/index.tsx) | Protegido (`TabLayout` → `/login`) · Tab *Inicio* | **Pantalla Principal (Asistente y Explorador de Rutas)**: Permite elegir punto de partida (`OriginPickerModal`), filtrar dinámicamente rutas por pabellón, nivel y tipo desde el JSON canónico, y consultar en lenguaje natural con resolución local (`NavigationEngine`), chips de desambiguación y paso directo a `/guiado`. |
| `/(tabs)/historial` | [`front/src/app/(tabs)/historial.tsx`](front/src/app/(tabs)/historial.tsx) | Protegido (`TabLayout`) · Tab *Historial* | **Historial de Consultas**: Auditoría local de consultas previas realizadas en el asistente. Incluye buscador reactivo, filtros (`Todos`, `Resueltas`), badges de estado (`Completada`, `Pendiente`), vaciado de historial y acceso rápido para repetir ruta (`/resultado`). |
| `/(tabs)/favoritos` | [`front/src/app/(tabs)/favoritos.tsx`](front/src/app/(tabs)/favoritos.tsx) | Protegido (`TabLayout`) · Tab *Guardados* | **Lugares Guardados**: Colección de ubicaciones marcadas con estrella por el usuario mediante `UbicacionCardView`. Permite iniciar directamente el guiado paso a paso (`/guiado`) desde el origen activo. |
| `/(tabs)/mapa` | [`front/src/app/(tabs)/mapa.tsx`](front/src/app/(tabs)/mapa.tsx) | Protegido (`TabLayout`) · Ruta auxiliar | **Alias de Croquis en Tabs**: Reexporta `croquis.tsx`. Nota: el tab *Mapa* de `BottomNavBar` navega directamente a `/croquis` en el Stack raíz. |
| `/(tabs)/directorio` | [`front/src/app/(tabs)/directorio.tsx`](front/src/app/(tabs)/directorio.tsx) | Protegido (`TabLayout`) · Desde `/offline` (*Perfil*) | **Directorio General del Campus**: Buscador estructurado de ambientes conectado a `campusApi.searchUbicaciones` con degradación silenciosa al dataset local (`NavigationEngine`). Incluye retorno, `BottomNavBar`, tarjetas `UbicacionCardView` y navegación a `/resultado`. |
| `/(tabs)/ajustes` | [`front/src/app/(tabs)/ajustes.tsx`](front/src/app/(tabs)/ajustes.tsx) | Protegido (`TabLayout`) · Desde `/offline` (*Perfil*) | **Preferencias Avanzadas y Simulación**: Conmutadores de accesibilidad y rutas alternativas, simulador de bloqueo de escaleras (`e_esc1_esc2`), disparador de sincronización, borrado de historial, cierre de sesión, retorno y `BottomNavBar`. |
| `/login` | [`front/src/app/login.tsx`](front/src/app/login.tsx) | Público · Entrada inicial | **Bienvenida e Inicio de Sesión**: Selector segmentado (*Estudiante / Docente* vs *Visitante / Externo*), validación de credenciales locales (`loginUser`), acceso a `/registro`, ingreso sin cuenta (*Continuar como invitado*) y acceso directo al estado offline (`/offline`). |
| `/registro` | [`front/src/app/registro.tsx`](front/src/app/registro.tsx) | Público · Desde `/login` | **Registro de Cuenta Local**: Formulario de alta con selector de rol, validación de formato de correo UPN (`N00000000@upn.pe` / `nombre.apellido@upn.edu.pe`) o correo de visitante, confirmación de contraseña y persistencia en `AsyncStorage`. |
| `/croquis` | [`front/src/app/croquis.tsx`](front/src/app/croquis.tsx) | Stack Raíz · Tab *Mapa* | **Plano 2D/2.5D Interactivo**: Selector de origen (`OriginPickerModal`), conmutador dinámico de pisos, acceso rápido de ruta accesible, filtros dinámicos por pabellón/conectores, mapa interactivo (`GeoJsonIndoorMap` o `InteractiveFloorMap` según el pabellón), guardado en favoritos e inicio de `/guiado`. |
| `/offline` | [`front/src/app/offline.tsx`](front/src/app/offline.tsx) | Stack Raíz · Tab *Perfil* | **Perfil y Centro de Modo Offline**: Muestra metadatos reales de la topología local (conteo de niveles y ambientes por pabellón), buscador offline local, switches de accesibilidad y auto-actualización, botón de verificación de versión, datos de la cuenta actual y botón *Cerrar sesión*. |
| `/resultado` | [`front/src/app/resultado.tsx`](front/src/app/resultado.tsx) | Stack Raíz · Desde Historial/Directorio/Offline | **Detalle de Ubicación Resuelta**: Presenta el ambiente resuelto con chips de pabellón/piso/tipo, botón de favorito, métricas reales calculadas respetando `preferences.accesible` y `selectedOrigin`, y botones para iniciar `/guiado` o ver `/ruta`. |
| `/guiado` | [`front/src/app/guiado.tsx`](front/src/app/guiado.tsx) | Stack Raíz · En Ruta | **Guiado en Vivo (Turn-by-Turn)**: Modo paso a paso interactivo con barra porcentual de progreso, mapa recortado enfocado al destino (`GeoJsonIndoorMap` o `InteractiveFloorMap`), tarjeta oscura de maniobra actual y lista interactiva de tramos. |
| `/ruta` | [`front/src/app/ruta.tsx`](front/src/app/ruta.tsx) | Stack Raíz · Con Parámetros | **Trazado de Ruta Integrada**: Recibe `destinoId` y `destinoNombre`. Calcula la ruta respetando `preferences.accesible` y `selectedOrigin`, proyectando los nodos normalizados en `CroquisMap`, el carrusel horizontal `RouteStepsCarousel` y `ImageViewerModal` si existe `mapaUrl`. |
| `_layout.tsx` (Root) | [`front/src/app/_layout.tsx`](front/src/app/_layout.tsx) | Sistema / Infraestructura | **Root Stack Layout**: Configura `GestureHandlerRootView`, `AppProvider`, `StatusBar` y declara las pantallas del Stack (`login`, `registro`, `(tabs)`, `resultado`, `croquis`, `offline`, `guiado`, `ruta`). |
| `_layout.tsx` (Tabs) | [`front/src/app/(tabs)/_layout.tsx`](front/src/app/(tabs)/_layout.tsx) | Sistema / Auth Guard | **Tabs Layout**: Protege las rutas de `(tabs)` redirigiendo a `/login` si `isAuthenticated === false` y oculta la tab bar nativa para ceder el control a `BottomNavBar`. |

---

## 4. Arquitectura y Ubicación de Componentes Clave

### 4.1. Cliente HTTP y Manejo de Sesión
- **Archivo Base**: [`front/src/api/client.ts`](front/src/api/client.ts)
- **Configuración de Entorno**: [`front/src/config/env.ts`](front/src/config/env.ts)
- **Mecanismos Implementados**:
  - **Instancia Centralizada**: Se crea un cliente Axios con `baseURL` configurada dinámicamente como `${ENV.API_URL}${ENV.API_PREFIX}` (por defecto `/api/v1`) y timeout de solicitud estricto de 10,000 milisegundos (`REQUEST_TIMEOUT_MS`).
  - **Inyección de Tokens JWT**: Soporte para arquitectura Bearer Token (`simplejwt`). La función `setAccessToken(token)` permite inyectar o invalidar el token en memoria. El interceptor `api.interceptors.request.use` verifica la existencia del token y lo agrega a la cabecera `Authorization: Bearer <token>` en solicitudes autenticadas.
  - **Identificador de Sesión Anónima**: La aplicación funciona de manera abierta sin obligar al usuario a iniciar sesión. La función `storage.getSessionId()` genera y persiste un UUID v4 criptográfico (`expo-crypto`) en AsyncStorage. Este identificador se envía en cada petición conversacional (`sesion_uuid`) para permitir al backend registrar la trazabilidad, candidatos evaluados y auditoría en `consultas_historial`.
  - **Clasificador y Mapeo de Errores Tipados (`ApiError`)**: La utilidad `toApiError` intercepta excepciones de red (`AxiosError`), transformándolas en instancias de la clase de dominio `ApiError` con categorías específicas:
    - `'timeout'`: Aborto por sobretiempo (`ECONNABORTED`).
    - `'network'`: Sin conexión física con el host backend.
    - `'not_found'`: Código HTTP 404 (ambiente o croquis inexistente).
    - `'server'`: Códigos HTTP 500-599 (caídas en PostgreSQL/Django).
    - `'client'`: Códigos HTTP 400-499 (solicitudes mal estructuradas).

  - **Estado de Integración de Endpoints**: Actualmente `campusApi.searchUbicaciones` se consume en `directorio.tsx` (con fallback local) y `syncApi.getVersion` en `AppContext.tsx`. Los módulos `chatApi`, `navigationApi` y `setAccessToken` están implementados y probados para su conexión con el backend Django REST Framework.

### 4.2. Gestión del Estado Global
- **Archivo del Store**: [`front/src/context/AppContext.tsx`](front/src/context/AppContext.tsx)
- **Capa de Persistencia Clave-Valor**: [`front/src/storage/preferences.ts`](front/src/storage/preferences.ts)
- **Capa Relacional SQLite (preparada)**: [`front/src/storage/database.ts`](front/src/storage/database.ts)
- **Estructura del Estado (`AppContextType`)**:
  - `sessionId`: Cadena UUID única y persistente que identifica la sesión del dispositivo (`brujula:session_id`).
  - `preferences` / `updatePreferences`: Objeto con las banderas de negocio (`accesible: boolean`, `rutasAlternativas: boolean`, `campusId: string | null`).
  - `favorites` / `toggleFavorite` / `isFavorite`: Lista tipada de `UbicacionCard` marcadas por el usuario (`brujula:favorites`).
  - `history` / `addHistoryEntry` / `clearHistory`: Registro FIFO limitado a 50 consultas (`MAX_HISTORY = 50`, clave `brujula:history`).
  - `isSyncing` / `checkCampusUpdates()`: Verifica versión del campus contra `syncApi.getVersion(campusId)` usando `preferences.campusId || ENV.CAMPUS_ID` y actualiza `brujula:campus_version`.
  - `isAuthenticated` / `isAuthHydrated` / `setIsAuthenticated`: Estado de autenticación en memoria e hidratación inicial desde AsyncStorage.
  - `currentUser` / `loginUser` / `registerUser` / `logoutUser`: Gestión de cuentas locales respaldada por `users_fixture.json` y AsyncStorage (`brujula:users`, `brujula:current_user`).
  - `selectedOrigin` / `setSelectedOrigin`: Punto de partida activo (`OriginPoint`) compartido entre Inicio, Croquis, Resultado, Ruta y Favoritos.
- **Base de Datos SQLite Local (`brujula.db`)**:
  - El módulo `localDb` en `database.ts` implementa el driver de `expo-sqlite` en modo `WAL` con 5 tablas (`pabellones`, `niveles`, `ubicaciones`, `nodos`, `aristas`), `replaceCatalog(...)` transaccional y búsqueda `searchUbicaciones(...)`. Actualmente permanece desacoplado de las pantallas (preparado para futura sincronización masiva desde el backend), mientras la operación offline activa lee directamente de `campus_fixture.json` y `pabellon_b_indoor.geojson.ts`.

### 4.3. Seguridad y Control de Acceso (Auth Guard y Roles)
- **Pantallas y Reglas**: [`front/src/app/login.tsx`](front/src/app/login.tsx), [`front/src/app/registro.tsx`](front/src/app/registro.tsx), [`front/src/core/auth/authValidation.ts`](front/src/core/auth/authValidation.ts) y [`front/src/app/(tabs)/_layout.tsx`](front/src/app/(tabs)/_layout.tsx)
- **Patrón Implementado**:
  - `TabLayout` aplica un guardia de entrada que redirige a `/login` cuando `isAuthenticated === false`.
  - El usuario puede iniciar sesión, registrar una cuenta nueva o ingresar sin credenciales mediante el botón **"Continuar como invitado"** (que activa `isAuthenticated = true` con `currentUser = null`).
  - Reglas de validación por rol (`validateEmailByRole`):
    1. **Estudiante / Docente**: Valida formato institucional UPN (`N` + 8 dígitos `@upn.pe` para estudiantes; `nombre.apellido@upn.edu.pe` para docentes).
    2. **Visitante / Externo**: Acepta cualquier correo electrónico sintácticamente válido.
  - Actualmente la autenticación valida contra cuentas semilla locales (`users_fixture.json`) y usuarios registrados en `AsyncStorage` (sin integración JWT activa aún, aunque `client.ts` expone `setAccessToken` para futura autenticación remota).

### 4.4. Reglas Críticas de Negocio / Formato
- **Contratos de Dominio**: [`front/src/types/navegacion.ts`](front/src/types/navegacion.ts) y [`front/src/types/models.ts`](front/src/types/models.ts)
- **Proyección de Coordenadas Vectoriales**:
  En [`front/src/components/navigation/CroquisMap.tsx`](front/src/components/navigation/CroquisMap.tsx), la función `getCoords(nodo)` multiplica las coordenadas relativas normalizadas (`x: 0.0..1.0`, `y: 0.0..1.0`) por las dimensiones en tiempo real del contenedor (`MAP_WIDTH = SCREEN_WIDTH - 32`, `MAP_HEIGHT = 260`), proyectando la línea de ruta punteada (`strokeDasharray="6, 4"`) y los círculos de nodo con radio y colores diferenciados:
  - Origen: `#0E1B2C` (Navy).
  - Destino: `#FF6B57` (Pin Coral).
  - Nodo Activo / Intermedio: `#1FC8B2` (Teal).
- **Mapeo de Tipos de Conexión y Cambios de Nivel**:
  El carrusel de indicaciones ([`front/src/components/navigation/RouteStepsCarousel.tsx`](front/src/components/navigation/RouteStepsCarousel.tsx)) evalúa la propiedad `cambio_nivel: boolean` de cada `PasoRuta`. Si el paso transita por una escalera o ascensor entre distintos pisos, despliega una alerta visual destacada (`⚠️ Cambio de nivel por <tipo_conexion>`) e incluye el punto de referencia físico asociado (`🔍 Cerca de: <punto_referencia>`).
- **Tolerancia Conversacional y Manejo de Estados**:
  - **Motor Local Activo (`entityResolver.ts` / `index.tsx`)**: Resuelve en 3 estados (`FOUND`, `AMBIGUOUS`, `NOT_FOUND`) con normalización sin tildes, búsqueda difusa por alias y chips interactivos de desambiguación.
  - **Contrato Backend Preparado (`RespuestaConsulta` en `navegacion.ts`)**: Define 6 estados de resolución para la futura integración con Django (`exito`, `ambiguo`, `requiere_origen`, `no_encontrado`, `sin_ruta`, `ruta_bloqueada`).

### 4.5. Componentes de UI Estandarizados
- **Botones (`Button`)**: [`front/src/components/ui/Button.tsx`](front/src/components/ui/Button.tsx)
  Implementa 4 variantes de color corporativas:
  - `dk` (Dark Navy: `#0E1B2C`, texto blanco): Acción principal predeterminada.
  - `tq` (Turquesa Teal: `#1FC8B2`, texto navy): Acciones de alta visibilidad (guiado en vivo).
  - `sf` (Soft Gray: `#E6ECF2`, texto navy): Botones secundarios.
  - `tn` (Teal Soft: `#D5F5F0`, texto `#0B6E62`): Acciones terciarias o de confirmación.
  Soporta inyección de iconos SVG (`icon`, `iconRight`), estados deshabilitados con opacidad al 50% y `ActivityIndicator` reactivo.
- **Contenedores Elevados (`Card`)**: [`front/src/components/ui/Card.tsx`](front/src/components/ui/Card.tsx)
  Cajas con bordes redondeados a 24px (`rounded-[24px]`) con variantes cromáticas `white`, `dark` y `tealSoft`, integrando respuesta táctil opcional mediante `TouchableOpacity`.
- **Píldoras y Filtros (`Chip`)**: [`front/src/components/ui/Chip.tsx`](front/src/components/ui/Chip.tsx)
  Componente para etiquetas de estado, categorías y filtros temporales con soporte de estado `selected`, iconos integrados y ajuste automático de padding.
- **Entrada de Texto (`Input`)**: [`front/src/components/ui/Input.tsx`](front/src/components/ui/Input.tsx)
  Caja de texto encapsulada con esquinas totalmente redondeadas (`rounded-full`), contenedor horizontal para icono prefijado (ej. lupa de búsqueda) y botón de acción append.
- **Navegación Inferior (`BottomNavBar`)**: [`front/src/components/ui/BottomNavBar.tsx`](front/src/components/ui/BottomNavBar.tsx)
  Barra de navegación tipo píldora flotante oscura con 5 accesos directos (*Inicio, Mapa, Historial, Guardados, Perfil*). El tab activo se destaca con cápsula en color turquesa `#1FC8B2` y texto navy.
- **Mapa Indoor GeoJSON 2.5D (`GeoJsonIndoorMap`)**: [`front/src/components/map/GeoJsonIndoorMap.tsx`](front/src/components/map/GeoJsonIndoorMap.tsx)
  Renderizador vectorial SVG con extrusión isométrica 2.5D, controles de zoom (1x–2.8x), pulso animado de baliza/ruta, filtrado visual por pabellón (`filterPabellonId`) y rótulos generados dinámicamente desde `pabellon_b_indoor.geojson.ts`.
- **Mapa Vectorial Arquitectónico (`InteractiveFloorMap`)**: [`front/src/components/map/InteractiveFloorMap.tsx`](front/src/components/map/InteractiveFloorMap.tsx)
  Croquis vectorial desarrollado con `react-native-svg` que mapea aulas dinámicamente desde `campus_fixture.json` (Pabellón A) o `pabellon_b_indoor.geojson.ts` (Pabellones B y C), soportando selección táctil y compatibilidad web.
- **Selector de Punto de Origen (`OriginPickerModal`)**: [`front/src/components/navigation/OriginPickerModal.tsx`](front/src/components/navigation/OriginPickerModal.tsx)
  Modal deslizante ("¿Dónde te encuentras?") alimentado dinámicamente por los nodos de entrada y ubicaciones de `globalNavigationEngine.getData()` con buscador instantáneo.
- **Visualizador Ampliable (`ImageViewerModal`)**: [`front/src/components/navigation/ImageViewerModal.tsx`](front/src/components/navigation/ImageViewerModal.tsx)
  Modal inmersivo con fondo oscuro que integra `react-native-image-zoom-viewer` para permitir gestos de pellizco y desplazamiento sobre croquis de alta resolución con opción de cierre mediante swipe hacia abajo.

---

## 5. Matriz de Variables de Entorno Requeridas (.env)

Las variables de entorno del frontend están prefijadas con `EXPO_PUBLIC_` para que el compilador Metro las exponga de forma segura en tiempo de compilación según la arquitectura moderna de Expo.

| Variable de Entorno | Obligatoria | Propósito Técnico y Reglas de Negocio | Ejemplo / Formato |
| :--- | :--- | :--- | :--- |
| `EXPO_PUBLIC_API_URL` | **Sí** | URL base del backend Django REST Framework (sin incluir `/api/v1`). Configura el host de consumo de servicios HTTP en [`front/src/config/env.ts`](front/src/config/env.ts). | Emulador Android: `http://10.0.2.2:8000`<br>Dispositivo físico (LAN): `http://192.168.1.50:8000`<br>Producción: `https://api.brujula.universidad.edu.pe` |
| `EXPO_PUBLIC_CAMPUS_ID` | No | Identificador único universal (UUID v4) del campus predeterminado. Si se especifica, inicializa automáticamente la carga de zonas, pabellones y verificación de versiones sin requerir selección manual del usuario. | `d3b07384-d113-4660-9c88-e9f3b89a8123` |

---

## 6. Comandos de Desarrollo y Comprobación del Sistema

Todos los comandos deben ejecutarse posicionándose dentro de la carpeta `front/`:

### 6.1. Instalación y Diagnóstico de Dependencias
```bash
# Navegar al directorio frontend
cd front

# Instalar dependencias exactas del proyecto
npm install

# Diagnosticar compatibilidad de módulos contra Expo SDK 58
npx expo-doctor

# En caso de incompatibilidades de versión con el SDK, reparar automáticamente
npx expo install --fix
```

### 6.2. Servidor de Desarrollo Local
```bash
# Iniciar el bundler Metro de Expo
npx expo start

# Iniciar directamente en emulador o dispositivo Android conectado por ADB
npm run android
# Equivalente: npx expo start --android

# Iniciar directamente en simulador de iOS (requiere macOS y Xcode)
npm run ios
# Equivalente: npx expo start --ios

# Iniciar en navegador Web para pruebas y depuración rápida de interfaces
npm run web
# Equivalente: npx expo start --web
```

### 6.3. Comprobación de Tipos, Calidad y Suite de Pruebas (Jest & Type-Check)
```bash
# Ejecutar verificación estricta de tipos de TypeScript sin emitir artefactos
npx tsc --noEmit

# Validar reglas de linting recomendadas por el entorno Expo
npx expo lint

# Ejecutar suite de pruebas unitarias y de integración con Jest + jest-expo
npm test

# Ejecutar pruebas en modo observador (watch) durante desarrollo
npm test -- --watch

# Ejecutar pruebas con reporte de cobertura de código
npm test -- --coverage
```

### 6.4. Compilación de Prebuild y Generación Nativa (EAS Build / Local)
```bash
# Generar carpetas nativas android/ e ios/ (Continuous Native Generation)
npx expo prebuild

# Compilar binario de desarrollo local para Android
npx expo run:android

# Compilar binario de desarrollo local para iOS
npx expo run:ios

# Generar build de producción en la nube usando EAS CLI (Android APK / AAB)
npx eas-cli build --platform android --profile production
```

---

*Documento de referencia oficial del frontend generado conforme al estado del repositorio y la Ficha Técnica de Brújula Universitaria.*

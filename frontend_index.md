# Mapa de Referencia y Arquitectura Frontend - Brújula Universitaria

Este documento constituye la **Biblia oficial de referencia técnica, navegación y arquitectura frontend** del proyecto **Brújula Universitaria**. Ha sido elaborado mediante inspección estricta del código fuente, configuraciones del empaquetador y especificaciones funcionales descritas en la Ficha Técnica del Proyecto. Su propósito es servir como mapa de navegación integral para desarrolladores, arquitectos de software y asistentes de inteligencia artificial.

---

## 1. Introducción y Pilares de Arquitectura

### Resumen Ejecutivo
**Brújula Universitaria** es una aplicación móvil multiplataforma (iOS, Android y Web) diseñada para resolver la problemática de orientación espacial y navegación indoor en campus universitarios complejos. A diferencia de las soluciones convencionales de cartografía exterior que dependen de triangulación satelital, este frontend opera sin dependencia de señal GPS mediante una combinación de interfaces conversacionales (Chatbot en lenguaje natural con Rich Cards), exploración gráfica en croquis 2D vectoriales y algoritmos topológicos de cálculo de rutas sobre grafos.

El proyecto está construido como una aplicación móvil compilada mediante **React Native 0.88.0** impulsada por el ecosistema **Expo SDK ~58.0.17** bajo arquitectura de **Continuous Native Generation (CNG)** y **Expo Router ~58.0.25** (File-based Routing con rutas estrictamente tipadas). El estilizado se gestiona mediante un sistema de diseño modular impulsado por clases atómicas vía **twrnc (Tailwind React Native Classnames)** complementado con tokens de diseño centralizados. El almacenamiento de datos local utiliza una estrategia híbrida de alta resiliencia combinando **AsyncStorage** para preferencias y una base relacional **SQLite (expo-sqlite)** para capacidades offline completas.

#### Matriz de Tecnologías y Versiones Detectadas
- **Core Framework**: React `19.3.0` / React Native `0.88.0` / React Native Web `^0.21.4`
- **Plataforma y SDK**: Expo SDK `~58.0.17` (`expo-constants`, `expo-crypto`, `expo-status-bar`, `expo-linking`)
- **Enrutador**: Expo Router `~58.0.25` con `experiments.typedRoutes: true`
- **Lenguaje / Compilador**: TypeScript `~6.0.3` con soporte de alias `@/*` y modo estricto
- **Motor de Estilos**: `twrnc` `^4.16.0` alineado con `tailwind.config.js` y tokens en `src/theme/index.ts`
- **Capa de Red / Cliente HTTP**: Axios `^1.20.0` con interceptores JWT y manejo unificado de errores
- **Gestión de Estado / Persistencia**: React Context API (`AppContext`), `@react-native-async-storage/async-storage` `2.2.0`, `expo-sqlite` `~58.0.13` (modo WAL)
- **Visualización Vectorial y Croquis**: `react-native-svg` `15.16.0`
- **Gestos y Animaciones**: `react-native-reanimated` `4.7.1`, `react-native-gesture-handler` `~3.3.0`, `react-native-screens` `~4.30.0`
- **Componentes Especializados**: `react-native-reanimated-carousel` `^5.2.0` (carrusel de pasos paso a paso), `react-native-image-zoom-viewer` `^3.0.1` (zoom modal en croquis arquitectónicos)

---

### Pilares Arquitectónicos

1. **Navegación Topológica Desacoplada del GPS (Grafo Lógico)**:
   La aplicación no confía en coordenadas geográficas absolutas (latitud/longitud) debido a la degradación de señal satelital en interiores. En su lugar, el frontend renderiza recorridos sustentados en una red de **Nodos** (puntos de decisión, cruces de pasillos, escaleras, ascensores, accesos) y **Aristas dirigidas** con atributos físicos (distancia en metros, tiempo estimado en segundos, sentido y tipo de conexión). Los destinos humanos del catálogo ("Laboratorio de Redes", "Aula A-204") están completamente desacoplados de la topología y se vinculan a través de nodos de acceso.

2. **Estrategia Dual-Storage Offline-First con Sincronización Versionada**:
   Diseñado para soportar pérdida total o intermitencia de red celular/Wi-Fi en sótanos y pabellones blindados. El frontend implementa un esquema de persistencia en dos niveles:
   - **Nivel Liviano (AsyncStorage)**: Almacena identificador de sesión anónimo (`brujula:session_id`), preferencias de usuario, destinos favoritos y versión del campus en caché.
   - **Nivel Estructurado (SQLite / WAL)**: Mantiene la base de datos `brujula.db` con tablas locales de pabellones, niveles, ubicaciones, nodos y aristas.
   - **Control de Versión Global**: La entidad `campus_version` permite consultar al backend si los datos han mutado; en caso afirmativo, se ejecuta una sincronización atómica delta/completa (`replaceCatalog`) en segundo plano sin bloquear la experiencia del usuario.

3. **Pipeline Conversacional con Tarjetas Enriquecidas (Rich Cards)**:
   La experiencia principal del usuario es un chat interactivo que consume el pipeline de lenguaje natural del backend. Las respuestas no son cadenas de texto plano, sino estructuras tipadas (`RespuestaConsulta`) capaces de renderizar tarjetas de ubicación interactivas (`UbicacionCardView`), chips con métricas estimadas de tiempo/distancia, selectores de resolución ante ambigüedades (`candidatos`), y botones de activación inmediata para el guiado en tiempo real.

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
├── AGENTS.md                                         # Directrices de desarrollo y reglas de compatibilidad con Expo SDK 58 para agentes de IA
├── app.json                                          # Configuración del ecosistema Expo (scheme 'brujula://', plugins, iconos adaptativos)
├── assets/                                           # Recursos estáticos de la aplicación
│   ├── android-icon-background.png                   # Fondo del icono adaptativo para el launcher de Android
│   ├── android-icon-foreground.png                   # Primer plano del icono adaptativo de Android
│   ├── android-icon-monochrome.png                   # Versión monocromática del icono para temas dinámicos de Android
│   ├── favicon.png                                   # Icono de pestaña para la versión web
│   ├── icon.png                                      # Icono principal de la aplicación en iOS y Android
│   └── splash-icon.png                               # Imagen gráfica proyectada durante la pantalla de bienvenida (Splash Screen)
├── Brújula Universitaria — pantallas.html            # Prototipo visual interactivo y especificación de UI entregada por diseño
├── LICENSE                                           # Términos de licencia y derechos de autor del proyecto
├── package.json                                      # Manifiesto de dependencias npm, scripts de ejecución y versiones exactas
├── package-lock.json                                 # Árbol de resolución determinista de dependencias npm
├── README.md                                         # Documentación general de instalación, configuración y ejecución del frontend
├── src/                                              # Código fuente TypeScript del frontend
│   ├── __tests__/                                    # Suite de pruebas unitarias y de integración automatizadas
│   │   ├── accessibility_preferences.test.tsx        # Pruebas de accesibilidad global, simulación de bloqueos de arista y favoritos
│   │   ├── Button.test.tsx                           # Pruebas de renderizado, interacción táctil y estado deshabilitado del botón UI
│   │   ├── chatbot.test.tsx                          # Pruebas de integración del chatbot, resolución NLP, ambigüedades y guiado paso a paso
│   │   ├── client.test.ts                            # Pruebas del clasificador de errores ApiError y tokens JWT
│   │   ├── CroquisMap.test.tsx                       # Pruebas de trazado de aristas y renderizado de nodos vectoriales SVG
│   │   ├── graph.test.ts                             # Pruebas del motor Dijkstra, multinivel, accesibilidad, aristas bloqueadas y NLP
│   │   ├── InteractiveFloorMap.test.tsx              # Pruebas nativas de interacción táctil y selección de ambientes A-201..A-206
│   │   ├── InteractiveFloorMap.web.test.tsx          # Pruebas de compatibilidad y renderizado HTML en navegador web
│   │   ├── navigation_flow.test.tsx                  # Pruebas integradas de flujo: Directorio Offline-First, Detalle y Resumen de Ruta
│   │   ├── offline_audit.test.tsx                    # Pruebas de auditoría de historial persistente y panel de sincronización offline
│   │   ├── preferences.test.ts                       # Pruebas de persistencia en AsyncStorage (sesión, favoritos, historial)
│   │   └── UbicacionCardView.test.tsx                # Pruebas de Rich Cards conversacionales (atributos, favoritos, selección)
│   ├── api/                                          # Capa de comunicación HTTP con la API REST de Django
│   │   ├── campus.ts                                 # Endpoints de estructura física: campus, zonas, pabellones, niveles y ubicaciones
│   │   ├── chat.ts                                   # Endpoints conversacionales: envío de consultas, historial y feedback de utilidad
│   │   ├── client.ts                                 # Cliente Axios base, inyección de Bearer tokens y clasificador de ApiError
│   │   ├── navigation.ts                             # Endpoints del grafo topológico: nodos de acceso, aristas y métodos de origen (QR/NFC)
│   │   └── sync.ts                                   # Endpoints de verificación de versión global de campus para sincronización offline
│   ├── core/                                         # Núcleo de lógica empresarial, grafo topológico y resolución NLP
│   │   ├── graph/                                    # Motor topológico de navegación
│   │   │   ├── dijkstra.ts                           # Algoritmo de rutas mínimas con pesos, accesibilidad (silla de ruedas) y bloqueo de aristas
│   │   │   ├── instructionGenerator.ts               # Generador de indicaciones comprensibles paso a paso con puntos de referencia
│   │   │   └── types.ts                              # Definiciones de tipo TypeScript para las 19 entidades canónicas del campus
│   │   ├── navigation/                               # Orquestación de navegación y acceso a datos
│   │   │   └── NavigationEngine.ts                   # Servicio unificado de cálculo de rutas entre nodos y ubicaciones
│   │   └── nlp/                                      # Procesamiento de lenguaje natural y resolución defensiva
│   │       └── entityResolver.ts                     # Normalizador de texto, búsqueda difusa por alias y detector de ambigüedades
│   ├── data/                                         # Datos canónicos estáticos estructurados
│   │   └── campus_fixture.json                       # Dataset canónico local (Pabellón A, pisos 1 y 2, aulas, escaleras, ascensor, nodos y aristas)
│   ├── app/                                          # Sistema de navegación y rutas de pantalla basado en Expo Router
│   │   ├── (tabs)/                                   # Grupo de navegación persistente por pestañas inferiores (Bottom Tabs)
│   │   │   ├── _layout.tsx                           # Configuración visual de pestañas con tab bar nativo oculto
│   │   │   ├── ajustes.tsx                           # Pantalla de configuración: accesibilidad, rutas alternativas y sincronización
│   │   │   ├── directorio.tsx                        # Directorio y catálogo de ambientes universitarios con búsqueda en tiempo real
│   │   │   ├── favoritos.tsx                         # Listado de ubicaciones guardadas por el usuario para acceso rápido
│   │   │   ├── historial.tsx                         # Auditoría visual de consultas previas con filtros de tiempo (hoy/semana)
│   │   │   ├── index.tsx                             # Pantalla principal: Chatbot conversacional con Rich Cards y destinos rápidos
│   │   │   └── mapa.tsx                              # Enlace directo al croquis 2D interactivo integrado como pestaña de navegación
│   │   ├── _layout.tsx                               # Root Layout: Stack Navigator, GestureHandlerRootView y proveedor de AppContext
│   │   ├── croquis.tsx                               # Pantalla de visualización interactiva del plano 2D por nivel y pabellón
│   │   ├── guiado.tsx                                # Modo de navegación en vivo paso a paso (Turn-by-Turn) con feedback direccional
│   │   ├── login.tsx                                 # Pantalla de acceso inicial con selector de perfiles (Estudiante/Visitante)
│   │   ├── offline.tsx                               # Panel de control de modo fuera de línea y consulta de caché local
│   │   ├── resultado.tsx                             # Vista de detalle de un destino resuelto con atributos físicos y botón de trazado
│   │   └── ruta.tsx                                  # Pantalla de trazado de ruta completa: mapa vectorial + carrusel de pasos
│   ├── components/                                   # Componentes modulares y reutilizables de interfaz de usuario
│   │   ├── chat/                                     # Componentes asociados a la experiencia conversacional
│   │   │   └── UbicacionCardView.tsx                 # Tarjeta de destino (Rich Card) con foto, tags, favoritos y acción 'Ir aquí'
│   │   ├── map/                                      # Componentes de cartografía y croquis interactivos
│   │   │   └── InteractiveFloorMap.tsx               # Renderizado vectorial SVG del croquis de aulas con selección táctil y camino
│   │   ├── navigation/                               # Componentes para soporte de rutas y pasos
│   │   │   ├── CroquisMap.tsx                        # Proyector SVG de nodos y aristas normalizadas sobre el plano del piso
│   │   │   ├── ImageViewerModal.tsx                  # Modal inmersivo con zoom táctil y gestos para visualizar croquis detallados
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

| Ruta (URL) | Componente / Archivo | Nivel de Acceso / Permiso | Propósito y Descripción de Negocio |
| :--- | :--- | :--- | :--- |
| `/(tabs)` ó `/(tabs)/index` | [`front/src/app/(tabs)/index.tsx`](front/src/app/(tabs)/index.tsx) | Público / Anónimo | **Pantalla Principal (Asistente)**: Interfaz conversacional tipo chat. Permite ingresar consultas de destino en lenguaje natural, muestra accesos directos a destinos frecuentes (Laboratorio de Redes, Biblioteca), chips de rutas rápidas y renderiza respuestas interactivas enriquecidas con botón de guiado en vivo. |
| `/(tabs)/mapa` | [`front/src/app/(tabs)/mapa.tsx`](front/src/app/(tabs)/mapa.tsx) | Público / Anónimo | **Explorador de Croquis**: Reexporta el componente de croquis general para proveer acceso instantáneo desde el menú de navegación inferior al plano interactivo del campus. |
| `/(tabs)/historial` | [`front/src/app/(tabs)/historial.tsx`](front/src/app/(tabs)/historial.tsx) | Público / Local | **Historial de Navegación**: Auditoría de consultas previas realizadas por el usuario en el dispositivo. Incluye segmentación temporal (Todos, Hoy, Esta semana), buscador reactivo y badges de estado del recorrido (Completado, Cancelado). |
| `/(tabs)/favoritos` | [`front/src/app/(tabs)/favoritos.tsx`](front/src/app/(tabs)/favoritos.tsx) | Público / Local | **Lugares Guardados**: Colección de destinos marcados con estrella por el usuario. Permite acceder a aulas y laboratorios recurrentes para iniciar el cálculo de ruta inmediata con un solo toque. |
| `/(tabs)/directorio` | [`front/src/app/(tabs)/directorio.tsx`](front/src/app/(tabs)/directorio.tsx) | Público / Anónimo | **Directorio General del Campus**: Buscador estructurado de ambientes conectado a la API de Django con soporte de degradación silenciosa. Renderiza tarjetas con código de aula, pabellón y previsualización multimedia. |
| `/(tabs)/ajustes` | [`front/src/app/(tabs)/ajustes.tsx`](front/src/app/(tabs)/ajustes.tsx) | Público / Libre | **Preferencias y Sincronización**: Conmutadores de reglas de negocio (Ruta accesible para silla de ruedas, presentación de rutas alternativas), disparador de sincronización de datos locales vía `campus_version`, vaciado de historial y telemetría de entorno. |
| `/login` | [`front/src/app/login.tsx`](front/src/app/login.tsx) | Público / Opcional | **Portal de Identificación**: Selector de perfiles con pestaña segmentada (*Estudiante / Docente* vs *Visitante*). Valida credenciales institucionales o permite navegación en calidad de invitado sin fricción de registro. |
| `/resultado` | [`front/src/app/resultado.tsx`](front/src/app/resultado.tsx) | Público / Anónimo | **Detalle de Ubicación Resuelta**: Presenta la confirmación del ambiente físico encontrado por el chatbot. Muestra chips de pabellón/piso/código, equipamiento disponible (capacidad, aire acondicionado) y métricas estimadas de llegada (distancia y minutos a pie). |
| `/croquis` | [`front/src/app/croquis.tsx`](front/src/app/croquis.tsx) | Público / Anónimo | **Plano 2D Interactivo**: Selector de pabellón y niveles (Piso 1, 2, 3), filtros por categoría (Laboratorios, Aulas) y mapa vectorial interactivo donde los recintos responden a eventos táctiles actualizando el destino seleccionado. |
| `/offline` | [`front/src/app/offline.tsx`](front/src/app/offline.tsx) | Público / Offline | **Centro de Navegación Local**: Estado operativo autónomo cuando no existe cobertura celular. Informa sobre la disponibilidad de croquis y balizas BLE descargadas en el teléfono y permite explorar pabellones almacenados en SQLite. |
| `/guiado` | [`front/src/app/guiado.tsx`](front/src/app/guiado.tsx) | Público / En Ruta | **Guiado en Vivo (Turn-by-Turn)**: Modo paso a paso interactivo. Cuenta con barra porcentual de progreso del trayecto, advertencias de giros con iconografía direccional destacada, cambio de piso por escaleras y confirmación de llegada al aula de destino. |
| `/ruta` | [`front/src/app/ruta.tsx`](front/src/app/ruta.tsx) | Público / Con Parámetros | **Trazado de Ruta Integrada**: Recibe por query params `destinoId` y `destinoNombre`. Orquesta el canvas vectorial SVG con nodos normalizados (`CroquisMap`), el carrusel horizontal interactivo de pasos (`RouteStepsCarousel`) y el modal de ampliación fotográfica (`ImageViewerModal`). |
| `_layout.tsx` (Root) | [`front/src/app/_layout.tsx`](front/src/app/_layout.tsx) | Sistema / Infraestructura | **Root Stack Layout**: Configura el contenedor global de gestos táctiles (`GestureHandlerRootView`), el contexto de estado (`AppProvider`), el control de la barra de estado del OS (`StatusBar`) y las transiciones del stack. |
| `_layout.tsx` (Tabs) | [`front/src/app/(tabs)/_layout.tsx`](front/src/app/(tabs)/_layout.tsx) | Sistema / Infraestructura | **Tabs Layout**: Define el contenedor de pestañas de Expo Router, manteniendo el header y la barra nativa ocultos para otorgar el control visual a la barra personalizada flotante. |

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

### 4.2. Gestión del Estado Global
- **Archivo del Store**: [`front/src/context/AppContext.tsx`](front/src/context/AppContext.tsx)
- **Capa de Persistencia Clave-Valor**: [`front/src/storage/preferences.ts`](front/src/storage/preferences.ts)
- **Capa Relacional SQLite**: [`front/src/storage/database.ts`](front/src/storage/database.ts)
- **Estructura del Estado (`AppContextType`)**:
  - `sessionId`: Cadena UUID única y persistente que identifica la sesión del dispositivo.
  - `preferences`: Objeto con las banderas de negocio (`accesible: boolean`, `rutasAlternativas: boolean`, `campusId: string | null`).
  - `favorites`: Lista tipada de `UbicacionCard` marcadas por el estudiante.
  - `history`: Registro FIFO limitado a 50 consultas (`MAX_HISTORY = 50`) con marca de tiempo, texto buscado y estado.
  - `isSyncing`: Bandera booleana de sincronización activa de datos del campus.
  - `checkCampusUpdates()`: Función asíncrona que consulta a `syncApi.getVersion(campusId)`. Si la versión del servidor supera la versión guardada en el dispositivo (`brujula:campus_version`), notifica la necesidad de recarga.
- **Base de Datos SQLite Local (`brujula.db`)**:
  - Utiliza el driver nativo de `expo-sqlite` configurado con `PRAGMA journal_mode = WAL` para alta concurrencia de lectura.
  - Cuenta con DDL versionado (`user_version`) creando 5 tablas fundamentales: `pabellones`, `niveles`, `ubicaciones`, `nodos` y `aristas`, con índices optimizados en `ubicaciones(nombre_oficial)` y `aristas(nodo_origen_id)`.
  - Método transaccional `replaceCatalog(...)` que ejecuta un volcado atómico (`withTransactionAsync`) de todo el grafo y catálogo descargado desde Django para garantizar consistencia offline.
  - Búsqueda textual offline `searchUbicaciones(term, limit)` que ejecuta sentencias SQL combinando `nombre_oficial LIKE ?`, `codigo_ambiente LIKE ?` y `alias_texto LIKE ?` con `LEFT JOIN` a niveles y pabellones.

### 4.3. Seguridad y Control de Acceso (RBAC / Auth Guards)
- **Pantalla de Acceso**: [`front/src/app/login.tsx`](front/src/app/login.tsx)
- **Patrón Arquitectónico: Utility-First / Anonymous Access**:
  - Debido a la naturaleza crítica de la orientación en situaciones de emergencia o primer día de clases, la navegación, consulta de planos y cálculo de rutas no poseen guardias bloqueantes que impidan el uso de la app sin iniciar sesión.
  - El sistema implementa un RBAC lógico en interfaz mediante segmentación de roles:
    1. **Estudiante / Docente**: Permite guardar favoritos en la nube (proyectado), calificar la utilidad de las rutas y consultar horarios asociados a aulas.
    2. **Visitante**: Modo de acceso rápido que inicializa la experiencia sin solicitar credenciales ni almacenar información sensible.
  - El token JWT es almacenado en memoria volatil (`client.ts`) durante la ejecución, mitigando vectores de ataque sobre tokens permanentes en dispositivos compartidos.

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
  El contrato `RespuestaConsulta` define 6 estados de resolución en el frontend:
  1. `exito`: Ruta calculada exitosamente; se renderizan croquis y pasos.
  2. `ambiguo`: El texto del usuario arrojó múltiples coincidencias (ej. "laboratorio"); se despliega el listado de `candidatos` para selección manual.
  3. `requiere_origen`: El destino es claro pero el origen no pudo determinarse (no hay QR escaneado ni punto previo); el chat solicita el punto de partida.
  4. `no_encontrado`: Término no registrado en catálogo ni alias.
  5. `sin_ruta`: Destino válido pero desconectado físicamente en el grafo debido a bloqueos temporales o restricciones de accesibilidad.
  6. `ruta_bloqueada`: Conexión cerrada por obras o mantenimiento.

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
- **Mapa Vectorial Arquitectónico (`InteractiveFloorMap`)**: [`front/src/components/map/InteractiveFloorMap.tsx`](front/src/components/map/InteractiveFloorMap.tsx)
  Croquis arquitectónico desarrollado con primitivas de `react-native-svg` (`Rect`, `Path`, `Circle`, `SvgText`). Permite seleccionar visualmente aulas del Piso 2 (A-201 a A-206), recalculando y proyectando dinámicamente el trayecto de navegación vectorial.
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

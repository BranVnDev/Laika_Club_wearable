# LaikaClub Wear OS

App companion para reloj inteligente del ecosistema LaikaClub. Diseñada para correr en emulador **Wear OS rectangular redondo** con resolución **480×480 píxeles, 320dpi, watch, API 35+**.

---

## Stack tecnológico

| Tecnología | Versión | Uso |
|---|---|---|
| React Native | 0.76+ | Framework mobile |
| Expo | SDK 54 | Entorno de desarrollo |
| expo-router | 4.x | Navegación por archivos |
| TypeScript | 5.x | Tipado |
| AsyncStorage | 2.x | Persistencia local (tickets, modo oscuro, auth) |
| expo-location | ~18.x | GPS y detección de recintos cercanos |
| expo-notifications | ~0.29.x | Notificaciones push locales |
| expo-status-bar | 2.x | Barra de estado |
| expo-haptics | ~14.x | Vibración (SOS) |
| react-native-maps | 1.x | Mapas en pantalla de proximidad |

## Requisitos previos (qué descargar e instalar)

Para poder ejecutar esta app necesitás instalar lo siguiente:

### 1. Node.js

```
https://nodejs.org/
Versión: 18 o superior (recomendado 20 LTS)
```

### 2. Android Studio

```
https://developer.android.com/studio
Versión: Ladybug (2024.3.1) o superior
```

### 3. SDKs y herramientas dentro de Android Studio

Al abrir Android Studio por primera vez, ir a:

```
File → Settings → Appearance & Behavior → Android SDK
```

Asegurarse de tener instalado:

| Componente | Versión |
|---|---|
| Android SDK Platform 35 | API 35 |
| Android SDK Build-Tools | 35+ |
| Android SDK Platform-Tools | Última |
| Android SDK Tools | Última |
| Intel x86 Emulator Accelerator (HAXM) | Instalado |
| Google APIs Intel x86 Atom System Image | API 35, x86_64 |

### 4. Variables de entorno (Windows)

Agregar al PATH del sistema:

```cmd
# Para adb (Android Debug Bridge)
C:\Users\TuUsuario\AppData\Local\Android\sdk\platform-tools

# Para herramientas del SDK
C:\Users\TuUsuario\AppData\Local\Android\sdk\tools
```

Verificar que funciona:

```bash
adb --version
# Debe mostrar la versión de adb
```

### 5. Expo CLI

```bash
npm install -g expo-cli
# o mejor, usar npx (viene con Node)
```

## Cómo crear el emulador en Android Studio

> Seguí estos pasos exactos para crear el mismo emulador usado en desarrollo.

### 1. Abrir Android Studio → Device Manager

```
View → Tool Windows → Device Manager
```

### 2. Crear nuevo dispositivo virtual

Botón **"Create device"** (o "+")

### 3. Seleccionar categoría Wear OS

En la lista de categorías, seleccionar **"Wear OS"**.

Elegir el modelo:

| Campo | Valor |
|---|---|
| Categoría | Wear OS |
| Modelo | **Wear OS XL Round** |
| Tamaño | **Round, 480×480 (Large Round)** |
| Resolución | **480×480** |
| Densidad | **320dpi (xhdpi)** |

Seleccionar la imagen del sistema:

| Campo | Valor |
|---|---|
| Nivel de API | **35** (Android 14.0) |
| ABIs | x86_64 |
| Target | **Google APIs** (obligatorio para Play Services) |
| Versión | **Android 14.0 (API 35)** |

> ⚠️ **Importante:** Elegir **Google APIs**, NO "AOSP". Si no aparece, descargarla desde el link "Download" al lado del nombre.

### 4. Configurar AV

| Campo | Valor |
|---|---|
| Emulated Performance | **Graphics: Automatic** (o Hardware) |
| Device Frame | ✅ **Enable device frame** (para ver el bisel del reloj) |
| Internal Storage | 2 GB o más |
| RAM | 1 GB o más |
| Heap | 512 MB |

Hacer clic en **"Finish"**.

### 5. Iniciar el emulador

Desde Device Manager, click en el ícono ▶️ (Play) del dispositivo creado.

### 6. Instalar Expo Go en el emulador

Una vez iniciado el emulador:

```bash
# Opción A: Desde Play Store (recomendado)
# Abrir Play Store en el emulador →
# Buscar "Expo Go" → Instalar

# Opción B: Desde adb (si tenés el APK)
adb install expo-go.apk
```

### Especificaciones del emulador (referencia)

| Especificación | Valor |
|---|---|
| Nombre del AVD | Wear_OS_XL_Round (o el que le pusiste) |
| Modelo | Wear OS XL Round |
| Resolución | 480×480 |
| Densidad | 320dpi (xhdpi) |
| SO | Android 14.0 (API 35) Google APIs |
| Arquitectura | x86_64 |
| RAM | 1 GB |
| Storage | 2 GB |
| Play Services | ✅ Instalados (por usar Google APIs) |
| Expo Go | ✅ Instalado |
| ADB name | emulator-5554 |

## Comandos para desplegar

### 1. Clonar el repositorio y entrar a la carpeta

```bash
git clone <URL_DEL_REPO>
cd wear-os-app
```

### 2. Instalar dependencias del proyecto

```bash
npm install
```

### 3. Iniciar servidor de desarrollo

```bash
npx expo start --offline --android --port 8081
```

> `--offline` saltea validación de dependencias (más rápido).
> `--android` abre automáticamente en el emulador conectado.
> `--port 8081` puerto fijo (evita conflictos).

### 4. Si no se abre sola, abrir la app manualmente

```bash
adb shell am start -a android.intent.action.VIEW -d "exp://localhost:8081"
```

### 5. Hot reload (recargar cambios)

Cuando modifiques código, guardar el archivo y la app se recarga sola.
Si no recarga, en la terminal del servidor presionar:

```
r  → recargar JavaScript
a  → abrir en Android
```

### 6. Limpiar caché del emulador (si da error raro)

```bash
adb shell pm clear host.exp.exponent
```

### 7. Ver logs del emulador para debuggear errores

```bash
# En Windows PowerShell
adb logcat | Select-String "ReactNative\|Expo\|Error"

# En cmd
adb logcat | findstr "ReactNative Expo Error"
```

### 8. Exportar build para producción

```bash
npx expo export --platform android
```

### Resumen de comandos útiles

| Comando | Qué hace |
|---|---|
| `npx expo start --offline --android` | Inicia servidor + abre en emulador |
| `npx expo start --offline --android --port 8081` | Mismo pero puerto fijo |
| `adb shell am start -d "exp://localhost:8081"` | Abre la app en el reloj |
| `adb shell pm clear host.exp.exponent` | Limpia caché de Expo Go |
| `adb logcat \| Select-String "Error"` | Filtra errores del emulador |
| `npx expo export --platform android` | Genera bundle listo para producción |
| `npm install` | Instala dependencias del proyecto |
| `npx expo install <paquete>` | Instala paquete compatible con Expo |

## Dependencias instaladas

```bash
# Navegación
npx expo install expo-router react-native-safe-area-context react-native-screens expo-linking expo-constants

# Geolocalización
npx expo install expo-location

# Notificaciones
npx expo install expo-notifications expo-device

# Mapas
npx expo install react-native-maps

# Almacenamiento local
npx expo install @react-native-async-storage/async-storage

# Vibración háptica
npx expo install expo-haptics

# Estado
npx expo install expo-status-bar

# QR
npx expo install expo-barcode-scanner
```

## Estructura del proyecto

```
wear-os-app/
├── app/                          # Pantallas (expo-router)
│   ├── _layout.tsx               # Layout principal con top bar,
│   │                               nav pills, mini-menu, notif snipper,
│   │                               perfil modal, modo oscuro dinámico
│   ├── index.tsx                 # Dashboard: próx evento (imagen + overlay),
│   │                               stats, skeleton loading con sweep reveal
│   ├── tickets.tsx               # Mis boletos: lista con imágenes de evento,
│   │                               skeleton, navegación a QR
│   ├── ticket-qr.tsx             # QR del boleto con datos del evento
│   ├── proximity.tsx             # Mapa con recintos cercanos + distancia,
│   │                               skeleton loading
│   ├── sos.tsx                   # Botón de pánico con coordenadas + haptics
│   ├── settings.tsx              # Modo oscuro toggle (persistente en AsyncStorage)
│   └── login.tsx                 # Inicio de sesión estilo LaikaClub
├── src/
│   ├── context/
│   │   ├── AuthContext.tsx       # Contexto de autenticación
│   │   └── ThemeContext.tsx      # Modo oscuro con toggle + persistencia
│   ├── services/
│   │   ├── usuario.service.ts    # Tickets mock + AsyncStorage
│   │   └── notification.service.ts # Notificaciones con lazy require()
│   ├── hooks/
│   │   └── useGeolocation.ts    # Hook de GPS con venues mock
│   └── styles/
│       └── theme.ts             # Colores LIGHT y DARK con campo skel
├── assets/
│   └── laika-club-logo.png      # Logo para login
├── app.json                     # Configuración de Expo
├── package.json                 # Dependencias
├── tsconfig.json                # Config TypeScript
└── README.md                    # Este archivo
```

## Funcionalidades implementadas

| Funcionalidad | Detalle |
|---|---|
| **Dashboard** | Tarjeta del próximo evento con imagen de fondo Unsplash + overlay semitransparente. Estadísticas de boletos. |
| **Mis boletos** | Lista con imágenes de cada evento (Duki, Metallica). QR escaneable por boleto. |
| **GPS Proximidad** | Mapa con recintos mock, distancia calculada en metros. Skeleton loading de 3s con animación sweep. |
| **SOS** | Botón de pánico que abre SMS con coordenadas actuales. Vibración háptica al presionar. |
| **Notificaciones** | Panel tipo snipper (top-right, con sombra) que abre debajo del ícono de campana. Demo notifications con botón "Simular". |
| **Modo oscuro** | Toggle en Settings con persistencia en AsyncStorage. Sin detección automática del sistema. Todos los screens usan `useTheme().colors`. |
| **Skeleton loading** | En dashboard, tickets y proximidad. 3 segundos de esqueleto con animación de revelado (opacity + translateX). |
| **Login** | Pantalla blanca con inputs negros, botón de Google, divider, link de registro. Estilo LaikaClub mobile. |
| **Perfil modal** | Modal inline (no ruta separada) con editor de nombre y botón de cerrar sesión. |
| **Mini menú** | Menú inline que aparece sobre el botón "Más" con opciones: SOS, Ajustes, Perfil. Se cierra al tocar fuera. |
| **Navegación inferior** | Fila de botones pill-shaped (icono + texto): Inicio, Boletos, Cerca de, Más. |

## Temas (modo oscuro)

Los colores se definen en `src/styles/theme.ts`:

```typescript
const LIGHT = {
  background: '#FFFFFF',
  surface: '#F3F4F6',
  textPrimary: '#111827',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  black: '#000000',
  white: '#FFFFFF',
  border: '#E5E7EB',
  skel: '#E5E7EB',    // Skeleton color (light mode)
  // ...
};

const DARK = {
  background: '#111827',
  surface: '#1F2937',
  textPrimary: '#F9FAFB',
  textSecondary: '#D1D5DB',
  textMuted: '#9CA3AF',
  black: '#000000',
  white: '#FFFFFF',
  border: '#374151',
  skel: '#343434',    // Skeleton color (dark mode)
  // ...
};
```

## Notas técnicas

- **Expo Go**: Las notificaciones push remotas no están disponibles en Expo Go (SDK 53+). Se usa `require()` lazy dentro de `ensureInit()` para evitar el error al iniciar.
- **Background location**: No disponible en Expo Go, warning esperado.
- **1cm en pantalla ≈ 36px**: Conversión usada para ajustar el panel de notificaciones.
- **Imágenes de eventos**: Mismas URLs Unsplash que la app mobile LaikaClub (`EventInfo.image`).

# AlDía

Aplicación móvil de productividad y organización personal desarrollada con **Ionic + Angular + TypeScript + Capacitor**.

Este repositorio contiene el **primer avance funcional**: dashboard, gestión local de tareas, persistencia sin Internet, perfil y una integración real de Bluetooth Low Energy en su rol central.

> Documento de planificación completo: [`docs/PLANIFICACION.md`](docs/PLANIFICACION.md)  
> Bocetos de interfaz: [`docs/bocetos/wireframes.svg`](docs/bocetos/wireframes.svg)

---

## Estado del avance

| Área | Estado |
|---|---|
| Dashboard con progreso y próximas tareas | Implementado |
| CRUD de tareas, prioridades, categorías y fechas | Implementado |
| Persistencia local con Ionic Storage | Implementado |
| Funcionamiento sin Internet e indicador de red | Implementado |
| Perfil y borrado de datos locales | Implementado |
| Compilación web (`npm run build`) | Correcta |
| Proyecto Android generado y sincronizado | Correcto |
| Escaneo y conexión BLE | Implementado; pendiente prueba en Android físico |
| APK compilado e instalado | Pendiente (requiere JDK y Android SDK) |
| Transferencia de tareas entre dos teléfonos | Pendiente (requiere GATT server nativo) |

---

## Tecnologías

| Tecnología | Versión |
|---|---|
| Ionic Angular | 9.1.0 |
| Angular | 21.2.27 |
| TypeScript | 5.9.3 |
| Capacitor Core / Android | 8.6.3 |
| Ionic Storage | 4.0.0 |
| `@capacitor/network` | 8.0.1 |
| `@capacitor-community/bluetooth-le` | 8.4.0 |
| Android SDK | compile/target 36, min 24 |

---

## Requisitos

- Node.js `^20.19`, `^22.12` o `>=24.0`.
- npm 10 o superior.
- Para Android: JDK 21, Android Studio y Android SDK 36.
- Para BLE: un dispositivo Android físico; el emulador y el navegador no representan el hardware Bluetooth.

---

## Ejecutar en el navegador

```bash
npm install
npm start
```

Abre la URL que muestra Ionic CLI (por defecto `http://localhost:8100`).

Las funciones de tareas, dashboard y perfil funcionan en el navegador. La pantalla Bluetooth mostrará un aviso de plataforma porque el escaneo BLE nativo no está disponible en web; no se simulan dispositivos.

## Compilar la web

```bash
npm run build
```

El resultado se genera en `www/`.

## Ejecutar en Android

```bash
npm run build
npx cap sync android
npx cap open android
```

Desde Android Studio, conecta un dispositivo físico con depuración USB activada y ejecuta la app.

También puedes compilar el APK por consola si tienes JDK y Android SDK configurados:

```powershell
cd android
.\gradlew.bat assembleDebug
```

APK: `android/app/build/outputs/apk/debug/app-debug.apk`.

---

## Probar Bluetooth en un Android físico

1. Instala y abre AlDía.
2. Entra en **Conectar**.
3. Acepta los permisos de dispositivos cercanos (Android 12+) o de ubicación (Android 11 o inferior).
4. Activa Bluetooth si la app lo solicita.
5. Pulsa **Buscar dispositivos**.
6. Acércate a un periférico BLE real (sensor, pulsera, ESP32 u otro dispositivo compatible).
7. Comprueba que aparece con nombre y señal; pulsa **Conectar**.
8. Verifica el estado de conexión y usa **Desconectar** si está disponible.

### Limitación importante

El plugin `@capacitor-community/bluetooth-le` implementa el rol **central**: puede escanear y conectarse a periféricos, pero **no permite que el teléfono anuncie un servicio GATT propio**. Por eso dos teléfonos con AlDía todavía no pueden intercambiar tareas entre sí. La solución planificada es un plugin nativo Android con `BluetoothGattServer` y `BluetoothLeAdvertiser`; los detalles están en el documento de planificación, §7.

No se presenta ninguna conexión simulada como si fuera Bluetooth real.

---

## Estructura del proyecto

```text
src/app/
├── core/
│   ├── models/task.model.ts
│   └── services/
│       ├── task.service.ts
│       ├── network.service.ts
│       ├── preferences.service.ts
│       └── bluetooth.service.ts
├── shared/
│   ├── components/network-indicator/
│   ├── components/task-card/
│   └── shared.module.ts
├── home/                  # Dashboard
├── pages/
│   ├── tabs/              # Navegación inferior
│   ├── tasks/             # Listado y filtros
│   ├── task-form/         # Crear y editar
│   ├── bluetooth/         # Conectividad BLE
│   └── settings/          # Perfil y ajustes
├── app-routing.module.ts
└── app.module.ts
```

La lógica de negocio está en los servicios; las páginas solo presentan y reaccionan a eventos.

---

## Datos y privacidad

- No hay backend, autenticación ni sincronización en la nube.
- Las tareas se guardan en el dispositivo con Ionic Storage (`aldia.tasks.v1`).
- El nombre de perfil se guarda en `localStorage` (`aldia.profile.v1`).
- La app sigue operando sin Internet.

---

## Comandos útiles

```bash
npm start          # Servir en el navegador
npm run build      # Compilar producción en www/
npm run lint       # Analizar el código
npm test           # Pruebas unitarias
npx cap sync android
npx cap open android
```

Las pruebas unitarias están pendientes de ejecutar y ajustar en este entorno; el estado detallado se encuentra en el documento de planificación, §10.

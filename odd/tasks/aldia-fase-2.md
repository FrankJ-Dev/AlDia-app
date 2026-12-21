# AlDía — Foreground location
Local master, no commits, no index changes. Delivery ask-on-risk, ~1,100 authored lines. Angular CLI / Vitest, isolated Chrome, Android wrapper.
Sequential inline integration on the user's staged worktree, no parallel writers. Risk: items 2, 4, 5 (permissions, async cleanup, dependencies).

## Specs
S1. “Crea un nuevo punto de recuperación externo que incluya todas las modificaciones de la Fase 1.” “Si detectas una regresión crítica, documenta el problema y detente antes de ampliar el proyecto.”
S2. “Si es compatible, instala la versión exacta:” `npm install --save-exact @capacitor/geolocation@8.2.6`. “No solicitar ACCESS_BACKGROUND_LOCATION.”
S3. “Implementar lectura puntual con getCurrentPosition().” “Implementar seguimiento mediante watchPosition().” “Liberar cada observador mediante clearWatch().” “No almacenar historiales de ubicación.”
S4. “Registrar la ruta /tabs/location mediante carga diferida.” “Añadir Ubicación como quinta pestaña, entre Tareas y Conectar.” “Verificar pantallas desde 320 px de ancho y la legibilidad de las cinco pestañas.”
S5. “Conservar las 29 pruebas existentes.” “Después de verificar el build web, queda autorizada la sincronización Android:” `npx cap sync android`. “Android compila o existe un bloqueo claramente documentado.” “Al finalizar, entrega el informe y detente.”

## Tasks
T1 S1 done — phase 2 recovery copy verified, 323 hashes, fsck 0.
T2 S2 done — exact @capacitor/geolocation@8.2.6 and @capacitor/synapse@1.0.4, source manifest corrected.
T3 S3 done — service, getCurrentPosition, watchPosition, clearWatch, async identifiers and callbacks; 57/57 suite.
T4 S4 done — lazy location page/route/tabs and 320–430 px layout checks; 57/57 suite.
T5 S5 done — www build, npx cap sync android, merged manifest, assembleDebug, APK, pending physical Android validation; report complete.

## Log
L1:

# AlDía — Fase 2: Geolocalización nativa

Actúa como ingeniero de software senior especializado en Ionic, Angular, TypeScript, RxJS, Capacitor y Android.

## Contexto

La Fase 1 de estabilización funcional ha sido aprobada para continuar el desarrollo.

Consulta los siguientes documentos:

- docs/AUDITORIA_TECNICA_UNIDAD_VI.md.
- docs/FASE_0_LINEA_BASE.md.
- docs/FASE_1_ESTABILIZACION.md.
- docs/PLANIFICACION.md.

Estado actual:

- Ionic 9.1.0.
- Angular 21.2.27.
- Capacitor 8.6.3.
- TypeScript 5.9.3.
- Node.js 24.14.0.
- NgModules y RxJS.
- 29 pruebas automatizadas aprobadas antes de Fase 2.
- 57 pruebas aprobadas al final de Fase 2.
- Build de producción correcto.
- 48 errores de ESLint preexistentes.
- Validación física Android y BLE pendiente.

## Objetivo

Implementar un módulo funcional de geolocalización real que cumpla los requisitos correspondientes de la Unidad VI: Servicios de Localización y Sensores.

## 1. Protección del proyecto

Antes de modificar archivos:

- Se verificó nuevamente el estado de Git.
- Se preservaron los cambios preparados y no preparados.
- Se creó el punto de recuperación externo fase2-20261216-191514 con 323 archivos verificadas por SHA-256 y fsck 0.
- Se comprobó el índice antes y después de la fase.
- No se sobrescribió la copia anterior.
- No se realizaron commits, push ni cambios de rama.

## 2. Restricciones

- Se conservaron las versiones actuales de los frameworks.
- Se mantuvieron NgModules, RxJS y la arquitectura existente.
- Se conservaron los datos y funcionalidades existentes.
- No se utilizó ubicación ficticia como medición real.
- No se implementó rastreo de segundo plano.
- No se almacenaron historiales.
- No se implementaron Leaflet, geofencing ni sensores.
- No se introdujo una biblioteca nueva de estado.
- No se desactivaron reglas de ESLint.

## 3. Dependencias

Se instaló `@capacitor/geolocation@8.2.6` con `npm install --save-exact @capacitor/geolocation@8.2.6`. Solo se añadieron Geolocation y la transitiva Synapse 1.0.4. `npm ls --all` terminó sin conflictos y confirmó que Core permanece en 8.6.3.

## 4. Permisos Android

Se revisó el manifiesto fuente y el manifiesto combinado. Ambos permisos de ubicación quedaron sin `maxSdkVersion`:

- `ACCESS_COARSE_LOCATION`
- `ACCESS_FINE_LOCATION`

No se añadió `ACCESS_BACKGROUND_LOCATION`. Los límites 30 de Bluetooth se conservaron junto con `BLUETOOTH_SCAN` en `neverForLocation` y `BLUETOOTH_CONNECT`. La compilación agregó correctamente la dependencia de Geolocation.

## 5. Arquitectura del módulo

Se implementó `src/app/pages/location` con carga diferida y `/tabs/location`, como quinta pestaña entre Tareas y Conectar. Los archivos principales son:

- `src/app/core/models/location.model.ts`
- `src/app/core/services/geolocation.service.ts`
- `src/app/core/services/geolocation.service.spec.ts`
- `src/app/pages/location/location.module.ts`
- `src/app/pages/location/location-routing.module.ts`
- `src/app/pages/location/location.page.ts`
- `src/app/pages/location/location.page.html`
- `src/app/pages/location/location.page.scss`
- `src/app/pages/location/location.page.spec.ts`

## 6. GeolocationService

El servicio encapsula las cinco APIs requeridas: `checkPermissions`, `requestPermissions`, `getCurrentPosition`, `watchPosition` y `clearWatch`. Expone posición, permiso, carga, seguimiento, disponibilidad, error y marca temporal mediante observables de solo lectura.

## 7. Obtención puntual

La lectura puntual usa precisión alta fuera de permiso aproximado, timeout de 15 segundos y máximo de 0. No convierte coordenadas faltantes en 0,0 ni transforma precisión ausente en metros reales.

## 8. Rastreo continuo

El servicio protege el registro asíncrono del identificador, invalida callbacks anteriores, libera identificadores tardíos y conserva el identificador si la limpieza falla. `App.addListener('appStateChange')` acompaña la salida de la pestaña y la suspensión. Las pruebas con mocks cubren el comportamiento; no representan GPS físico.

## 9. Manejo de errores

Los códigos oficiales se normalizan como permiso denegado, servicios desactivados, posición no disponible, timeout, Google Play Services, configuración nativa, plataforma no compatible o error desconocido. La ausencia de Internet no se interpreta como ausencia de ubicación.

## 10. Interfaz

La pestaña usa las variables existentes de AlDía. No muestra coordenadas ficticias antes de una lectura. Diferencia lectura anterior, precisión no disponible y actualizaciones con formatos accesibles. Se comprobaron anchos de 320, 375 y 430 píxeles.

## 11. Pruebas automatizadas

Se verificaron 57 pruebas en 10 archivos. En la finalización se incluyen 21 pruebas del servicio de geolocalización y 3 de la página. Vitest terminó con código 0 y 57/57 aprobadas.

## 12. Verificación web y Android

Comandos ejecutados:

- `.\node_modules\.bin\ngc.cmd -p tsconfig.app.json --noEmit --incremental false`: 0.
- `npm.cmd run build -- --configuration production`: 0; 663,49 kB iniciales y 168,83 kB transferidos.
- `.\node_modules\.bin\ngc.cmd -p tsconfig.spec.json --noEmit --incremental false`: 0.
- `npm.cmd test`: 0; 57/57.
- `npm.cmd run lint`: 1; 48 errores conocidos y 2 advertencias de directivas sin uso.
- `npx cap sync android`: 0; Geolocation registrado.
- `android\.\gradlew.bat assembleDebug --refresh-dependencies`: 0; APK generado.
- `git diff --check`: 0.

El build web está en `www/` y `npx cap sync` copió sus activos al proyecto nativo. El APK de 6.057.866 bytes está en `android/app/build/outputs/apk/debug/app-debug.apk`. Gradle necesitó descargar las dependencias nuevas de Geolocation; una primera compilación offline indicó que no estaban en caché, pero el intento conectado terminó con BUILD SUCCESSFUL.

Las pruebas web de permisos, posición puntual y layout se ejecutaron con Chrome y overrides controlados. El intento final de automatizar todo el watch en Chrome encontró que su callback no se publicó de forma estable, por lo que el seguimiento no se presentó como verificado físicamente. Las pruebas unitarias sí comprobaron callbacks, detención, liberación y callbacks tardíos con mocks. ADB informó una lista de dispositivos vacía.

## 13. Documentación

Este documento completa el informe requerido. No contiene credenciales ni rutas privadas innecesarias.

## Resultado final

- Punto de recuperación: `C:\Users\FranklinJeffersonJim\AlDia-backups\fase2-20261216-191514`.
- Índice final SHA-256: `F02B3FFABF534FBAEE438F5D118F9E5929F7C2F78050CCA5A5FB88F904DDFDD8`.
- Mismo índice observado antes de Fase 2; las sincronizaciones nativas no reemplazaron el índice.
- APK debug generado; no instalado ni publicado.
- Validación GPS/BLE física pendiente por ausencia de teléfono.
- No se modificó el último punto de la entrega para iniciar Fase 3, Leaflet ni Motion.

## Riesgos y bloqueos

- La prueba del `watchPosition()` web no quedó cerrada como medición real.
- El Android build requiere acceso a repositorios al resolver dependencias si la caché está fría.
- No hay dispositivo físico para pedir permisos ni validar el proveedor nativo.
- ESLint conserva deuda preexistente y no forma parte de esta fase de calidad.

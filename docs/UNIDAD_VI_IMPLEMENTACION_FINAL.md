# AlDía — Implementación académica de la Unidad VI

**Objetivo:** demostrar servicios de localización y sensores en Android: obtener coordenadas y precisión, seguir cambios, mostrar la posición en un mapa, evaluar una geocerca y leer el acelerómetro. La validación académica final requiere un teléfono y evidencias reales; ver la [guía de demostración](UNIDAD_VI_GUIA_DE_DEMOSTRACION.md).

## Tecnologías y dependencias

Se mantuvieron Ionic 9.1.0, Angular 21.2.27, TypeScript 5.9.3, Capacitor 8.6.3, NgModules, RxJS e Ionic Storage. Se conservaron `@capacitor/geolocation@8.2.6` y el proveedor de ubicación existente.

| Dependencia añadida | Versión | Uso |
|---|---:|---|
| `leaflet` | 1.9.4 | Mapa interactivo |
| `@types/leaflet` | 1.9.23 | Tipos TypeScript, solo desarrollo |
| `@capacitor/motion` | 8.0.1 | Eventos del acelerómetro; requiere Core ≥ 8.0.0 |
| `@types/geojson` | 7946.0.16 | Dependencia transitiva de `@types/leaflet` |

Se ejecutaron `npm install --save-exact leaflet@1.9.4 @capacitor/motion@8.0.1` y `npm install --save-dev --save-exact @types/leaflet@1.9.23`. La comparación del lockfile contra el respaldo comprobó únicamente las cuatro altas anteriores; no se cambiaron paquetes existentes.

## Arquitectura

Ubicación mantiene `/tabs/location`. Un `ion-segment` separa **Mapa** y **Sensores**, con la misma paleta y componentes del proyecto. No hay historial de posiciones o mediciones, ejecución en segundo plano, giroscopio ni cambios al comportamiento de Bluetooth.

| Archivo o directorio, desde `src/app/` | Responsabilidad |
|---|---|
| `core/services/geolocation.service.ts` | Única fuente de posiciones. Lectura puntual, permisos, normalización de errores, `watchPosition()` y `clearWatch()`. |
| `pages/location/location.page.*` y `location.module.ts` | Integración de los modos. Detiene la ubicación al salir de Mapa y el sensor al suspender, salir o cambiar de modo. |
| `pages/location/location-map/` | Leaflet, información de teselas, marcador y círculos. |
| `core/utils/haversine.util.ts`, `core/models/geofence.model.ts`, `core/services/geofence.service.ts` | Distancia, configuración, evaluación e incertidumbre de geocerca. |
| `core/models/motion.model.ts`, `core/services/motion.service.ts`, `pages/location/motion-panel/` | Aceleración, magnitud, disponibilidad y ciclo de vida del listener. |

### Posición y seguimiento

Capacitor consulta el proveedor del sistema; no presuponemos que toda lectura viene del GPS. Se muestran latitud y longitud en grados, precisión horizontal en metros y hora cuando está disponible. Si falla la lectura, se distingue el último valor anterior de una posición actual. Se diferencian permiso denegado, servicios de ubicación desactivados, posición no disponible y otros errores. El mapa consume el mismo estado RxJS que la tarjeta de coordenadas; no añade un observador.

El seguimiento se inicia explícitamente. El servicio reserva una sesión mientras llega su identificador, evita duplicados y libera los registros tardíos. Se detiene al dejar la vista, cambiar a Sensores o suspender la app; no se reanuda solo.

### Leaflet y OpenStreetMap

El mapa permite desplazarse, cambiar el zoom y recentrar bajo demanda. El marcador y el círculo de precisión se actualizan sin recrear el mapa ni quitarle al usuario el control de la vista. Las teselas usan `https://tile.openstreetmap.org/{z}/{x}/{y}.png` con atribución visible. No hay descarga masiva ni precarga offline. Un error de teselas no descarta coordenadas disponibles.

En Android, `capacitor.config.ts` añade un identificador de AlDía al agente del WebView sin reemplazarlo. En web se conserva la identificación y el envío de referencia del navegador. Al consultar el mapa, el proveedor recibe solicitudes correspondientes al área que se está visualizando.

Referencias: [Leaflet](https://leafletjs.com/reference.html) y [política de uso de teselas de OpenStreetMap](https://operations.osmfoundation.org/policies/tiles/).

### Geocerca

Es una evaluación circular en primer plano, no un servicio geográfico de fondo. El centro se elige en el mapa o con la posición actual, y el radio inicial de **100 m** puede modificarse. Haversine convierte las diferencias angulares a radianes y calcula `d = 2 · 6 371 000 · atan2(√a, √(1 − a))`, donde `a = sen²(Δlat/2) + cos(lat₁) · cos(lat₂) · sen²(Δlon/2)`. Si el margen de precisión cruza el límite no se confirma entrada ni salida. Solo se notifica un cambio confirmado entre dentro y fuera, no la primera evaluación ni lecturas repetidas.

### Acelerómetro

Se consume `Motion.addListener('accel', …)`. Los ejes se muestran en m/s²; se identifica si la lectura incluye gravedad. Si un eje no existe se muestra como no disponible; la magnitud `√(x² + y² + z²)` requiere tres valores. Se limita el ritmo de repintado y se retira el listener al detener.

Motion usa eventos web bajo el WebView. El acceso depende de permisos, del hardware y del dispositivo. El panel no sustituye lecturas ausentes por datos ficticios. Fuente: [Motion 8.0.1](https://unpkg.com/@capacitor/motion@8.0.1/README.md).

## Punto de recuperación

El respaldo externo `AlDia-backups/unidad-vi-20261216-201556` conserva el árbol de trabajo, los archivos nuevos de las fases anteriores y `.git` completo. Se cotejaron 334 archivos con SHA-256; `git fsck --full` terminó con código 0 y coincidieron `HEAD`, el estado y la huella del índice. El manifiesto de hashes está junto a la copia. No publicar ese respaldo porque contiene configuración local.

## Cumplimiento y validación física

| Requisito | Implementación |
|---|---|
| 1. Ubicación real | API Geolocation de Capacitor y proveedor del dispositivo. |
| 2. Latitud y longitud | Tarjeta de coordenadas en Mapa. |
| 3. Precisión | Valor en metros y círculo cuando está disponible. |
| 4. Leaflet y OpenStreetMap | Mapa con zoom, desplazamiento y atribución. |
| 5. Marcador | Posición actual recibida del servicio existente. |
| 6. Seguimiento | `watchPosition()` en primer plano y liberación mediante `clearWatch()`. |
| 7. Errores de ubicación | Estados y orientación diferenciados. |
| 8. Geocerca simulada | Haversine con radio terrestre de 6 371 000 m. |
| 9. Dentro o fuera | Radio y centro ajustables; incertidumbre y avisos de transición. |
| 10. Sensor | Acelerómetro mediante Motion, sin giroscopio. |

Las filas describen lo implementado, no una certificación de hardware. ADB no enumeró un teléfono o emulador conectado. Pendiente: instalar manualmente, validar permisos y posición real, recepción de teselas en el WebView, cambios reales del marcador, cruce de geocerca, errores, sensor y liberación al suspender. Las capturas y el video deben producirse después de estas pruebas, sin fabricar evidencias.

## Resultados de verificación y APK

| Comando o comprobación | Resultado observado |
|---|---|
| `npm ls --all` | Código 0, sin conflictos. |
| `npm.cmd test` | 79/79 pruebas, 14 archivos. Se conservaron las 57 anteriores; se añadieron 9 de geocerca y mapa, 11 de Motion, 1 de cambio de segmento y 1 de regreso al primer plano. |
| `.\node_modules\.bin\ngc.cmd -p tsconfig.spec.json --noEmit --incremental false` | Código 0. |
| `npm.cmd run lint` | Código 1: mismos 48 errores y dos avisos preexistentes. No se cambiaron reglas. |
| `npm run build -- --configuration production` | Código 0; 674,63 kB iniciales, 171,04 kB estimados de transferencia. Aviso no bloqueante: Leaflet se empaqueta como CommonJS. |
| Navegador aislado | 32/32 comprobaciones de interfaz y ciclo de vida a 320 px. Posiciones emuladas, callback controlado para las actualizaciones, teselas de prueba interceptadas y evento de aceleración sintético. El mapa pasó la reentrada; no hubo observadores duplicados ni un reinicio automático. |
| `npx cap sync android` | Código 0; se comprobó `www/index.html`, sus 13 referencias CSS/JS y coincidencia SHA-256 del `index.html` copiado. |
| `cd android`, `.\gradlew.bat assembleDebug` | Código 0 con JDK 21.0.11, SDK 36 y Gradle 8.14.3. Avisos sobre repositorios `flatDir`, sin errores. Tras corregir el regreso del acelerómetro, se actualizó solo el bundle con `npx cap copy android` y se recompiló el APK; no se repitió la sincronización de plugins. |
| `adb devices` | No enumeró dispositivos. No se instaló ni se ejecutó el APK en hardware. |
| `git diff --check` | Código 0. |

La revisión independiente reprodujo que, al volver del fondo en Sensores, el botón de inicio podía permanecer deshabilitado. La prueba añadida falló antes de la corrección y pasó después. Ahora la actividad en primer plano es una señal reactiva; el botón vuelve a estar disponible, pero el usuario debe iniciar de nuevo la medición. El verificador confirmó la corrección con la prueba focalizada (1/1, código 0).

**APK debug:** `android/app/build/outputs/apk/debug/app-debug.apk`, **6 272 777 bytes**. SHA-256: `F36A7ED52D23C17984E44A01089C7694871247F6A290ADE1E2E30CD3A524ABC6`. Se comprobaron el archivo y los activos `index.html`, `capacitor.config.json` y `capacitor.plugins.json` dentro del APK. No se configuró firma de distribución ni se publicó ningún artefacto.

`apksigner.bat verify --verbose` confirmó la firma de depuración (esquema v2, código 0). `aapt.exe dump badging` confirmó el paquete `com.aldia.productividad`, la actividad de inicio `MainActivity`, SDK mínimo 24 y destino 36. Estas comprobaciones no son una instalación.

### Android: manifiesto y registro nativo

- Manifiesto combinado debug: `ACCESS_FINE_LOCATION` y `ACCESS_COARSE_LOCATION` aparecen una sola vez cada uno, sin `maxSdkVersion`. No aparece `ACCESS_BACKGROUND_LOCATION` ni un requisito obligatorio de hardware GPS.
- `BLUETOOTH` y `BLUETOOTH_ADMIN` conservan `maxSdkVersion=30`; `BLUETOOTH_SCAN` conserva `neverForLocation`; `BLUETOOTH_CONNECT` sigue declarado.
- `capacitor.plugins.json` registra los siete plugins Android de la Fase 2, incluidos Geolocation 8.2.6 y Bluetooth LE 8.4.0. Motion 8.0.1 se implementa con la API web y no añade una clase de plugin al registro nativo; se incluye en los activos JS.

### Git y artefactos locales

Se preservaron `master`, el commit `23889cdbf2891a67ec5e6897fdea957d0255097c` y las 109 entradas preparadas. SHA-256 del índice: `F02B3FFABF534FBAEE438F5D118F9E5929F7C2F78050CCA5A5FB88F904DDFDD8`. No se hicieron commits, cambios de rama ni push. Se añadieron las dependencias, el código y sus pruebas, la guía, este informe y la bitácora; también se completó la [Fase 2](FASE_2_GEOLOCALIZACION.md). Los activos sincronizados, salidas de Gradle y APK son locales y permanecen ignorados.

La revisión nativa adicional no emitió una continuación válida ni un recibo. Esto es independiente de las pruebas funcionales, la compilación y la comprobación del manifiesto.

# AlDía — Fase 2: geolocalización en primer plano

La pestaña **Ubicación** incorpora una lectura puntual y seguimiento mediante el plugin oficial de Capacitor. La pantalla muestra coordenadas, precisión horizontal y fecha de la última medición disponible. No guarda recorridos ni inicia el seguimiento automáticamente. No se incorporaron mapas, geofencing, sensores ni servicios en segundo plano.

Referencias del proyecto: [planificación](PLANIFICACION.md), [auditoría](AUDITORIA_TECNICA_UNIDAD_VI.md), [Fase 0](FASE_0_LINEA_BASE.md) y [Fase 1](FASE_1_ESTABILIZACION.md).

## Protección y revisión previa

El punto de recuperación externo `fase2-20261216-191514` está en la carpeta privada `AlDia-backups` del usuario, separado del respaldo anterior. Se verificaron 323 archivos mediante SHA-256, incluidos el árbol de trabajo, los archivos sin rastrear, `.git` y las configuraciones locales de SDK y JDK. El manifiesto de hashes está junto a la carpeta de respaldo. No publicar la copia ni sus configuraciones.

`git fsck --full` en la copia terminó con código 0 y cuatro objetos sin referencia ya presentes. Coincidieron `HEAD`, el estado detallado de Git y el índice (SHA-256 `F02B3FFABF534FBAEE438F5D118F9E5929F7C2F78050CCA5A5FB88F904DDFDD8`). Para recuperar, duplicar la copia en una carpeta privada nueva, verificar el manifiesto y ejecutar `git --no-optional-locks status --porcelain -uall` y `git fsck --full`. No restaurar solo el commit base.

Al comenzar se observaron 109 entradas preparadas, 15 archivos rastreados con cambios adicionales y 12 archivos sin rastrear. Frente a la instantánea anterior, el índice incorporaba únicamente `.atl/.skill-registry.cache.json`, de origen no atribuido. Se preservó sin modificarlo. Revisarlo antes de una futura publicación.

La verificación independiente de la Fase 1 reprodujo dos defectos también presentes en la línea base, no regresiones críticas nuevas. Se incorporaron tres pruebas que inicialmente fallaron y se cerraron ambos hallazgos:

- **DATA-02:** `src/app/core/models/task.model.ts` rechaza fechas imposibles o cadenas como `"0"` antes de reescribir tareas. Pruebas en `src/app/core/services/task.service.spec.ts`.
- **BLE-04:** `src/app/core/services/bluetooth.service.ts` invalida callbacks y libera notificaciones si falla el arranque tras registrar el listener. Prueba en `src/app/core/services/bluetooth.service.spec.ts`.

La segunda comprobación independiente confirmó 14/14 pruebas de tareas y Bluetooth. No se modificó el formato de datos.

## Dependencias y permisos

Se consultaron los metadatos publicados de [Geolocation 8.2.6](https://www.npmjs.com/package/@capacitor/geolocation/v/8.2.6) y el árbol instalado. El plugin requiere `@capacitor/core >=8.0.0` y `@capacitor/synapse ^1.0.4`. El ensayo previo y `npm install --save-exact @capacitor/geolocation@8.2.6` añadieron al plan únicamente Geolocation 8.2.6 y su dependencia transitiva Synapse 1.0.4. `npm ls --all` y la consulta de los tres paquetes terminaron sin conflictos. `package.json` fija la versión exacta y la comparación de `package-lock.json` no mostró cambios en los paquetes preexistentes. Core, CLI y Android permanecen en 8.6.3.

En `android/app/src/main/AndroidManifest.xml` se eliminó `maxSdkVersion="30"` de las declaraciones existentes de `ACCESS_COARSE_LOCATION` y `ACCESS_FINE_LOCATION`. Se mantuvieron los límites de `BLUETOOTH` y `BLUETOOTH_ADMIN`, `BLUETOOTH_SCAN` con `neverForLocation`, `BLUETOOTH_CONNECT` y BLE opcional. No se pidió ubicación de fondo ni se exigió GPS como hardware.

## Arquitectura y ciclo de vida

Archivos de la aplicación relativos a `src/app/`:

| Archivos | Responsabilidad |
|---|---|
| `core/models/location.model.ts` | Contratos de lectura, precisión y tiempo opcionales, permiso, seguimiento, disponibilidad y error. |
| `core/services/geolocation.service.ts` | Encapsula el plugin. Expone `state$` de solo lectura y conserva únicamente la última posición en memoria. |
| `pages/location/location.module.ts`, `location-routing.module.ts` | NgModule de carga diferida y ruta hija. |
| `pages/location/location.page.ts`, `location.page.html`, `location.page.scss` | Ciclo de vida, acciones y tarjetas accesibles con la paleta y tipografía existentes. |
| `pages/tabs/tabs-routing.module.ts`, `tabs.page.html`, `tabs.page.scss` | `/tabs/location` entre Tareas y Conectar, sin cambiar rutas anteriores. |
| `core/services/geolocation.service.spec.ts`, `pages/location/location.page.spec.ts` | Pruebas unitarias y de página con implementaciones simuladas únicamente en las pruebas. |

1. Al entrar se registra `App.addListener('appStateChange', …)` y se comprueba el permiso sin pedirlo. El acceso nativo solo se solicita mediante una acción explícita. En web la propia lectura del navegador controla el diálogo. Se respeta el rechazo y se vuelve a consultar el estado al regresar de Ajustes.
2. `getCurrentPosition()` usa un límite de 15 segundos y `maximumAge: 0`. Con permiso aproximado se evita pedir alta precisión. Una medición puede proceder de varios proveedores, no necesariamente del GPS. Un cero medido es válido; datos ausentes no se convierten en coordenadas ni precisión ficticias.
3. `watchPosition()` reserva la sesión antes de cualquier espera, con intervalo deseado de 5 segundos y mínimo de 3 segundos en Android. El identificador se libera con `clearWatch()`. Detener invalida callbacks incluso si el identificador aún no llegó; cuando llega, se libera antes de admitir otra sesión. Si la limpieza falla se conserva el identificador para reintentar.
4. Al salir de la pestaña o pasar al fondo se detiene el seguimiento. Al volver se comprueba disponibilidad, incluso si sigue pendiente el cierre anterior. No se reinicia sin una nueva acción. Se quita el listener al salir y se descartan registros que terminan tarde.

## Errores y recuperación

La [documentación de la versión instalada](https://unpkg.com/@capacitor/geolocation@8.2.6/README.md) y los códigos del navegador permiten clasificar errores sin analizar el texto de una excepción. La última lectura se etiqueta como anterior tras un fallo. La conectividad de red no decide si hay ubicación.

| Código, con prefijo nativo `OS-PLUG-GLOC-` | Resultado |
|---|---|
| `0003`, `0008`; web 1 | Acceso denegado o restringido. Orientación para concederlo en Ajustes. |
| `0007`, `0009`, `0016`, `0017` | Revisar y activar los servicios o ajustes de ubicación. |
| `0002`; web 2 | Posición no disponible; reintentar. |
| `0010`; web 3 | Tiempo agotado. |
| `0014`, `0015` | Revisar Servicios de Google Play. |
| `0004`–`0006`, `0011`–`0013`, `0018` | Parámetros o configuración. Durante la limpieza, `0012` indica que el identificador ya no existe. |
| `UNAVAILABLE`, `UNIMPLEMENTED`, otros | Plataforma no compatible o error desconocido, con mensajes diferenciados. |

## Evidencia de compilación y seguimiento

La Fase 2 obtuvo 57/57 pruebas, build web en `www/index.html`, `npx cap sync android` con Geolocation 8.2.6 y compilación `assembleDebug` correcta usando JDK 21. El primer intento sin conexión no encontró la dependencia nativa en caché; el intento con resolución de dependencias terminó correctamente. El manifiesto combinado conservó los permisos Bluetooth y declaró ubicación aproximada y precisa sin límite de API, sin permiso de ubicación de fondo.

El seguimiento web que había quedado pendiente se comprobó durante el cierre de la Unidad VI en Chrome aislado: permiso denegado, lectura con coordenadas y precisión emuladas, doble pulsación con un único observador, `clearWatch()` al detener, salir y suspender, y ausencia de reinicio automático. Cambiar una coordenada mediante CDP con el observador activo hizo que Chrome devolviera el código 2; la actualización reactiva se comprobó mediante un callback controlado en el navegador. No es evidencia de GPS físico. Véase el [informe consolidado](UNIDAD_VI_IMPLEMENTACION_FINAL.md) para el APK actualizado y la validación pendiente.

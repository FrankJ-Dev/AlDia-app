# AlDía — Fase 1: estabilización funcional

**Fecha:** 16 de diciembre de 2026. Referencias: [auditoría](AUDITORIA_TECNICA_UNIDAD_VI.md), [línea base](FASE_0_LINEA_BASE.md) y [planificación](PLANIFICACION.md).

Se estabilizaron tareas, perfil, navegación y ciclo de vida de BLE y red. Se mantienen NgModules, RxJS, Ionic Storage, las claves y los formatos existentes. No se cambiaron dependencias, permisos, rutas declaradas ni estilos. Los resultados de BLE corresponden a simulaciones, no a una prueba de radio.

## Recuperación antes de editar

- Copia privada externa: `C:\Users\FranklinJeffersonJim\AlDia-backups\fase1-20261216-184649`.
- Manifiesto de hashes: `C:\Users\FranklinJeffersonJim\AlDia-backups\fase1-20261216-184649.sha256`.
- Se copiaron y cotejaron por SHA-256 313 archivos: árbol de trabajo rastreado, cuatro archivos sin rastrear, `.git` completo con objetos e índice y las configuraciones locales `android/local.properties` y `android/.gradle/config.properties`. Se excluyeron dependencias, compilaciones y cachés regenerables. La copia contiene configuración local: **no publicarla**.
- `git -C <copia> fsck --full` terminó con código 0; informó cuatro blobs sin referencia, conservados. Se comprobó que `HEAD`, el estado `--porcelain -uall` y la huella del índice coincidían con el original. La copia funciona como repositorio independiente. No se restauró sobre el proyecto.
- El índice inicial contenía 93 altas y 15 modificaciones. No había diferencias rastreadas fuera del índice. Sin rastrear: dos archivos de `.atl/`, la auditoría y el informe de Fase 0.
- `HEAD`: `23889cdbf2891a67ec5e6897fdea957d0255097c` en `master`. SHA-256 de `.git/index`: `110FC508F85C8A274CA63D4F2FD5E96F7733A00E4A5063593F31A50A74BDBD64`.

**Para recuperar:** conservar intacta la copia maestra, duplicarla en una carpeta nueva fuera del proyecto, incluyendo `.git`, y cotejar cada ruta con el manifiesto antes de trabajar. Ejecutar `git --no-optional-locks status --porcelain -uall` y `git fsck --full` en esa carpeta. Reponer las dependencias del archivo de bloqueo solo con autorización. No sustituir el repositorio actual ni recuperar únicamente `HEAD`: se perdería la distinción entre cambios preparados y archivos de trabajo.

## Soluciones y archivos

Rutas relativas a `src/app/`. Los identificadores corresponden a la auditoría.

| Hallazgos | Archivos | Cambio |
|---|---|---|
| TASK-01, DATA-01, DATA-02 | `core/models/task.model.ts`, `core/services/task.service.ts` | Cola de operaciones para crear, editar, completar, eliminar y vaciar. Cada operación calcula desde el último estado publicado, escribe `aldia.tasks.v1` y solo entonces publica. El rechazo llega al solicitante sin bloquear la cola. Se validan campos, fechas, categorías, prioridades e identificadores únicos. Un formato incompatible bloquea la escritura, incluido el vaciado. La interfaz distingue carga, error con reintento, vacío y datos disponibles. |
| TASK-02, DASH-04 | `core/services/task-actions.service.ts`, `pages/tasks/tasks.page.ts`, `pages/tasks/tasks.page.html`, `home/home.page.ts`, `home/home.page.html` | Inicio y Tareas comparten la confirmación. Solo el cierre con rol destructivo elimina. Los fallos al completar o eliminar producen mensajes visibles. |
| DASH-02, DASH-03, DASH-05 | `home/home.page.ts`, `home/home.page.html` | Clasificación por día local: vencidas, hoy, próximas y sin fecha. Las tres próximas tienen cupo propio. Se excluyen completadas y se distinguen lista vacía y trabajo terminado. Se actualiza la fecha al entrar, reanudar o cambiar la visibilidad. |
| PROFILE-01 a PROFILE-03, DASH-01 | `core/services/preferences.service.ts`, `pages/settings/settings.page.ts`, `pages/settings/settings.page.html`, `home/home.page.*` | `BehaviorSubject` publica después de guardar `aldia.profile.v1`. El saludo y los avatares reflejan el nombre confirmado. Se valida después de recortar espacios. Una lectura fallida protege el perfil y permite reintentar. Perfil también informa fallos al vaciar tareas. |
| NAV-01 | `pages/task-form/task-form.page.ts`, páginas de Inicio y Tareas | Crear y editar transmiten el origen. Solo `home` selecciona `/tabs/home`; `tasks`, valores ausentes o arbitrarios vuelven a `/tabs/tasks`. Guardar y cancelar comparten el destino. |
| BLE-01 a BLE-04 | `core/services/bluetooth.service.ts`, `pages/bluetooth/bluetooth.page.ts`, `pages/bluetooth/bluetooth.page.html` | Reintento y desconexión visibles. Se ordenan las acciones nativas y se desconecta antes de sustituir el periférico. Se ignoran callbacks antiguos, se comprueba el adaptador al volver y se limita el escaneo a 15 segundos por defecto, configurable en `scan(timeoutMs)`. La salida detiene la búsqueda y libera la vigilancia del adaptador. Se conserva la restricción web. |
| NET-01 | `core/services/network.service.ts` | Se evita el alta concurrente de listeners. Tras un fallo, se usa el estado del navegador y un temporizador de reintento con espera exponencial de 1 a 60 segundos. Se retiran los listeners alternativos al recuperar la conexión y los recursos al destruir el servicio. |

## Pruebas incorporadas

- `core/services/task.service.spec.ts`: escrituras cruzadas, persistencia y publicación, recuperación tras rechazos, lectura y reintento, rechazo de registros incompatibles. Antes de corregir el comportamiento fallaban tres de cuatro casos.
- `core/services/task-actions.service.spec.ts`: confirmación, cancelación, cierre por el fondo y aviso ante fallo de cambio de estado.
- `core/services/preferences.service.spec.ts`: lectura incompatible, error de cuota, publicación tras guardar y validación de nombres vacíos o con espacios.
- `home/home.page.spec.ts`: se conservó la prueba original y se proporcionó `Storage` aislado. Se añadió la actualización de saludo y avatar y la clasificación por día.
- `pages/task-form/task-form.page.spec.ts`: guardar y cancelar en creación y edición desde ambos orígenes, apertura directa y origen no permitido.
- `core/services/bluetooth.service.spec.ts`, `core/services/network.service.spec.ts`: simulaciones con callbacks y relojes controlados. Se reprodujeron seis fallos iniciales; los nueve casos finales de este bloque pasaron.

## Verificación y comparación con la Fase 0

Comandos desde la raíz en PowerShell, con dependencias ya instaladas, `CI=true`, `NG_CLI_ANALYTICS=false`, `npm_config_offline=true` y `GIT_OPTIONAL_LOCKS=0` para las comprobaciones finales. El build se dirigió a una ruta temporal externa en lugar de sustituir `www/`.

| Comando | Fase 0 | Fase 1 | Salida final |
|---|---|---|---:|
| `.\node_modules\.bin\ngc.cmd -p tsconfig.app.json --noEmit --incremental false` | Correcto | Correcto | 0 |
| `npm.cmd run build -- --configuration production --output-path="$env:LOCALAPPDATA\Temp\opencode\aldia1-184649\www"` | 640,83 kB iniciales | 647,82 kB iniciales; transferencia estimada 163,90 kB | 0 |
| `.\node_modules\.bin\ngc.cmd -p tsconfig.spec.json --noEmit --incremental false` | Correcto | Correcto | 0 |
| `npm.cmd test` | 1 aprobada, 1 fallida | 29 aprobadas en 8 archivos | 0 |
| `npm.cmd run lint` | 52 errores | 48 errores y 2 avisos del lanzador | 1 |
| `git diff --check` | Sin referencia | Sin errores en diferencias rastreadas | 0 |

Para verificar por bloques se usaron `npm.cmd test -- --include=src/app/core/services/task.service.spec.ts` y `npm.cmd test -- --include=src/app/core/services/bluetooth.service.spec.ts --include=src/app/core/services/network.service.spec.ts`. Antes de completar la interfaz, el compilador señaló las nuevas API aún ausentes; después pasaron las 20 pruebas disponibles de ese bloque y los anteriores.

**ESLint no está en verde.** Se comparó `eslint src --ext .ts,.html --no-cache -f json` contra una copia temporal de las fuentes previas con la misma configuración y dependencias. Por archivo, regla y gravedad no aparecieron errores adicionales. Se redujeron tres `prefer-control-flow` (Inicio y Perfil) y un `prefer-inject` (Tareas). Quedan 27, 20 y un `no-output-native`, respectivamente. `npm.cmd run lint` también mostró dos avisos de directiva sin uso en `task-form.page.ts:106` y `src/main.ts:6`; no se reprodujeron con ESLint directo. No se añadieron supresiones.

### Prueba web en producción

Se ejecutó un guion temporal con `node "$env:LOCALAPPDATA\Temp\opencode\aldia1-web-184649.cjs"`, servidor HTTP en `127.0.0.1` con puerto efímero y Chrome sin interfaz, perfil nuevo y datos ficticios. La primera ejecución no llegó a abrir la aplicación porque buscaba `www/index.html`; se corrigió únicamente la raíz del servidor temporal a `www/browser/`. La ejecución posterior terminó con código 0 y **20 comprobaciones superadas**:

- Inicio, rechazo de espacios en Perfil, actualización inmediata del saludo y avatar.
- Crear y editar desde Inicio y desde Tareas, con regreso a la pestaña correcta. Cancelar desde ambas y rechazar un origen externo mediante el destino seguro.
- Tarea sin fecha visible, completar y volver a dejar pendiente, comprobar títulos después de recargar.
- Confirmación y cancelación desde Inicio, eliminación confirmada desde ambas vistas y verificación tras recargar.
- Restricción de BLE en navegador. No se simularon permisos ni un periférico en esta prueba web.

## Estado final del repositorio

Se mantuvieron `master`, `HEAD` y el índice original (108 entradas preparadas; misma huella). Hay cambios sin preparar en 15 archivos rastreados. De los 13 archivos sin rastrear, cuatro ya existían, siete son nuevos archivos de aplicación o pruebas, y dos son este informe y la bitácora `odd/tasks/aldia-fase-1.md`. No se prepararon cambios, no se hicieron commits ni se cambió de rama. No se generó ningún APK ni se sincronizó Android.

## Límites y recomendaciones para la Fase 2

1. Confirmar en Android físico con un periférico BLE el reintento tras conceder permisos, apagado y encendido, cambio entre dos equipos, desconexión externa y salida mientras se inicia un escaneo. Las pruebas con mocks no demuestran el comportamiento de la radio.
2. Comprobar la reactivación del dispositivo durante un cambio de día y la persistencia tras reiniciar Android. La prueba web verificó recargas, no reinicios de teléfono. La cola de tareas coordina una instancia del servicio, no escritores independientes en varias pestañas.
3. Mantener las reglas de ESLint y resolver la deuda restante en la fase de calidad. No se migraron plantillas ni constructores de forma global.
4. Antes de integrar ubicación, revisar por separado los permisos limitados a API 30, el manifiesto combinado y la compatibilidad de los plugins con Capacitor 8. No se inició la Fase 2.

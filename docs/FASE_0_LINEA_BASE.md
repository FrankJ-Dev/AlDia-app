# AlDía — Fase 0: línea base y preparación del entorno

**Fecha:** 16 de diciembre de 2026 · **Plataforma:** Windows x64 · **Referencia:** [Auditoría técnica de la Unidad VI](AUDITORIA_TECNICA_UNIDAD_VI.md).

**El build web de producción funciona. La línea base no está en verde:** Vitest presenta un fallo de configuración de `Storage` y ESLint informa 52 errores. El JDK 21, el SDK Android y el wrapper están disponibles, pero no se ha demostrado la compilación nativa. No hay dispositivo visible mediante ADB. **No se creó un punto de recuperación:** la estrategia queda pendiente de autorización.

## 1. Estado inicial de Git

| Comprobación | Resultado antes de crear este informe |
|---|---|
| Rama | `master` |
| Último commit | `23889cdbf2891a67ec5e6897fdea957d0255097c` · 2026-12-09 · `Initial commit` |
| Preparados | 108 archivos: 93 añadidos y 15 modificados; 10 494 inserciones y 4 841 eliminaciones |
| Cambios rastreados sin preparar | Ninguno |
| Sin rastrear | `.atl/.skill-registry.cache.json`, `.atl/skill-registry.md`, `docs/AUDITORIA_TECNICA_UNIDAD_VI.md` |
| Huella del listado del índice | `dcd9b5c2ef19b9225dc13662a2dbe1bc3ee14c8b` antes y después de las pruebas |
| Huella Git de la auditoría previa | `ad2fb91dd43d7452c4947fc2977a474a3fb9fb4b` |

Se mantiene el recuento de 108 preparados de la auditoría. Además del directorio `.atl/`, ahora aparece el informe previo sin rastrear. El recuento histórico no prueba igualdad de contenido con aquella fecha. Las huellas permiten comparar el estado observado en esta fase; **no son una copia recuperable ni un commit**.

Consultas desde la raíz: `git status -sb`, `git status --porcelain -uall`, `git log -1 --format='%H %cs %s'`, `git diff --cached --stat`, `git diff --stat`, `git ls-files --others --exclude-standard`, `git status --ignored --short`, `git ls-files -s | git hash-object --stdin` y `git hash-object docs/AUDITORIA_TECNICA_UNIDAD_VI.md`. La huella del listado se calculó en PowerShell; usar el mismo entorno para compararla.

Git advirtió sobre una ruta demasiado larga en un artefacto Android ignorado dentro de `node_modules/@capacitor-community/bluetooth-le/`. También avisó de una posible conversión LF a CRLF en `src/main.ts` y `src/app/pages/task-form/task-form.page.ts`. No se normalizaron archivos.

### Exclusiones y revisión previa a publicar

- [`.gitignore`](../.gitignore) excluye `node_modules/`, `www/`, `dist/`, `.angular/`, cobertura, registros y varios archivos de IDE. Hay excepciones para archivos de VS Code; revisar `.vscode/settings.json` y `.vscode/extensions.json` antes de compartirlos.
- [`android/.gitignore`](../android/.gitignore) excluye `local.properties`, `.gradle/`, `build/`, APK/AAB, activos web copiados, configuraciones generadas y el puente Cordova generado. Se observaron artefactos previos en estas rutas; no son evidencia de un build nativo de esta fase.
- `git check-ignore` confirmó la exclusión de `android/local.properties` y `www/index.html`, pero no la de `.env`, `.env.local`, `android/app/release.jks`, `android/app/key.keystore`, `android/app/google-services.json` ni `.atl/skill-registry.md`. Los patrones Android para almacenes de claves y Google Services están comentados. Estos nombres representan comprobaciones de patrones, no archivos necesariamente presentes.
- Mantener fuera de publicación claves de firma, contraseñas, tokens, rutas locales y cachés de herramientas. Revisar la configuración de servicios por proyecto. `.atl/` incluye información del entorno local. No añadir todo el directorio de trabajo indiscriminadamente.
- Los archivos rastreados `android/app/capacitor.build.gradle`, `android/capacitor.settings.gradle` y `android/gradle/wrapper/gradle-wrapper.jar` son parte del material de construcción actual. No confundirlos con APK, cachés o salidas desechables.
- Se revisaron nombres de archivos rastreados y patrones de credenciales en el índice mediante `git ls-files` y `git grep --cached -ilE` (sin imprimir valores; búsqueda de texto excluyó `package-lock.json`). En `src/environments/environment*.ts` se identificó la propiedad `production`. No aparecieron coincidencias evidentes de credenciales en el alcance revisado. No fue un escaneo exhaustivo de secretos, binarios ni historial.

## 2. Entorno verificado

| Herramienta | Versión o estado | Comprobación |
|---|---|---|
| Node.js / npm | 24.14.0 / 11.9.0 | `node -v`, `npm.cmd -v` |
| Ionic CLI | 7.2.1 global | `ionic.cmd --version` |
| Angular CLI / Angular | 21.2.27 / 21.2.27 | `.\node_modules\.bin\ng.cmd version` |
| Capacitor CLI / Core | 8.6.3 / 8.6.3 | `.\node_modules\.bin\cap.cmd --version` y metadatos instalados |
| Ionic Angular / TypeScript | 9.1.0 / 5.9.3 | `node_modules/<paquete>/package.json` |
| RxJS / Ionic Storage Angular / Vitest | 7.8.2 / 4.0.0 / 4.1.12 | Metadatos instalados |
| Chrome | 159.0.8154.59 | Versión del ejecutable local |
| JDK de Gradle del proyecto | JetBrains Runtime OpenJDK y `javac` 21.0.11 | Ejecutables de `$HOME\.jdks\jbr-21.0.11\bin` |
| JBR integrado en Android Studio | Java y `javac` 25.0.4.1 | Ejecutables de `Android Studio\jbr\bin`; no se usó para Gradle |
| Gradle | Wrapper 8.14.3, JVM 21.0.11, salida 0 | `.\android\gradlew.bat --offline --version` |
| Android SDK | Plataformas `android-36` y `android-37.0`; Build Tools 35.0.0 y 36.0.0 | Ruta de `android/local.properties`; existe `platforms/android-36/android.jar` |
| ADB | 1.0.41, Platform Tools 37.0.3-16887417 | `adb.exe version` por ruta completa |
| Dispositivos | Ninguno enumerado, salida 0 | `adb.exe devices` por ruta completa; inició el servidor local en el puerto 5037 |

La aplicación conserva NgModules. No se actualizaron paquetes, herramientas, reglas ni configuración del sistema.

### Disponibilidad desde la consola

`Get-Command` no encontró `java`, `javac`, `gradle`, `adb` ni `sdkmanager` en `PATH`. `JAVA_HOME`, `ANDROID_HOME`, `ANDROID_SDK_ROOT` y `GRADLE_USER_HOME` no estaban definidos. No se identificó una instalación de `cmdline-tools` en la ruta consultada. Esto no significa que falten el SDK, ADB o el compilador Java.

Android Studio selecciona `#GRADLE_LOCAL_JAVA_HOME`; `android/.gradle/config.properties` apunta al JBR 21 local. Para verificar el wrapper se ajustó `JAVA_HOME` **solo en el proceso de comprobación**. La distribución ya estaba en caché. Comandos equivalentes para repetir desde PowerShell, usando la ubicación del SDK indicada por `sdk.dir`:

```powershell
$env:JAVA_HOME = "$HOME\.jdks\jbr-21.0.11"
& "$env:JAVA_HOME\bin\java.exe" -version
& "$env:JAVA_HOME\bin\javac.exe" -version
.\android\gradlew.bat --offline --version
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" version
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" devices
```

Para futuras sesiones de terminal, reutilizar ese JDK y el wrapper. Si se necesita `sdkmanager`, comprobar primero el administrador de SDK de Android Studio y solicitar autorización antes de instalar herramientas. Para ADB basta la ruta completa o añadir `platform-tools` al entorno de la sesión.

## 3. Compilación, pruebas y ESLint

Se revisó [package.json](../package.json): `ng` → `ng`, `start` → `ionic serve`, `build` → `ng build`, `watch` → `ng build --watch --configuration development`, `test` → `ng test --watch=false`, `lint` → `ng lint`. [angular.json](../angular.json) configura `@angular/build:application`, producción por defecto, `@angular/build:unit-test` y `@angular-eslint/builder:lint`.

**Aislamiento.** Se copiaron a una carpeta temporal externa los archivos de trabajo enumerados por Git para la parte web, sin `android/`, `docs/` ni `.vscode/`, junto con las dependencias locales existentes. `robocopy` informó 48 570 archivos copiados y cero fallos (salida 1: hubo copias). No se usó una instalación nueva ni se cambió el `www/` original. Se ejecutó con `CI=true`, `NG_CLI_ANALYTICS=false`, `npm_config_offline=true`, `NO_COLOR=1` y caché npm temporal. Los comandos de la tabla se lanzaron desde la raíz de esa copia mediante `cmd.exe /d /c`, combinando salida y errores con `2>&1`.

| Comando exacto | Salida | Resultado observado |
|---|---:|---|
| `node_modules\.bin\ngc.cmd -p tsconfig.app.json --noEmit --incremental false` | 0 | Compilación Angular sin emisión correcta |
| `npm.cmd run build -- --configuration production` | 0 | Generó `www/` temporal en 21,982 s. Total inicial: 640,83 kB; transferencia estimada: 162,53 kB |
| `node_modules\.bin\ngc.cmd -p tsconfig.spec.json --noEmit --incremental false` | 0 | Las especificaciones compilan |
| `npm.cmd test` | 1 | Vitest ejecutó 2 archivos y 2 pruebas: 1 aprobada y 1 fallida en 27,50 s |
| `npm.cmd run lint` | 1 | 52 errores y 0 advertencias |

### Fallo real de Vitest

`src/app/app.component.spec.ts` pasó. `src/app/home/home.page.spec.ts > HomePage > should create` falló al crear el componente:

```text
NG0201: No provider found for `Storage`. Source: DynamicTestModule. Path: _TaskService -> Storage.
```

El módulo de pruebas de Inicio importa `HomePageModule` y `RouterModule.forRoot([])`, pero no proporciona `Storage` para `TaskService`. La traza apunta a `src/app/core/services/task.service.ts:9:25`. La aplicación principal registra Ionic Storage en `AppModule`. Este fallo del entorno de pruebas **no demuestra** que la persistencia falle en la aplicación: las verificaciones web siguientes conservaron los cambios al recargar.

### Desglose real de ESLint

| Regla | Errores |
|---|---:|
| `@angular-eslint/prefer-inject` | 21 |
| `@angular-eslint/template/prefer-control-flow` | 30 |
| `@angular-eslint/no-output-native` | 1 |

El último corresponde a `src/app/shared/components/task-card/task-card.component.ts:12:13`. No se desactivaron reglas, no se aplicaron correcciones ni se interpretan los 52 hallazgos como 52 fallos funcionales.

## 4. Preparación Android

| Fuente | Configuración revisada |
|---|---|
| `capacitor.config.ts`, `android/app/build.gradle` | `AlDía`, `com.aldia.productividad`, `webDir: www`; identificador y salida web coherentes |
| `android/variables.gradle` | Mínimo API 24, compilación y destino API 36 |
| `android/build.gradle` | Android Gradle Plugin 8.13.0; Google Services 4.4.4 |
| `android/gradle/wrapper/gradle-wrapper.properties` | Distribución `gradle-8.14.3-all.zip` |
| `android/app/capacitor.build.gradle` | Java 21; módulos Bluetooth LE, App, Haptics, Keyboard, Network y Status Bar |
| `android/app/src/main/AndroidManifest.xml` | Internet; Bluetooth clásico y administración hasta API 30; `BLUETOOTH_SCAN` con `neverForLocation`, `BLUETOOTH_CONNECT`; BLE opcional; ubicación aproximada y precisa limitadas a API 30 |

Plugins de la línea base: `@capacitor-community/bluetooth-le` 8.4.0, `@capacitor/app` 8.0.1, `haptics` 8.0.2, `keyboard` 8.0.6, `network` 8.0.1 y `status-bar` 8.0.4. No se incorporó Geolocation ni Motion. El manifiesto declara `allowBackup="true"`; revisar la política de respaldo antes de tratar datos de ubicación. Los límites de ubicación afectan a la integración futura, no constituyen por sí solos un error de compilación.

**Dictamen:** existen los componentes principales para intentar el build Android con el JDK 21 seleccionado. El wrapper arranca sin descargar su distribución. `--version` no configura ni compila el proyecto, no resuelve todas las dependencias y no valida el manifiesto combinado. Por tanto, el build nativo es viable en principio, **no certificado**. No se ejecutaron `cap sync`, `cap copy`, tareas de ensamblado ni generación de APK/AAB. La ausencia de un dispositivo impide comprobar hardware, no compilar.

## 5. Verificación funcional ejecutada

Se sirvió el `www/` de producción con un servidor HTTP temporal de Node enlazado a `127.0.0.1` en un puerto efímero. Chrome sin interfaz gráfica usó perfiles nuevos, sin sincronización, controlados por el protocolo de DevTools mediante tubería local. Se ejecutaron dos guiones efímeros con `node` por entrada estándar. Se observaron rutas y texto visible después de accionar controles del DOM; no se usaron cuentas, perfiles de navegador existentes ni datos reales. Son comprobaciones dirigidas, no pruebas automatizadas permanentes ni validación táctil.

| Flujo | Pasos y evidencia | Resultado |
|---|---|---|
| Inicio y pestañas | Abrir `/tabs/home` en perfil vacío; navegar a Perfil, Conectar, Inicio y Tareas | Carga inicial con cero tareas y cambios de ruta observados |
| Perfil → Inicio | Guardar `Prueba Cero`. Perfil mostró el nuevo nombre y la inicial `P`. Regresar sin recargar | **DASH-01 reproducido:** Inicio conservó el saludo predeterminado y la inicial `F`. No se verificó el saludo posterior a la recarga |
| Bluetooth web | Abrir `/tabs/bluetooth` | Mostró «Requiere un dispositivo Android» y «La web no tiene acceso al escáner BLE nativo». Limitación esperada, no fallo nativo demostrado |
| Crear y navegar | Usar el botón `+` de próximas tareas (`.add-small`), abrir `/task/new`, guardar `FaseCeroA` sin fecha | Apareció en `/tabs/tasks` como pendiente. **NAV-01 observado al guardar:** desde Inicio vuelve a Tareas. Falta decidir el retorno deseado |
| Inicio con tarea sin fecha | Regresar a Inicio con una pendiente | **DASH-03 reproducido:** el resumen cuenta una pendiente pero «Próximas tareas» invita a añadir una. También apareció el texto «1 pendientes» |
| Editar | Abrir la tarjeta de Tareas, cambiar el título a `FaseCeroB`, guardar | Ruta `/task/:id/edit`; al volver a Tareas se veía el nuevo título |
| Persistencia web | Recargar `/tabs/tasks` después de editar | Se conservó `FaseCeroB` y el contador de una tarea |
| Eliminar desde Tareas | Pulsar eliminar, observar el diálogo y confirmar «Eliminar» | La lista y el contador quedaron en cero; tras recargar siguieron vacíos |

**Incidencia del primer guion:** salió con código 1 al buscar un `ion-fab-button` visible. La segunda ejecución midió el control en 0 × 0 en ese entorno; `src/app/home/home.page.scss` contiene `.mobile-fab { display: none; }`. Se continuó por el botón alternativo existente, sin cambiar la app. El segundo guion terminó con código 0. Esto no prueba que el botón flotante falle en todos los tamaños ni que todos los flujos estén libres de errores.

### Riesgos no reproducidos y bloqueos

- **Solo análisis estático:** escrituras concurrentes de tareas, lectura fallida presentada como lista vacía, registros incompatibles, eliminación directa desde Inicio, tareas vencidas que desplazan a futuras, validación de espacios, recuperación de red y cambio de día. No se inyectaron fallos ni se ejercitaron todas las variantes del formulario.
- **Sin hardware:** no se probaron permisos Android, escaneo, conexión, cambio de dispositivo, desconexión, reintento ni liberación de BLE. No se comprobó persistencia tras reiniciar un teléfono.
- **Calidad:** el fallo de `Storage` bloquea una suite completamente satisfactoria y ESLint sigue fallando. El build web correcto no elimina estos bloqueos.
- **Recuperación:** `HEAD` no contiene los 108 cambios preparados ni los documentos sin rastrear. Una rama o etiqueta que apunte únicamente a ese commit no protege el estado actual.

## 6. Estrategia de recuperación propuesta — no ejecutada

1. Tras autorización, volver a registrar `HEAD`, el estado completo y la huella del índice. Preparar una carpeta privada externa al repositorio con acceso restringido.
2. Guardar por separado el historial alcanzable, el parche binario de los cambios preparados contra `HEAD` y el de los cambios sin preparar contra el índice. Conservar los archivos sin rastrear por separado, incluidos ambos informes. Clasificar `.atl/` como material local. Si es necesario preservar finales de línea exactos, añadir una copia de los archivos de trabajo sin normalización.
3. Inventariar los archivos ignorados imprescindibles, como la configuración del SDK, sin publicar rutas ni secretos. No mezclar material de firma con el respaldo distribuible. Excluir cachés y artefactos regenerables.
4. Generar sumas de verificación y ensayar la restauración en otra carpeta: reconstruir el commit base, aplicar los cambios preparados al índice y al árbol, después los no preparados únicamente al árbol, y reponer los archivos sin rastrear. Comparar estado, huellas y contenido con el original.
5. Dar por recuperable la línea base solo después de validar la restauración. Cualquier commit, rama o publicación requerirá autorización separada.

## 7. Recomendaciones para la Fase 1

1. Autorizar y validar el respaldo antes de editar. Incorporar un proveedor de almacenamiento aislado en la prueba de Inicio y repetir Vitest sin ocultar fallos.
2. Proteger con pruebas los casos reproducidos: perfil desactualizado, lista sin fechas y retorno tras guardar. Acordar el destino de navegación antes de cambiarlo.
3. Reproducir con almacenamiento controlado las escrituras solapadas y los fallos de lectura. Priorizar integridad de datos y confirmación de eliminación.
4. Separar la mejora de reglas ESLint de los cambios funcionales. Conservar el recuento inicial como referencia.
5. Cuando se autorice la verificación nativa, comprobar el build Android y usar un teléfono de prueba con periférico BLE. Mantener la integración de ubicación y sensores fuera de esta fase.

## 8. Archivos y efectos de esta fase

- **Único archivo nuevo del repositorio:** `docs/FASE_0_LINEA_BASE.md`, sin preparar. La auditoría anterior y los 108 cambios preparados se conservaron.
- **Fuera del repositorio:** la copia web, el `www/` generado, las cachés de prueba y los perfiles Chrome se alojaron en `%LOCALAPPDATA%\Temp\opencode\aldia0-35ac49ba`. Se retiró únicamente ese espacio temporal creado para la fase y se verificó que ya no existía. ADB inició su servidor local.
- No se modificaron funcionalidades, estilos, dependencias, reglas ni configuración nativa. No se creó un respaldo, commit, rama, publicación ni APK. **La Fase 1 no se inició.**

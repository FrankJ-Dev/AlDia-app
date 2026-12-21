# AlDía — Informe de auditoría técnica y preparación para la Unidad VI

**Fecha de la auditoría:** 16 de diciembre de 2026  
**Proyecto:** AlDía, aplicación móvil de productividad y organización personal  
**Alcance:** diagnóstico del proyecto existente y propuesta de integración de geolocalización, mapas y sensores.

**Conclusión:** la arquitectura actual permite incorporar la Unidad VI sin reconstruir la aplicación. Antes de ampliar sus funciones conviene proteger las escrituras de tareas y corregir la gestión de recursos de Bluetooth. Para integrar ubicación en Android moderno hay que revisar dos permisos limitados a API 30.

La auditoría se realizó en modo de solo lectura. No se instalaron dependencias ni se modificó la aplicación. Este documento registra los resultados de esa revisión; las soluciones y los archivos propuestos no están implementados.

## Índice

1. [Resumen ejecutivo](#1-resumen-ejecutivo)
2. [Entorno tecnológico](#2-entorno-tecnológico)
3. [Arquitectura](#3-arquitectura)
4. [Diseño visual](#4-diseño-visual)
5. [Estado funcional](#5-estado-funcional)
6. [Preparación para la Unidad VI](#6-preparación-para-la-unidad-vi)
7. [Archivos afectados por la propuesta](#7-archivos-afectados-por-la-propuesta)
8. [Verificación técnica](#8-verificación-técnica)
9. [Plan de pruebas](#9-plan-de-pruebas)
10. [Riesgos de integración](#10-riesgos-de-integración)
11. [Plan de implementación por fases](#11-plan-de-implementación-por-fases)
12. [Recomendación final](#12-recomendación-final)

Las rutas parten de la raíz del repositorio salvo indicación contraria. Los números de línea corresponden al código revisado, incluidos los cambios locales preparados en Git, no únicamente al último commit.

## 1. Resumen ejecutivo

| Área | Resultado | Prioridad |
|---|---|---|
| Entorno y arquitectura | Dependencias principales compatibles; módulos y servicios reutilizables | Conservar |
| Dashboard | Eliminación inmediata, estados vacíos ambiguos y posible información desactualizada | Alta |
| Tareas y persistencia | Escrituras superpuestas pueden perder cambios; errores de lectura pueden parecer una lista vacía | Alta |
| Perfil | Validación incompleta y cambios sin notificación reactiva | Media |
| Bluetooth BLE | Sin desconexión visible ni reintento tras ciertos errores; limpieza incompleta | Alta |
| Navegación | Rutas principales coherentes; el formulario siempre vuelve a Tareas | Media |
| Geolocalización y sensores | No implementados; permisos y versiones requieren atención | Alta antes de integrar |
| Compilador Angular | Aplicación y especificaciones aceptadas sin emitir archivos | Verificado |
| ESLint | 52 errores de reglas, no 52 fallos funcionales | Pendiente |
| Pruebas | Dos comprobaciones básicas de creación de componentes | Ampliar cobertura |

**Límite de la evidencia:** no se ejecutaron el build completo de producción, la compilación Android, el conjunto de pruebas ni pruebas en teléfonos físicos. Los resultados del compilador no demuestran que los flujos funcionen en ejecución.

## 2. Entorno tecnológico

### 2.1. Versiones instaladas

Se contrastaron [package.json](../package.json), [package-lock.json](../package-lock.json) y los paquetes instalados en `node_modules`. No se detectaron discrepancias entre las versiones directas instaladas y las resueltas en el archivo de bloqueo.

| Tecnología o paquete | Versión |
|---|---:|
| `@ionic/angular`, `@ionic/core` | 9.1.0 |
| Angular: Core, Common, Animations, Compiler, Forms, Platform Browser, Platform Browser Dynamic y Router | 21.2.27 |
| Angular CLI, Build, Compiler CLI y Language Service | 21.2.27 |
| TypeScript | 5.9.3 |
| Capacitor Core, CLI y Android | 8.6.3 |
| Node.js instalado | 24.14.0 |
| RxJS | 7.8.2 |
| Zone.js | 0.16.1 |
| Ionic Storage Angular | 4.0.0 |
| Ionicons | 8.1.0 |
| tslib | 2.8.1 |
| ESLint | 10.10.0 |
| Angular ESLint, builder, plugins y analizador de plantillas | 21.4.0 |
| TypeScript ESLint | 8.61.0 |
| Vitest | 4.1.12 |
| jsdom | 27.1.0 |

### 2.2. Node.js y compatibilidad

El proyecto no declara `engines` en `package.json`. La restricción efectiva depende de las herramientas utilizadas.

| Herramienta | Requisito consultado |
|---|---|
| Angular 21, matriz oficial | Node `^20.19.0`, `^22.12.0` o `^24.0.0`; TypeScript `>=5.9.0 <6.0.0` |
| Capacitor CLI 8.6.3 | Node `>=22.0.0` |
| ESLint 10.10.0 | Node `^20.19.0`, `^22.13.0` o `>=24` |

**Recomendación:** mantener Node 24.14.0. La rama 22 a partir de 22.13 también satisface las restricciones revisadas. Node 20 no cubre el requisito de Capacitor CLI. No se justifica actualizar el framework para esta unidad.

Fuente: [matriz de compatibilidad de Angular](https://angular.dev/reference/versions) y metadatos locales de los paquetes.

### 2.3. Plugins e integraciones instalados

| Paquete | Versión | Responsabilidad |
|---|---:|---|
| `@capacitor/android` | 8.6.3 | Plataforma Android |
| `@capacitor/app` | 8.0.1 | Ciclo de vida de la aplicación |
| `@capacitor/haptics` | 8.0.2 | Retroalimentación háptica |
| `@capacitor/keyboard` | 8.0.6 | Teclado |
| `@capacitor/network` | 8.0.1 | Conectividad |
| `@capacitor/status-bar` | 8.0.4 | Barra de estado |
| `@capacitor-community/bluetooth-le` | 8.4.0 | Bluetooth de baja energía |
| `@ionic/storage-angular` | 4.0.0 | Persistencia local; no acredita por sí mismo el uso de SQLite |

Los plugins Android aparecen en [android/app/capacitor.build.gradle](../android/app/capacitor.build.gradle). La instalación no implica que se utilicen todas sus capacidades. No están instalados Geolocation, Motion, Leaflet ni sus tipos.

### 2.4. Plataformas y configuración

Android y web están configurados. No se encontró directorio `ios/` ni dependencia `@capacitor/ios`.

| Propiedad | Valor | Fuente |
|---|---|---|
| `appId` | `com.aldia.productividad` | `capacitor.config.ts`, `android/app/build.gradle` |
| `appName` | `AlDía` | `capacitor.config.ts` |
| `webDir` | `www` | `capacitor.config.ts` |
| Salida Angular | Base `www`, subdirectorio de navegador vacío | `angular.json:14-21` |
| Android mínimo | API 24 | `android/variables.gradle` |
| Android de compilación y destino | API 36 | `android/variables.gradle` |
| Compatibilidad Java de origen y destino | 21 | `android/app/capacitor.build.gradle` |

La salida web coincide con el directorio de Capacitor. No se observó configuración especial de servidor remoto ni de plugins en [capacitor.config.ts](../capacitor.config.ts). Los valores de Gradle no verifican que el JDK y el SDK estén instalados correctamente.

### 2.5. Modelo de componentes

La aplicación utiliza **NgModules**. `src/main.ts` inicia `AppModule`; las páginas revisadas declaran `standalone: false`, con plantillas y estilos externos. `AppModule` integra `IonicModule`, `IonicStorageModule`, `AppRoutingModule` e `IonicRouteStrategy`.

Mantener este patrón para la Unidad VI evita combinar una migración de arquitectura con una integración nativa.

## 3. Arquitectura

### 3.1. Directorios relevantes

```text
AlDia/
├── android/
│   ├── app/
│   │   ├── src/main/AndroidManifest.xml
│   │   ├── build.gradle
│   │   └── capacitor.build.gradle
│   └── variables.gradle
├── docs/
│   ├── PLANIFICACION.md
│   └── bocetos/wireframes.svg
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── models/task.model.ts
│   │   │   └── services/
│   │   │       ├── bluetooth.service.ts
│   │   │       ├── network.service.ts
│   │   │       ├── preferences.service.ts
│   │   │       └── task.service.ts
│   │   ├── home/
│   │   ├── pages/
│   │   │   ├── bluetooth/
│   │   │   ├── settings/
│   │   │   ├── tabs/
│   │   │   ├── task-form/
│   │   │   └── tasks/
│   │   ├── shared/
│   │   │   ├── components/
│   │   │   │   ├── network-indicator/
│   │   │   │   └── task-card/
│   │   │   └── shared.module.ts
│   │   ├── app.component.*
│   │   ├── app.module.ts
│   │   └── app-routing.module.ts
│   ├── environments/
│   ├── theme/variables.scss
│   ├── global.scss
│   ├── index.html
│   └── main.ts
├── angular.json
├── capacitor.config.ts
├── package.json
├── package-lock.json
└── tsconfig.json
```

### 3.2. Responsabilidades y convenciones

Las páginas coordinan la interfaz, los componentes compartidos presentan información y emiten eventos, y los servicios mantienen el estado e interactúan con almacenamiento y APIs nativas. Algunas plantillas llaman directamente a servicios. Los servicios combinan lógica de negocio, estado y persistencia.

Cada funcionalidad tiene `*.module.ts`, `*-routing.module.ts` y `*.page.ts/html/scss`. Inicio se encuentra en `home/`, fuera de `pages/`. Se usan nombres de archivo en kebab-case, clases en PascalCase, miembros en camelCase, sufijo `$` para observables, inyección por constructor, `readonly`, tipos de retorno explícitos y formularios reactivos. Los identificadores están en inglés y la interfaz en español.

### 3.3. Modelos

[task.model.ts](../src/app/core/models/task.model.ts) define `Task` con `id`, `title`, `description`, `category`, `priority`, `dueAt` anulable, `completed`, `createdAt` y `updatedAt`. `TaskDraft` selecciona los cinco campos editables.

- `TaskPriority`: `low`, `medium`, `high`.
- `TaskCategory`: Universidad, Trabajo, Personal, Proyectos y Otros.
- `UserPreferences`: declarado en `preferences.service.ts`.
- `NearbyDevice`: `id`, `name`, `rssi` y `services`, declarado en `bluetooth.service.ts`.
- `BluetoothState`: `checking`, `ready`, `disabled`, `unsupported` o `error`.

### 3.4. Navegación

`app-routing.module.ts` usa `loadChildren` y `PreloadAllModules`. La ruta raíz, las desconocidas y `/tabs` redirigen a Inicio. El formulario se encuentra fuera de las pestañas.

| Ruta | Página | Ubicación visual |
|---|---|---|
| `/tabs/home` | `HomePage` | Inicio |
| `/tabs/tasks` | `TasksPage` | Tareas |
| `/tabs/bluetooth` | `BluetoothPage` | Conectar |
| `/tabs/settings` | `SettingsPage` | Perfil |
| `/task/new` | `TaskFormPage` | Crear, fuera de las pestañas |
| `/task/:id/edit` | `TaskFormPage` | Editar, fuera de las pestañas |

Referencias: [rutas raíz](../src/app/app-routing.module.ts), [rutas de pestañas](../src/app/pages/tabs/tabs-routing.module.ts) y [rutas del formulario](../src/app/pages/task-form/task-form-routing.module.ts).

### 3.5. Estado y persistencia

Los servicios exponen observables basados en `BehaviorSubject`. Las plantillas consumen el estado mediante `async`. El filtro de tareas es local (`all`, `pending`, `completed`).

| Servicio | Estado y operaciones |
|---|---|
| `TaskService` | `tasks$`; consulta, creación, edición, finalización, eliminación y vaciado |
| `NetworkService` | `status$`; `start()` consulta el estado inicial y registra cambios |
| `BluetoothService` | `state$`, `devices$`, `connectedId$`, `scanning$` |
| `PreferencesService` | `get()` y `save()` síncronos, sin notificación reactiva equivalente |

| Datos | Mecanismo | Clave |
|---|---|---|
| Tareas | Ionic Storage | `aldia.tasks.v1` |
| Perfil | JSON en `localStorage` | `aldia.profile.v1` |

En [task.service.ts](../src/app/core/services/task.service.ts), `ensureReady()` comparte la promesa de inicialización. `initialize()` crea el almacenamiento y lee el arreglo. `commit()` espera la escritura de la colección completa antes de publicar el nuevo estado. La inicialización compartida no serializa las modificaciones posteriores. El controlador efectivo de almacenamiento no se comprobó en ejecución.

En [preferences.service.ts](../src/app/core/services/preferences.service.ts), `get()` combina los valores guardados con el perfil predeterminado (`Franklin`, vibración habilitada). Ante determinados errores de lectura o de JSON devuelve los valores predeterminados.

Para la Unidad VI se propone conservar RxJS y mantener la posición actual en memoria. No se necesita un historial de ubicaciones ni una nueva biblioteca de estado para los requisitos descritos.

## 4. Diseño visual

### 4.1. Paleta

[variables.scss](../src/theme/variables.scss) define la identidad mediante propiedades personalizadas CSS. [global.scss](../src/global.scss) aplica estilos generales y ajustes de Ionic.

| Variable | Valor | Uso |
|---|---|---|
| `--aldia-primary` | `#2F7864` | Acciones y selección |
| `--aldia-primary-dark` | `#235E4E` | Énfasis |
| `--aldia-bg` | `#F5F7F4` | Fondo general |
| `--aldia-surface` | `#FFFFFF` | Tarjetas |
| `--aldia-ink` | `#20332D` | Texto principal |
| `--aldia-muted` | `#82908A` | Texto secundario |
| `--aldia-line` | `#E8EDE9` | Bordes y separadores |

El color de éxito es `#438D70`. Las prioridades baja, media y alta usan `#7BA89A`, `#E4A247` y `#DF7063`. El indicador sin conexión usa `#E69B35` y texto `#A45B08`. Las pestañas inactivas usan `#98A49F`. El degradado de Inicio es `#276F5C → #36856D → #579981`.

### 4.2. Tipografía y dimensiones

La familia declarada es `Inter, "Avenir Next", Avenir, "Segoe UI", sans-serif`. No se observó una fuente Inter incrustada en los estilos revisados; la tipografía efectiva puede variar según el dispositivo.

| Elemento | Valor |
|---|---|
| Título de barra superior | 18 px, peso 700 |
| Encabezado | 22 px, peso 750 |
| Etiqueta e icono de pestaña | 10 px, peso 600; icono de 21 px |
| Radio de tarjeta de tarea | 17 px |
| Alturas mínimas de barra superior e inferior | 58 px y 66 px, respectivamente |
| Ancho mínimo | 320 px |

Hay ajustes para anchos de hasta 370 y 380 px y para pantallas desde 760 px. Conviene comprobar la legibilidad de cinco pestañas en la anchura mínima.

### 4.3. Componentes y navegación visual

`shared/shared.module.ts` exporta `TaskCardComponent`, que recibe `task` y emite `toggle`, `edit` y `remove`, y `NetworkIndicatorComponent`, que indica conectividad. La barra inferior usa un fondo blanco translúcido, desenfoque e iconos de contorno. Inicio ofrece una acción flotante para crear tareas.

**Propuesta:** incorporar Ubicación como quinta pestaña entre Tareas y Conectar. Dentro de ella, separar Mapa y Sensores. Reutilizar la paleta, tarjetas y estados existentes; no confundir falta de Internet con falta de posición.

### 4.4. Tema oscuro

`src/index.html:10` declara `color-scheme="light dark"`, pero no se identificaron una paleta oscura completa, una importación de tema oscuro ni un selector de tema. La interfaz observada es principalmente clara. La posible inconsistencia de controles del sistema requiere comprobación visual.

## 5. Estado funcional

**Cómo interpretar la evidencia:**

- **Confirmado:** el código demuestra el comportamiento o una comprobación lo verificó. No implica una reproducción en un teléfono.
- **Riesgo estático:** existe una ruta que puede producir el fallo, sin reproducción en ejecución.
- **Limitación:** capacidad ausente o restringida deliberadamente.
- **Dispositivo:** se requiere hardware para determinar el resultado real.

La gravedad es **alta** si puede perderse información o bloquearse una función importante, **media** si afecta al comportamiento o la recuperación, y **baja** si la consecuencia es localizada. Las rutas de esta sección son relativas a `src/app/`.

### 5.1. Dashboard

| ID y evaluación | Archivo y función | Causa e impacto | Solución propuesta |
|---|---|---|---|
| DASH-01 · Media · Riesgo estático | `home/home.page.ts:15-17`, `greetingName`; `pages/settings/settings.page.ts:30-37`, `saveProfile()` | El nombre se lee al crear Inicio. Si la página se conserva, el saludo y el avatar pueden mantener el nombre anterior. | Publicar preferencias reactivas y consumirlas en Inicio. Verificar el regreso sin recargar. |
| DASH-02 · Media · Comportamiento confirmado; intención pendiente | `home/home.page.ts:37-40`, `upcoming()` | Ordena todas las tareas incompletas con fecha y toma tres. Tres vencidas desplazan a las futuras. | Definir si deben separarse vencidas, de hoy y próximas antes de cambiar el criterio. |
| DASH-03 · Media · Confirmado | `home/home.page.ts:37-40`, `upcoming()`; `home/home.page.html:49-62` | Si todas carecen de fecha, aparece una invitación a crear tareas aunque existan registros. | Diferenciar lista vacía, ausencia de próximas tareas y tareas sin fecha. |
| DASH-04 · Alta · Confirmado | `home/home.page.html:54`, evento `remove` | Llama directamente a `taskService.remove(task.id)`, sin la confirmación de Tareas. | Reutilizar la confirmación antes de eliminar desde cualquier pantalla. |
| DASH-05 · Baja · Riesgo estático | `home/home.page.ts:15-17`, inicialización de la fecha | Una instancia abierta durante el cambio de día puede conservar la fecha anterior. | Actualizar al regresar, reactivar la aplicación o cambiar el día. |

### 5.2. Gestión de tareas

| ID y evaluación | Archivo y función | Causa e impacto | Solución propuesta |
|---|---|---|---|
| TASK-01 · Alta · Riesgo estático | `core/services/task.service.ts:27-65,86-92`, `create()`, `update()`, `toggleCompleted()`, `remove()`, `clearAll()`, `commit()` | Dos modificaciones pueden calcular arreglos a partir del mismo estado anterior y sobrescribirse al terminar las escrituras. | Serializar lectura, transformación y escritura como una sola operación. Encolar solo la escritura no basta. |
| TASK-02 · Media · Confirmado en el código | `pages/tasks/tasks.page.html:24-27`, `pages/tasks/tasks.page.ts:44-53`, `home/home.page.html:54`, `toggleCompleted()` y `remove()` | No se tratan uniformemente los rechazos de las operaciones desde la interfaz. | Conservar el último estado consistente y mostrar el error. Usar `pages/task-form/task-form.page.ts:87-100` como referencia. |

**Ejemplo de TASK-01:** si A y B están pendientes, completar A puede producir `[A completada, B pendiente]`. Antes de publicar ese resultado, completar B puede producir `[A pendiente, B completada]`. La última escritura podría revertir la primera. Para demostrarlo se deben controlar los tiempos de escritura y revisar tanto la pantalla como el almacenamiento tras reiniciar.

### 5.3. Persistencia

| ID y evaluación | Archivo y función | Causa e impacto | Solución propuesta |
|---|---|---|---|
| DATA-01 · Alta · Riesgo estático | `core/services/task.service.ts:10,68-83`, `ensureReady()`, `initialize()`, `getAll()`; `ngOnInit()` en `home/home.page.ts:21-23`, `pages/tasks/tasks.page.ts:22-24` y `pages/settings/settings.page.ts:25-28` | El estado empieza como `[]`. Una lectura fallida sin tratamiento en la página puede parecer una lista vacía. No demuestra que se hayan borrado registros. | Distinguir carga, éxito, vacío y error. Permitir reintentar sin sustituir datos existentes. |
| DATA-02 · Media · Riesgo estático | `core/services/task.service.ts:78-83`, `initialize()` | Comprobar que el dato sea un arreglo no valida cada `Task`. | Validar los elementos y preservar los datos incompatibles para su recuperación. |

### 5.4. Perfil

| ID y evaluación | Archivo y función | Causa e impacto | Solución propuesta |
|---|---|---|---|
| PROFILE-01 · Media · Confirmado | `pages/settings/settings.page.ts:14-15,30-35`, `saveProfile()`; `settings.page.html:20-23` | Un nombre con espacios puede superar la validación inicial y quedar vacío tras `trim()`. El método retorna sin explicar el rechazo. | Validar el contenido normalizado y mostrar el motivo. |
| PROFILE-02 · Media · Riesgo estático | `core/services/preferences.service.ts:23-25`, `save()` | Una excepción de escritura en `localStorage` no tiene tratamiento equivalente al de lectura. | Capturar el error y confirmar el cambio solo tras persistirlo. |
| PROFILE-03 · Media · Confirmado estructuralmente | `core/services/preferences.service.ts:14-25`, `get()` y `save()` | No se notifica a los consumidores cuando cambia el perfil. Es la causa potencial de DASH-01. | Mantener una fuente reactiva compartida para las preferencias. |

### 5.5. Bluetooth BLE

`core/services/bluetooth.service.ts` implementa inicialización, activación, escaneo, detención, conexión y desconexión. La presencia de los métodos no acredita su operación física.

| ID y evaluación | Archivo y función | Causa e impacto | Solución propuesta |
|---|---|---|---|
| BLE-01 · Media · Confirmado | `pages/bluetooth/bluetooth.page.ts:70-77`, `disconnect()`; `bluetooth.page.html:39-45` | La plantilla muestra «Conectado», pero no permite invocar la desconexión. | Exponer la acción y actualizar el estado ante desconexiones externas. |
| BLE-02 · Media · Riesgo estático y dispositivo | `core/services/bluetooth.service.ts:99-115`, `connect()` | Se mantiene un único identificador. Conectar otro equipo puede reemplazarlo sin desconectar explícitamente el anterior. | Definir conexión única o gestión explícita de varias conexiones. Validar con dos equipos. |
| BLE-03 · Alta · Confirmado | `core/services/bluetooth.service.ts:53-56`, `initialize()`; `pages/bluetooth/bluetooth.page.ts:20-31`, `refreshState()`; `bluetooth.page.html:22-29` | El estado `error` no ofrece una acción para repetir la inicialización después de corregir permisos. | Incorporar reintento y volver a comprobar el adaptador al regresar de ajustes. |
| BLE-04 · Media · Riesgo estático y dispositivo | `core/services/bluetooth.service.ts:45-47,66-98`, `scan()` y `stopScan()`; `pages/bluetooth/bluetooth.page.html:23-26` | No se observa tiempo límite ni limpieza al salir. Desactivar el adaptador puede ocultar el botón de detención sin restablecer `scanning$`. | Coordinar el estado del adaptador con el escaneo, limitar la duración y liberar recursos al salir. |
| BLE-05 · Según alcance · Limitación | `pages/bluetooth/bluetooth.page.html:31-34,56-59`; `README.md:23,62` | Se implementa el rol central, no el intercambio completo de tareas entre dos teléfonos. | Tratar la transferencia como alcance separado si se exige. |
| BLE-06 · Limitación deliberada | `core/services/bluetooth.service.ts`, `initialize()` | El flujo actual considera el navegador no compatible. | Validar la integración en Android físico con un periférico BLE adecuado. |

### 5.6. Navegación

**NAV-01 · Media · Comportamiento confirmado.** `openTask()` y `addTask()` en `home/home.page.ts:43-49` y `pages/tasks/tasks.page.ts:36-41` abren el mismo formulario. En `pages/task-form/task-form.page.ts:91-105`, `save()` y `cancel()` retornan a `/tabs/tasks`, incluso cuando el usuario partió de Inicio. No falta una ruta. Se propone conservar el origen y definir un destino seguro para aperturas directas.

### 5.7. Conectividad

**NET-01 · Media · Riesgo estático.** En `core/services/network.service.ts:14-25`, `start()` recurre a una lectura del estado del navegador si falla la inicialización. Sin un nuevo intento o un listener alternativo, el indicador puede quedar desactualizado. Se propone restablecer la capacidad de reintento y distinguir estado de red, disponibilidad de mapas y disponibilidad de ubicación.

## 6. Preparación para la Unidad VI

### 6.1. Dependencias compatibles propuestas

| Paquete | Versión propuesta | Motivo |
|---|---:|---|
| `@capacitor/geolocation` | 8.2.6 | Declara `@capacitor/core >=8.0.0` y depende de `@capacitor/synapse ^1.0.4` |
| `@capacitor/motion` | 8.0.1 | Declara `@capacitor/core >=8.0.0` |
| `leaflet` | 1.9.4 | Integración directa sin adaptador adicional de Angular |
| `@types/leaflet` | 1.9.23 | Tipos para desarrollo con TypeScript |

En la consulta de la auditoría, las versiones más recientes de Geolocation (9.0.0) y Motion (9.0.2) requerían Capacitor Core 9 o superior. No son apropiadas para Core 8.6.3. La propuesta se basa en los metadatos publicados, **no** en una instalación o compilación conjunta.

Fuentes: [Geolocation 8.2.6](https://www.npmjs.com/package/@capacitor/geolocation/v/8.2.6), [Motion 8.0.1](https://www.npmjs.com/package/@capacitor/motion/v/8.0.1), [Leaflet 1.9.4](https://www.npmjs.com/package/leaflet/v/1.9.4) y [tipos 1.9.23](https://www.npmjs.com/package/@types/leaflet/v/1.9.23).

### 6.2. División de responsabilidades

| Elemento propuesto | Responsabilidad |
|---|---|
| `GeolocationService` | Permisos, lectura puntual, seguimiento y liberación de observadores |
| `GeofenceService` | Transiciones de entrada y salida de una zona |
| `MotionService` | Eventos de movimiento y limpieza de listeners |
| Utilidad Haversine | Distancia en metros, sin dependencias de Angular o del dispositivo |
| `LocationPage` | Coordinar pantalla y ciclo de vida |
| `LocationMapComponent` | Instancia de Leaflet, marcador y círculos |
| `LocationDetailsComponent` | Coordenadas, hora y precisión |
| `GeofenceStatusComponent` | Zona, distancia y estado |
| `MotionPanelComponent` | Lecturas de movimiento y disponibilidad |

Los componentes exclusivos de Ubicación permanecerían en su módulo. Solo se trasladarían a `shared` si existe otro consumidor real.

### 6.3. Geolocalización real

Usar `checkPermissions()` y, cuando corresponda, `requestPermissions()` en nativo. Obtener una lectura puntual mediante `getCurrentPosition()`. Para seguimiento, emplear `watchPosition()` y liberar cada registro con `clearWatch()`.

La posición debe incluir latitud y longitud en grados decimales, precisión horizontal en metros y marca de tiempo en milisegundos. La altitud y la velocidad pueden no estar disponibles. No presentar coordenadas de ejemplo como datos reales.

Se proponen `position$`, `permissionState$`, `tracking$`, `error$` y `loading$`. Una posición previa debe identificarse como tal si falla la actualización.

### 6.4. Permisos Android

El [AndroidManifest.xml](../android/app/src/main/AndroidManifest.xml) actual contiene estas declaraciones en las líneas 39-46:

| Permiso o característica | Estado actual |
|---|---|
| `INTERNET` | Declarado |
| `BLUETOOTH`, `BLUETOOTH_ADMIN` | `maxSdkVersion="30"` |
| `BLUETOOTH_SCAN` | `usesPermissionFlags="neverForLocation"` |
| `BLUETOOTH_CONNECT` | Declarado |
| `ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION` | **`maxSdkVersion="30"`** |
| `android.hardware.bluetooth_le` | Opcional |

**Cambio necesario para la integración:** revisar las dos declaraciones existentes de ubicación para que no queden limitadas a API 30. Comprobar el manifiesto combinado tras la futura sincronización. No duplicar permisos ni retirar por extensión los límites de los permisos Bluetooth antiguos.

Solicitar ubicación aproximada y precisa según corresponda y aceptar que el usuario conceda únicamente la aproximada. El GPS como característica de hardware puede ser opcional si el resto de AlDía funciona sin él. Conservar `neverForLocation` solo si los resultados BLE no se usan para deducir la ubicación.

El alcance propuesto es seguimiento en primer plano. No se propone `ACCESS_BACKGROUND_LOCATION` ni servicios permanentes de ubicación. El plugin estándar no resuelve por sí solo el seguimiento con la aplicación cerrada.

### 6.5. Posible incorporación posterior de iOS

La plataforma no existe en el proyecto actual. Si se incorpora, revisar `ios/App/App/Info.plist`. La documentación de Geolocation 8.2.6 exige `NSLocationWhenInUseUsageDescription` y `NSLocationAlwaysAndWhenInUseUsageDescription`. La segunda descripción responde a una dependencia nativa y no significa que deba habilitarse el rastreo permanente.

Para movimiento, solicitar acceso desde una interacción del usuario cuando la plataforma exponga esa solicitud. No se requiere crear iOS para una entrega limitada a Android.

### 6.6. Errores y recuperación

`checkPermissions()` y `requestPermissions()` pueden lanzar una excepción si los servicios de ubicación están desactivados. La comprobación de permisos también necesita tratamiento de errores.

| Código del plugin | Situación | Respuesta propuesta |
|---|---|---|
| `OS-PLUG-GLOC-0002` | No se obtuvo una posición | Informar y permitir reintentar |
| `OS-PLUG-GLOC-0003` | Permiso denegado | Explicar la limitación y cómo recuperar el acceso |
| `OS-PLUG-GLOC-0007` | Servicios de ubicación desactivados | Solicitar su activación y volver a comprobar |
| `OS-PLUG-GLOC-0009` | Activación rechazada en Android | Respetar el rechazo y ofrecer reintento manual |
| `OS-PLUG-GLOC-0010` | Tiempo agotado | Permitir una nueva lectura y revisar el tiempo límite |
| `OS-PLUG-GLOC-0014` | Error recuperable de Google Play Services | Orientar al usuario hacia la recuperación disponible |
| `OS-PLUG-GLOC-0017` | Red y ubicación desactivadas | Informar qué servicios faltan |
| `OS-PLUG-GLOC-0018` | Permisos ausentes en el manifiesto Android | Corregir configuración; no insistir en solicitar acceso |

Normalizar los errores del navegador por separado. Distinguir permiso pendiente, precisión reducida, ubicación indisponible, fallo de red y seguimiento detenido.

Fuente: [documentación de Geolocation 8.2.6](https://unpkg.com/@capacitor/geolocation@8.2.6/README.md).

### 6.7. Seguimiento continuo y liberación de recursos

1. El usuario solicita iniciar el seguimiento. Verificar permisos y disponibilidad.
2. Evitar registros simultáneos, incluso durante la espera del identificador de `watchPosition()`.
3. Guardar el identificador. Por cada posición válida, actualizar coordenadas, marcador y geofencing.
4. Al detener, salir de la página o suspender el seguimiento de primer plano, ejecutar `clearWatch()` y actualizar el estado.
5. Si el identificador llega después de abandonar la página, liberar también ese registro. Ignorar callbacks de una sesión anterior.
6. Al volver, comprobar disponibilidad antes de reanudar. Mantener limpieza final en la destrucción del componente.

No depender exclusivamente de `ngOnDestroy()`: las pestañas pueden conservar páginas. Coordinar entrada y salida de la vista con el ciclo de vida de la aplicación.

### 6.8. Mapa interactivo con Leaflet y OpenStreetMap

El flujo propuesto es `GeolocationService → position$ → LocationMapComponent`. Crear una instancia del mapa cuando el contenedor tenga dimensiones válidas. Actualizar el marcador existente con `setLatLng()` y ajustar el círculo de precisión. El círculo de geofencing debe distinguirse visualmente de la incertidumbre de la medición.

| Riesgo | Medida |
|---|---|
| Mapa gris al cambiar de pestaña | Asignar altura explícita y llamar a `invalidateSize()` cuando sea visible |
| Icono ausente en el paquete web | Verificar recursos del marcador o usar uno propio |
| Instancias o marcadores duplicados | Reutilizar referencias y ejecutar `remove()` en la limpieza definitiva |
| Pérdida de Internet | Mantener coordenadas disponibles y mostrar el fallo cartográfico por separado |
| Desplazamiento involuntario al seguir al usuario | Ofrecer recentrado sin impedir explorar el mapa |

Para el servidor público estándar de OpenStreetMap, utilizar `https://tile.openstreetmap.org/{z}/{x}/{y}.png`, mostrar atribución visible, respetar la caché e identificar adecuadamente las solicitudes. Verificar `User-Agent` o identificación equivalente de la aplicación y `Referer` en web. No realizar descargas masivas ni precarga offline mediante ese servidor. Si se necesitan mapas sin conexión, evaluar un proveedor que lo permita.

Fuentes: [referencia de Leaflet](https://leafletjs.com/reference.html) y [política de teselas de OpenStreetMap](https://operations.osmfoundation.org/policies/tiles/).

### 6.9. Geofencing mediante Haversine

Una zona debe tener identificador, nombre, centro expresado en latitud y longitud y radio en metros. La distancia y el estado son resultados del cálculo. Por ejemplo, una posición a 65 m del centro de una zona de 100 m está dentro según la regla geométrica básica. Es un ejemplo, no una medición del dispositivo.

Para dos puntos de latitudes `φ₁`, `φ₂` y longitudes `λ₁`, `λ₂`, convertir todos los ángulos a radianes. Definir `Δφ = φ₂ − φ₁`, `Δλ = λ₂ − λ₁` y `R = 6 371 000 m`.

```text
a = sin²(Δφ / 2) + cos(φ₁) · cos(φ₂) · sin²(Δλ / 2)
c = 2 · atan2(√a, √(1 − a))
d = R · c
```

La regla básica es `d ≤ radio` para dentro y `d > radio` para fuera. Si el margen de precisión atraviesa el límite, considerar un estado indeterminado. Aplicar tolerancia o histéresis y comparar con el estado anterior para evitar alertas repetidas por fluctuaciones.

El cálculo puede aislarse en una función pura sin dependencia matemática adicional. Se evalúa mientras la aplicación recibe posiciones; no garantiza alertas con la aplicación cerrada.

### 6.10. Acelerómetro y orientación

Se propone comenzar con el acelerómetro mediante `@capacitor/motion@8.0.1`. Mostrar los ejes X, Y y Z en m/s², la magnitud `√(x² + y² + z²)` y el estado de recepción. Distinguir lecturas con y sin gravedad y no convertir valores ausentes en ceros reales.

El evento `accel` ofrece datos de movimiento; `orientation` describe orientación y no debe presentarse automáticamente como giroscopio. Si se exige velocidad angular, validar `rotationRate` en el dispositivo.

La versión revisada usa APIs web. La disponibilidad depende del hardware, WebView, permisos y datos entregados por cada plataforma. Cuando corresponda, solicitar permiso desde una acción del usuario, conservar la referencia de cada listener y eliminarla al salir. Evitar registros duplicados y limitar la frecuencia de repintado.

Fuente: [documentación de Motion 8.0.1](https://unpkg.com/@capacitor/motion@8.0.1/README.md).

## 7. Archivos afectados por la propuesta

### 7.1. Archivos existentes que se revisarían

| Ruta | Cambio previsto |
|---|---|
| `package.json`, `package-lock.json` | Incorporar y resolver las dependencias compatibles |
| `android/app/src/main/AndroidManifest.xml` | Corregir límites de permisos de ubicación |
| `src/app/pages/tabs/tabs-routing.module.ts` | Registrar la ruta de Ubicación |
| `src/app/pages/tabs/tabs.page.html` y `tabs.page.scss` | Añadir pestaña y comprobar el espacio disponible |
| `src/global.scss`, `src/theme/variables.scss` | Integrar estilos de Leaflet y reutilizar la paleta |
| `src/app/core/services/task.service.ts` | Serializar modificaciones y diferenciar fallos de lectura |
| `src/app/core/services/preferences.service.ts` | Publicar preferencias y gestionar errores |
| `src/app/core/services/bluetooth.service.ts` | Coordinación y liberación de recursos |
| `src/app/core/services/network.service.ts` | Recuperar el monitoreo de la red |
| `src/app/home/home.page.ts` y `home.page.html` | Actualización de estado, eliminación y listas vacías |
| `src/app/pages/tasks/tasks.page.ts` y `tasks.page.html` | Confirmación compartida y retroalimentación de errores |
| `src/app/pages/settings/settings.page.ts` y `settings.page.html` | Validación y persistencia del perfil |
| `src/app/pages/bluetooth/bluetooth.page.*` | Reintento, desconexión y limpieza al salir |
| `src/app/pages/task-form/task-form.page.ts` | Retorno al origen |
| `README.md` | Documentar instalación, permisos y pruebas tras la implementación |

No se prevé cambiar `capacitor.config.ts` para la configuración inicial estándar. Los archivos nativos generados deberán actualizarse mediante la futura sincronización de Capacitor, no mediante modificaciones manuales indiscriminadas.

### 7.2. Nuevos archivos propuestos

```text
src/app/
├── core/
│   ├── models/
│   │   ├── location.model.ts
│   │   ├── geofence.model.ts
│   │   └── motion.model.ts
│   ├── services/
│   │   ├── geolocation.service.ts
│   │   ├── geofence.service.ts
│   │   └── motion.service.ts
│   └── utils/haversine.util.ts
└── pages/location/
    ├── location.module.ts
    ├── location-routing.module.ts
    ├── location.page.ts
    ├── location.page.html
    ├── location.page.scss
    ├── location.page.spec.ts
    └── components/
        ├── location-map/
        ├── location-details/
        ├── geofence-status/
        └── motion-panel/
```

Agregar pruebas junto a los servicios, componentes y utilidad matemática. Este árbol representa la propuesta, no archivos creados durante la auditoría.

## 8. Verificación técnica

### 8.1. Compilación y análisis estático

| Comprobación realizada | Resultado |
|---|---|
| `ngc -p tsconfig.app.json --noEmit --incremental false` | Código de salida 0 |
| `ngc -p tsconfig.spec.json --noEmit --incremental false` | Código de salida 0 |
| `eslint src --ext .ts,.html --no-cache` | Código de salida 1; 52 errores y 0 advertencias |

Se usaron los ejecutables locales. El compilador aceptó aplicación y especificaciones sin emitir archivos. No se comprobaron empaquetado de producción, recursos web, sincronización nativa, Gradle ni APK.

### 8.2. Desglose de ESLint

| Regla | Errores | Interpretación |
|---|---:|---|
| `@angular-eslint/prefer-inject` | 21 | La configuración prefiere `inject()` al constructor |
| `@angular-eslint/template/prefer-control-flow` | 30 | Prefiere el control de flujo moderno frente a `*ngIf` y `*ngFor` |
| `@angular-eslint/no-output-native` | 1 | Un evento coincide con un evento del DOM en `src/app/shared/components/task-card/task-card.component.ts:12` |
| **Total** | **52** | Incumplimientos de reglas, no fallos de ejecución demostrados |

Evitar una corrección automática masiva antes de proteger los flujos principales con pruebas.

### 8.3. Pruebas existentes

Se identificaron [app.component.spec.ts](../src/app/app.component.spec.ts) y [home.page.spec.ts](../src/app/home/home.page.spec.ts). Ambos comprueban la creación del componente. No se identificaron casos funcionales para CRUD, persistencia, perfil, BLE, navegación o recuperación de errores.

El proyecto dispone de Vitest, jsdom y el constructor `@angular/build:unit-test`. Las especificaciones compilaron, pero **no se ejecutó el runner**. No hay evidencia de que ambas pruebas pasen en ejecución.

### 8.4. Navegador y dispositivo físico

| Función | Navegador | Android físico |
|---|---|---|
| Dashboard, tareas, perfil y navegación | Se pueden comprobar flujos visuales | Confirmar comportamiento nativo |
| Persistencia | Permite verificar el almacenamiento web | Comprobar persistencia tras reinicio |
| BLE actual | Restringido por la implementación | Requiere periférico real |
| Leaflet | Comprobable tras integrarlo | Validar dimensiones y recursos en WebView |
| Posicionamiento y seguimiento | Posibles con permisos y contexto adecuado; no garantizan GPS real | Validar proveedores, permisos y precisión |
| Haversine | Comprobable con coordenadas conocidas | Confirmar integración con mediciones |
| Movimiento | Depende del hardware y del navegador | Validar ejes, permisos y disponibilidad |
| Permisos Android | No reproducibles como permisos nativos | Requieren validación Android |

`http://localhost:8100` es la referencia de desarrollo web del README. Abrir una URL HTTP de la red local en otro dispositivo no equivale necesariamente a `localhost`; las restricciones de contexto seguro pueden afectar a la ubicación y los sensores. Un navegador móvil no sustituye a una compilación de Capacitor.

## 9. Plan de pruebas

Los escenarios siguientes están **pendientes de ejecución**. No representan resultados obtenidos.

| ID | Escenario | Resultado esperado |
|---|---|---|
| GEO-01 | Conceder permiso | Posición disponible con marca de tiempo y precisión |
| GEO-02 | Denegar permiso | Mensaje específico y recuperación disponible |
| GEO-03 | Desactivar ubicación | Estado específico sin confundirlo con permiso denegado |
| GEO-04 | Posición no disponible o tiempo agotado | Error controlado y reintento |
| GEO-05 | Conceder solo ubicación aproximada | Precisión limitada informada |
| GEO-06 | Activar seguimiento dos veces | Un único observador |
| GEO-07 | Detener seguimiento | Observador liberado; sin actualizaciones tardías |
| GEO-08 | Salir antes o después del registro | Sin observadores abandonados |
| MAP-01 | Abrir mapa | Renderizado y atribución visibles |
| MAP-02 | Cambiar posición | Actualización del mismo marcador |
| MAP-03 | Desactivar Internet | Coordenadas independientes de la descarga del mapa |
| MAP-04 | Volver a la pestaña | Dimensiones correctas y sin instancias duplicadas |
| FENCE-01 | Coordenadas idénticas | Distancia cero |
| FENCE-02 | Posición dentro del radio | Estado dentro |
| FENCE-03 | Posición fuera del radio | Estado fuera |
| FENCE-04 | Precisión insuficiente en el límite | Estado indeterminado sin alertas repetidas |
| MOT-01 | Activar acelerómetro | Lecturas reales disponibles |
| MOT-02 | Sensor ausente | Mensaje controlado |
| MOT-03 | Salir de la pantalla | Listeners eliminados |
| REG-01 | Crear, editar y completar dos tareas rápidamente | Persisten todas las modificaciones |
| REG-02 | Usar Bluetooth tras integrar ubicación | Sin regresiones de permisos ni escaneos abandonados |
| REG-03 | Reiniciar la aplicación | Se conservan tareas y perfil |
| REG-04 | Cambiar el nombre y volver a Inicio | Saludo y avatar actualizados sin recarga |
| REG-05 | Simular fallo de lectura | Error recuperable sin sobrescribir registros |
| REG-06 | Cancelar eliminación desde Inicio y Tareas | La tarea permanece en pantalla y en almacenamiento |

## 10. Riesgos de integración

| Prioridad | Riesgo | Mitigación |
|---|---|---|
| Alta | Plugins de Capacitor 9 sobre Core 8 | Seleccionar versiones compatibles y validar la resolución |
| Alta | Permisos de ubicación limitados a API 30 | Corregir declaraciones y comprobar el manifiesto combinado |
| Alta | Observadores persistentes o duplicados | Controlar registro, suspensión y liberación |
| Alta | Pérdida de cambios al escribir tareas | Serializar la operación completa y probar concurrencia |
| Alta | Solicitudes de permisos sin recuperación | Diferenciar estados, respetar rechazos y ofrecer reintento |
| Media | Inicialización prematura del mapa | Medir el contenedor visible y recalcular dimensiones |
| Media | Oscilación en los límites de zonas | Considerar precisión, tolerancia y transiciones |
| Media | Sensores ausentes o sin datos | Verificar disponibilidad y admitir lecturas nulas |
| Media | Pérdida de conexión cartográfica | Separar red, ubicación y estado del mapa |
| Baja | Cinco pestañas y tema oscuro incompleto | Revisar anchos reducidos y controles del sistema |

**Privacidad:** no almacenar, compartir ni registrar un historial de posiciones sin una finalidad explícita. Mantener las mediciones en memoria cuando sea suficiente y explicar por qué se solicita acceso. Evaluar también la información que se transmite al proveedor de mapas al solicitar teselas.

## 11. Plan de implementación por fases

Cada fase es una propuesta pendiente de aprobación. La columna de aceptación describe la evidencia necesaria para considerar terminada la fase.

| Fase | Trabajo previsto | Criterio de aceptación |
|---|---|---|
| 0. Línea base | Preservar cambios existentes, comprobar entorno Android, ejecutar build y pruebas, reproducir fallos | Referencia recuperable y resultados iniciales documentados |
| 1. Estabilización | Proteger escrituras, gestionar errores, unificar confirmaciones, corregir perfil, Inicio y retorno | Cambios conservados tras navegar y reiniciar; pruebas de regresión |
| 2. Bluetooth | Desconexión, reintento, escaneo limitado, limpieza y permisos | Estados coherentes verificados con periférico BLE real |
| 3. Integración inicial | Dependencias compatibles, permisos, manifiesto combinado, módulo y pestaña | Compilación web y Android sin regresiones conocidas |
| 4. Geolocalización | Lectura puntual, permisos, errores, seguimiento y limpieza | Posiciones reales y un único observador liberado correctamente |
| 5. Mapa | Leaflet, OpenStreetMap, marcador, precisión, recentrado y conectividad | Mapa actualizado y estable al cambiar de pestaña |
| 6. Geofencing | Haversine, zona, radio, distancia, transiciones y precisión | Casos dentro, fuera e indeterminado verificados con datos conocidos |
| 7. Sensores | Motion, ejes, magnitud, disponibilidad y liberación | Lecturas físicas verificadas sin acumulación de listeners |
| 8. Calidad y entrega | Resolver ESLint, ampliar pruebas, revisar Android y documentar evidencias | Resultados reproducibles y APK solo cuando se autorice su generación |

En la auditoría se observaron 108 archivos preparados en Git (93 incorporaciones y 15 modificaciones), además de un directorio no rastreado. La fase 0 debe preservar ese trabajo. La transferencia de tareas entre teléfonos no forma parte de las correcciones de BLE propuestas.

## 12. Recomendación final

Conservar Ionic 9, Angular 21, Capacitor 8, TypeScript 5.9, NgModules, RxJS, Ionic Storage y la identidad visual. Empezar por las escrituras de tareas y el ciclo de vida de Bluetooth; aplicar esas garantías al seguimiento de ubicación y los sensores.

Antes de implementar, confirmar el alcance de primer plano y el criterio de presentación de tareas vencidas. La integración de ubicación y sensores, la instalación de dependencias y las modificaciones de la aplicación siguen pendientes de aprobación.

# AlDía — Documento de planificación

**Aplicación móvil de productividad y organización personal · Primer avance funcional**

| Campo | Detalle |
|---|---|
| Asignatura | Desarrollo de Aplicaciones Móviles |
| Proyecto | AlDía |
| Tipo de entrega | Primer avance funcional |
| Versión del documento | 1.0 |
| Fecha | 9 de diciembre de 2026 |
| Estudiante | [Nombre del estudiante] |
| Plataforma | Ionic + Angular + TypeScript + Capacitor |
| Tecnología de conectividad | Bluetooth Low Energy (BLE) |
| Estado | Base web compilada y proyecto Android sincronizado. Prueba física y transferencia entre teléfonos pendientes. |

> **Nota de transparencia:** este documento distingue entre lo **implementado**, lo **implementado pero pendiente de validación en hardware** y lo **planificado**. No se presenta ninguna conexión simulada como si fuera Bluetooth real.

---

## 1. Descripción general de la aplicación

**AlDía** es una aplicación móvil pensada para centralizar las actividades personales, académicas y laborales de una persona. Reúne en un solo lugar las tareas pendientes, sus prioridades, fechas de entrega y el progreso diario, con una experiencia sencilla, moderna y sin dependencia de una conexión a Internet.

La aplicación está construida con **Ionic Framework**, **Angular** y **TypeScript**, y se empaqueta como aplicación nativa mediante **Capacitor**. Las tareas se guardan localmente con **Ionic Storage**, de modo que el usuario puede crear, editar, completar y eliminar actividades aunque no tenga red.

El primer avance se concentra en una base sólida: dashboard, gestión completa de tareas, persistencia local, estado de conexión y una primera integración real de Bluetooth Low Energy. La visión completa del producto —calendario, objetivos semanales y estadísticas— queda planificada para etapas posteriores.

---

## 2. Objetivo principal y beneficios para el usuario

### 2.1 Objetivo principal

Desarrollar una herramienta móvil que facilite la planificación y el seguimiento de las responsabilidades diarias, permitiendo al usuario **decidir qué hacer primero**, **no olvidar fechas importantes** y **visualizar su avance** sin depender de un servicio en la nube.

### 2.2 Beneficios para el usuario

| Beneficio | Cómo se materializa en AlDía |
|---|---|
| Claridad inmediata | El dashboard muestra pendientes, completadas y porcentaje de progreso en una sola vista. |
| Priorización | Cada tarea tiene prioridad baja, media o alta y una categoría (Universidad, Trabajo, Personal, Proyectos, Otros). |
| Menos olvidos | Las tareas pueden tener fecha y hora de entrega; las próximas se ordenan cronológicamente. |
| Autonomía sin Internet | Las funciones principales trabajan con almacenamiento local y la app indica el estado de conexión. |
| Organización flexible | Filtros por todas, pendientes y completadas; edición y eliminación con confirmación. |
| Continuidad | Las tareas se recuperan al volver a abrir la aplicación. |
| Conexión local | La sección Bluetooth permite comprobar el adaptador, solicitar permisos, descubrir periféricos reales y conectarse. |
| Privacidad por diseño | En este avance no hay backend, autenticación ni sincronización en la nube; los datos permanecen en el dispositivo. |

---

## 3. Alcance del primer avance

### 3.1 Incluido

- Estructura Ionic + Angular + Capacitor y navegación inferior.
- Dashboard con saludo, resumen, progreso y próximas tareas.
- CRUD de tareas: crear, editar, eliminar y marcar como completada.
- Prioridades, categorías, descripción y fecha/hora.
- Persistencia local con Ionic Storage.
- Indicador de conexión a Internet con `@capacitor/network`.
- Pantalla de perfil/ajustes con nombre y borrado de datos locales.
- Primera integración BLE: estado, permisos, activación, escaneo, conexión y desconexión.
- Documentación de arquitectura, limitaciones y plan de transferencia.

### 3.2 Fuera de este avance

- Calendario mensual y vista por día.
- Objetivos semanales y metas con porcentaje.
- Estadísticas y gráficos de productividad.
- Sincronización en la nube y autenticación.
- Transferencia de tareas entre dos teléfonos (requiere GATT server nativo; ver §7).
- Notificaciones locales y recordatorios automáticos.

Estas funciones forman parte de la visión completa, pero no se implementan para no sacrificar la estabilidad de la base.

---

## 4. Funciones principales

| Módulo | Función | Estado en el avance |
|---|---|---|
| Inicio | Saludo personalizado con nombre del perfil | Implementado |
| Inicio | Contador de pendientes y completadas | Implementado |
| Inicio | Indicador circular de progreso diario | Implementado |
| Inicio | Próximas tareas ordenadas por fecha | Implementado |
| Tareas | Crear tarea con título, descripción, categoría, prioridad y fecha | Implementado |
| Tareas | Editar tarea existente | Implementado |
| Tareas | Eliminar con confirmación | Implementado |
| Tareas | Marcar/desmarcar como completada | Implementado |
| Tareas | Filtrar por todas, pendientes y completadas | Implementado |
| Persistencia | Guardar y recuperar tareas con Ionic Storage | Implementado |
| Sin conexión | Operar sin Internet y mostrar estado de red | Implementado |
| Perfil | Editar nombre y borrar tareas locales | Implementado |
| Bluetooth | Comprobar estado del adaptador | Implementado en código; pendiente prueba física |
| Bluetooth | Solicitar permisos Android y activar Bluetooth | Implementado en código; pendiente prueba física |
| Bluetooth | Escanear dispositivos BLE reales | Implementado en código; pendiente prueba física |
| Bluetooth | Conectar y desconectar un periférico | Implementado en código; pendiente prueba física |
| Bluetooth | Intercambiar tareas entre dos teléfonos | Planificado: requiere GATT server nativo |
| Calendario | Vista mensual y tareas por día | Planificado |
| Objetivos | Metas semanales y avance | Planificado |
| Estadísticas | Gráficos y resumen semanal | Planificado |

---

## 5. Boceto de la interfaz de usuario

### 5.1 Principios de diseño

- **Minimalismo funcional:** una acción principal por pantalla y jerarquía tipográfica clara.
- **Navegación inferior** de cuatro secciones: Inicio, Tareas, Conectar y Perfil.
- **Tarjetas** con bordes suaves, sombras discretas y espacios amplios.
- **Verde sereno** como color de acción y estado activo; tonos neutros para el contenido.
- **Formulario de tarea** fuera de las pestañas, con navegación de regreso y botón de guardado.
- **Estados vacíos** con explicación y acción siguiente, no pantallas en blanco.
- **Accesibilidad:** etiquetas `aria-label`, contraste suficiente, textos legibles y controles táctiles amplios.

### 5.2 Mapa de navegación

```mermaid
flowchart TD
    A[Inicio / Dashboard] --> B[Tareas]
    A --> C[Nueva tarea]
    B --> C
    B --> D[Editar tarea]
    A --> E[Bluetooth / Conectar]
    A --> F[Perfil y ajustes]
    C --> B
    D --> B
```

### 5.3 Bocetos de las cinco pantallas

![Bocetos de interfaz de AlDía](bocetos/wireframes.svg)

*Los bocetos son de baja fidelidad y reflejan la estructura implementada; no contienen datos reales de usuario.*

| Pantalla | Contenido principal | Acciones reales |
|---|---|---|
| **01 · Inicio** | Saludo, fecha, tarjeta de progreso, resumen y próximas tareas | Abrir tarea, crear tarea, cambiar estado |
| **02 · Tareas** | Listado, contador y filtros por estado | Crear, editar, completar, eliminar |
| **03 · Nueva tarea** | Título, descripción, categoría, prioridad y fecha/hora | Guardar o cancelar; validación de campos |
| **04 · Bluetooth** | Estado del adaptador, búsqueda y dispositivos cercanos | Activar Bluetooth, escanear, detener, conectar, desconectar |
| **05 · Perfil** | Nombre, almacenamiento local, borrado y acerca de | Guardar nombre, borrar tareas con confirmación |

### 5.4 Sistema visual implementado

| Token | Valor | Uso |
|---|---|---|
| `--aldia-primary` | `#2f7864` | Acciones, estados activos, progreso |
| `--aldia-bg` | `#f5f7f4` | Fondo general |
| `--aldia-surface` | `#ffffff` | Tarjetas y formularios |
| `--aldia-ink` | `#20332d` | Texto principal |
| `--aldia-muted` | `#82908a` | Texto secundario |
| `--aldia-line` | `#e8ede9` | Bordes y separadores |
| Tipografía | Inter / Avenir / Segoe UI | Interfaz completa |
| Radios | 11–23 px | Tarjetas, botones y campos |

---

## 6. Plataforma, lenguaje y herramientas

### 6.1 Tecnologías utilizadas

| Tecnología | Versión | Función |
|---|---|---|
| Ionic Angular | 9.1.0 | Componentes de interfaz y navegación móvil |
| Angular | 21.2.27 | Framework de aplicación, formularios y router |
| TypeScript | 5.9.3 | Tipado estático y modelos de dominio |
| Capacitor Core / Android | 8.6.3 | Puente entre la web y Android |
| Ionic Storage | 4.0.0 | Persistencia local de tareas |
| `@capacitor/network` | 8.0.1 | Estado de conexión a Internet |
| `@capacitor-community/bluetooth-le` | 8.4.0 | BLE central: estado, escaneo y conexión |
| Android SDK | compile/target 36, min 24 | Plataforma nativa |
| Gradle / AGP | 8.14.3 / 8.13.0 | Compilación Android |

### 6.2 ¿Por qué Ionic + Angular + Capacitor?

- Permite desarrollar una sola base con tecnologías web estándar y empaquetarla como app Android.
- Angular aporta estructura modular, inyección de dependencias, formularios reactivos y tipado.
- Capacitor da acceso a APIs nativas sin obligar a reescribir la interfaz.
- Ionic ofrece componentes móviles probados y una navegación adecuada para pantallas pequeñas.
- El resultado es mantenible y ampliable para las siguientes etapas académicas.

### 6.3 Requisitos del entorno

- Node.js `^20.19`, `^22.12` o `>=24.0` (el equipo de desarrollo usa 24.14).
- npm 10 o superior.
- JDK 21 y Android Studio con SDK 36 para compilar el APK.
- Dispositivo Android físico con BLE para validar la conectividad; el emulador no representa el hardware Bluetooth real.

### 6.4 Estado de verificación del entorno

| Comprobación | Resultado |
|---|---|
| `npm run build` | Correcto; genera `www/` |
| `npx cap add android` | Correcto; crea `android/` |
| `npx cap sync android` | Correcto; registra 6 plugins |
| Java / JDK | No disponible en el equipo actual |
| ADB | No disponible en el equipo actual |
| APK instalado en dispositivo | Pendiente |
| Escaneo BLE físico | Pendiente |

---

## 7. Tecnología de conectividad: Bluetooth Low Energy

### 7.1 Selección e investigación

Se seleccionó **Bluetooth Low Energy (BLE)** por su bajo consumo, alcance corto y soporte amplio en Android. La implementación usa el plugin comunitario `@capacitor-community/bluetooth-le` 8.4.0, compatible con Capacitor 8 y Android.

El plugin ofrece las operaciones propias del rol **central**:

- Inicialización y comprobación del adaptador.
- Solicitud de activación de Bluetooth en Android.
- Escaneo de anuncios BLE.
- Conexión y desconexión.
- Descubrimiento de servicios y características GATT.
- Lectura, escritura y notificaciones.

La app ya utiliza `BleClient.initialize`, `isEnabled`, `requestEnable`, `requestLEScan`, `stopLEScan`, `connect`, `disconnect` y `startEnabledNotifications`. No se simulan dispositivos ni conexiones.

### 7.2 Limitación técnica identificada

El plugin **solo implementa el rol central**. No permite que el teléfono anuncie un servicio GATT propio ni actúe como periférico. Por tanto:

- El escaneo y la conexión con periféricos reales son posibles.
- La **transferencia de tareas entre dos teléfonos** no es posible todavía: uno de los dos debería anunciar el servicio de AlDía y aceptar escrituras GATT.
- La pantalla Bluetooth lo explica al usuario y no muestra un botón de “enviar tareas” que no tendría comportamiento real.

Esta limitación está identificada antes de intentar implementar comunicación bidireccional, tal como exige la consigna.

### 7.3 Arquitectura propuesta para el intercambio

La solución recomendada es un **plugin nativo Android** que añada el rol periférico con `BluetoothLeAdvertiser` y `BluetoothGattServer`, expuesto a Angular mediante Capacitor. El plugin existente seguiría usando el rol central.

```mermaid
sequenceDiagram
    participant A as Teléfono A (periférico AlDía)
    participant B as Teléfono B (central)
    A->>A: Anuncia servicio GATT y nombre AlDia
    B->>B: Escanea y encuentra el servicio
    B->>A: Conecta
    B->>A: Descubre servicios y se suscribe a notificaciones
    B->>A: Envía lote de tareas por fragmentos
    A->>A: Reensambla, valida JSON y aplica cambios
    A-->>B: Notifica ACK con messageId
    B->>B: Marca la transferencia como completada
```

#### Perfil GATT propuesto

| Elemento | UUID | Propiedades |
|---|---|---|
| Servicio AlDía | `7d9a0001-2f6b-4e8a-9d1c-3b5e7f9a1c01` | Servicio primario |
| Característica TX (tareas) | `7d9a0002-2f6b-4e8a-9d1c-3b5e7f9a1c01` | Write / Write Without Response |
| Característica RX (ACK) | `7d9a0003-2f6b-4e8a-9d1c-3b5e7f9a1c01` | Notify |
| Característica de información | `7d9a0004-2f6b-4e8a-9d1c-3b5e7f9a1c01` | Read |

- **Nombre anunciado:** `AlDia`, para no superar los 31 bytes del anuncio legacy.
- **Filtro de escaneo:** UUID del servicio, de modo que el teléfono B solo muestre dispositivos AlDía.
- **Publicidad extendida:** opcional en Android 8+; no se usa como requisito.

#### Formato de mensaje

Se envía un sobre JSON versionado con un lote máximo de 20 tareas y un límite de 64 KiB:

```json
{
  "v": 1,
  "type": "tasks.batch",
  "messageId": "9f2c7c1e-3a4b-4c5d-8e6f-7a8b9c0d1e2f",
  "sentAt": "2026-12-09T15:30:00.000Z",
  "sender": { "name": "Alex", "deviceId": "00:11:22:33:44:55" },
  "tasks": []
}
```

Cada tarea conserva la estructura local (`id`, `title`, `description`, `category`, `priority`, `dueAt`, `completed`, `createdAt`, `updatedAt`).

#### Fragmentación y eficiencia

- Cabecera de **4 bytes big-endian** con la longitud total del JSON.
- Fragmentos de `MTU - 3` bytes; se parte de un tamaño conservador de **20 bytes**.
- El plugin expone `getMtu`; no se inventa un método de negociación que no exista.
- El receptor reensambla hasta completar la longitud, valida el límite y parsea el JSON.
- **ACK** mediante notificación con `messageId` y estado (`ok`, `invalid`, `too-large`).
- **Timeout** de 10 s y hasta 2 reintentos por lote.
- **Deduplicación** por `messageId` para no aplicar dos veces el mismo lote.

#### Resolución de conflictos

- Inserción o actualización por `id`.
- Si la tarea ya existe, gana la versión con `updatedAt` más reciente.
- En la primera versión no se propagan eliminaciones para evitar pérdidas accidentales; se valorará un *tombstone* en una versión posterior.
- El usuario confirma la recepción antes de aplicar los cambios.

#### Seguridad y privacidad

- El intercambio es local y de corto alcance; no interviene ningún servidor.
- En este avance **no se implementa cifrado ni emparejamiento obligatorio**. Se documenta como limitación y se propone `createBond`/pairing más una clave a nivel de aplicación para una versión posterior.
- No se transferirán datos sensibles en la demostración académica.

### 7.4 Opciones de implementación

| Opción | Descripción | Valoración |
|---|---|---|
| **A. Plugin nativo Android (recomendada)** | `BluetoothGattServer` + `BluetoothLeAdvertiser` expuestos a Angular | Cumple el caso teléfono-a-teléfono; requiere código Kotlin y permisos `BLUETOOTH_ADVERTISE` |
| B. Periférico externo | Un ESP32 anuncia el servicio y sirve de puente entre dos teléfonos | Viable para demo; no convierte al teléfono en periférico |
| C. Nearby Connections / Wi-Fi Direct | API dispositivo-a-dispositivo de Google | Alternativa tecnológica, pero cambia la tecnología seleccionada y el alcance de investigación |

La opción A es la que se planifica para completar el requisito. La opción B queda como respaldo de demostración si el hardware o el tiempo no permiten el plugin nativo.

### 7.5 Permisos Android

| Versión | Permisos | Observaciones |
|---|---|---|
| Android 7–11 (API 24–30) | `BLUETOOTH`, `BLUETOOTH_ADMIN`, `ACCESS_FINE_LOCATION` | La ubicación se exige para escanear en versiones antiguas; el usuario debe tenerla activa |
| Android 12+ (API 31+) | `BLUETOOTH_SCAN` con `neverForLocation`, `BLUETOOTH_CONNECT` | No se deriva ubicación de los anuncios; el plugin solicita los permisos en `initialize` |
| Android 12+ para periférico | `BLUETOOTH_ADVERTISE` | Se añadirá con el plugin nativo; no es necesario para el rol central actual |

El manifiesto actual declara `BLUETOOTH_SCAN`, `BLUETOOTH_CONNECT`, permisos heredados para API ≤30, ubicación con `maxSdkVersion="30"` y `uses-feature bluetooth_le` como no obligatorio. Si el usuario deniega los permisos, la app muestra un mensaje y no intenta escanear.

### 7.6 Medidas de estabilidad previstas

- Detener el escaneo al salir de la pantalla y al conectar.
- Cancelar la conexión si el periférico deja de anunciarse.
- Escuchar cambios de estado del adaptador y reflejarlos en la UI.
- Limitar el tiempo de escaneo y mostrar progreso.
- Validar permisos antes de cada operación.
- Manejar errores con mensajes claros, sin bloquear la app.
- Probar en al menos dos versiones de Android y con un periférico real.
- No afirmar “conectado” hasta que el plugin resuelva la promesa de conexión.

### 7.7 Lo que este avance no afirma

- No afirma que dos teléfonos ya intercambien tareas.
- No muestra dispositivos inventados en el navegador.
- No presenta la conexión con un periférico como si fuera una conexión entre dos AlDía.
- No considera aprobada la conectividad hasta que exista una prueba física documentada.

---

## 8. Arquitectura del software

### 8.1 Organización de carpetas

```text
src/app/
├── core/
│   ├── models/
│   │   └── task.model.ts
│   └── services/
│       ├── task.service.ts
│       ├── network.service.ts
│       ├── preferences.service.ts
│       └── bluetooth.service.ts
├── shared/
│   ├── components/
│   │   ├── network-indicator/
│   │   └── task-card/
│   └── shared.module.ts
├── home/                     # Dashboard
├── pages/
│   ├── tabs/                 # Navegación inferior
│   ├── tasks/                # Listado y filtros
│   ├── task-form/            # Crear / editar
│   ├── bluetooth/            # Conectividad
│   └── settings/             # Perfil y ajustes
├── app-routing.module.ts
└── app.module.ts
```

### 8.2 Separación de responsabilidades

| Capa | Responsabilidad |
|---|---|
| Pages | Presentación, eventos de usuario y navegación |
| Components | Piezas reutilizables sin lógica de negocio (tarjeta, indicador de red) |
| Services | Estado, persistencia, red y BLE |
| Models | Contratos TypeScript de las entidades |
| Core | Infraestructura y servicios singleton |
| Shared | Componentes y módulos compartidos |

La lógica de tareas no vive en los componentes: `TaskService` concentra el CRUD, el estado observable y la escritura en Storage.

### 8.3 Modelo de datos

```ts
export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskCategory = 'Universidad' | 'Trabajo' | 'Personal' | 'Proyectos' | 'Otros';

export interface Task {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  dueAt: string | null;      // ISO 8601
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}
```

Claves locales:

- `aldia.tasks.v1`: arreglo de tareas en Ionic Storage.
- `aldia.profile.v1`: nombre y preferencias básicas en `localStorage`.

### 8.4 Flujo de estado

1. La página se suscribe a `TaskService.tasks$`.
2. Al iniciar, el servicio crea el almacenamiento y carga las tareas.
3. Cada operación actualiza el arreglo en memoria y persiste antes de notificar.
4. El dashboard y la lista reaccionan al mismo observable, sin duplicar estado.
5. La red y BLE se exponen como observables independientes para la UI.

---

## 9. Plan de trabajo por etapas

| Fase | Entregable | Estado |
|---|---|---|
| 0. Análisis y entorno | Inspección, versiones compatibles, proyecto Ionic + Capacitor | Completado |
| 1. Estructura y navegación | Tabs, rutas, módulos y organización de carpetas | Completado |
| 2. Gestión de tareas | CRUD, prioridades, categorías, fechas y filtros | Completado |
| 3. Persistencia y offline | Ionic Storage, recuperación y estado de red | Completado |
| 4. Interfaz | Dashboard, tareas, formulario, Bluetooth y perfil | Completado |
| 5. BLE central | Estado, permisos, escaneo, conexión y desconexión | Implementado; pendiente prueba física |
| 6. Android | Proyecto nativo, manifiesto y sincronización | Sincronizado; APK pendiente de JDK/ADB |
| 7. BLE periférico | Plugin nativo GATT server y anuncio | Planificado |
| 8. Transferencia | Fragmentación, ACK, deduplicación y fusión | Planificado |
| 9. Pruebas y documentación | Matriz de pruebas, evidencias y manual | Documento base listo; pruebas pendientes |

---

## 10. Plan de pruebas y criterios de aceptación

### 10.1 Casos de prueba

| ID | Caso | Resultado esperado | Estado |
|---|---|---|---|
| T01 | Crear tarea válida | Aparece en la lista y en Storage | Implementado; validar |
| T02 | Crear tarea sin título | Se muestra error y no se guarda | Implementado; validar |
| T03 | Editar tarea | Los cambios persisten tras reiniciar | Implementado; validar |
| T04 | Eliminar tarea | Se pide confirmación y desaparece | Implementado; validar |
| T05 | Completar tarea | Cambia el estado y el progreso del dashboard | Implementado; validar |
| T06 | Filtrar tareas | Solo se muestran las del filtro activo | Implementado; validar |
| T07 | Cerrar y abrir la app | Las tareas se recuperan | Implementado; validar |
| T08 | Modo avión | La app sigue operando y muestra “Sin conexión” | Implementado; validar |
| T09 | BLE en navegador | Muestra aviso de plataforma, sin dispositivos falsos | Implementado; validar |
| T10 | Permisos denegados | Mensaje claro, sin bloqueo ni escaneo | Implementado; validar |
| T11 | Bluetooth apagado | Ofrece activarlo en Android | Implementado; validar |
| T12 | Escanear periférico real | Lista dispositivos con nombre y RSSI | Implementado; pendiente hardware |
| T13 | Conectar / desconectar | El estado de conexión cambia correctamente | Implementado; pendiente hardware |
| T14 | Transferir tareas entre teléfonos | Las tareas llegan y se fusionan | No implementado |
| T15 | Compilar e instalar APK | Instalación y arranque en Android físico | Pendiente de JDK/ADB |

### 10.2 Criterios de aceptación del primer avance

- La app compila y se instala en un Android físico.
- El CRUD funciona y persiste después de cerrar la aplicación.
- Las funciones principales operan sin Internet.
- La pantalla Bluetooth refleja el estado real y no simula conexiones.
- El escaneo y la conexión con un periférico real se demuestran con evidencia.
- La documentación describe limitaciones y solución propuesta.
- La transferencia teléfono-a-teléfono se considera **pendiente** hasta implementar el GATT server y probarlo.

---

## 11. Riesgos y mitigación

| Riesgo | Impacto | Mitigación |
|---|---|---|
| El plugin BLE no ofrece rol periférico | No se puede transferir entre dos teléfonos | Plugin nativo Android con GATT server; respaldo con ESP32 |
| Fragmentación de Android y permisos | Fallos de escaneo o conexión | Matriz de permisos, validación en runtime y pruebas en API 30 y 31+ |
| Hardware sin soporte de anuncio | El teléfono no puede ser periférico | Detectar soporte y usar periférico externo como respaldo |
| BLE inestable o intermitente | Mala experiencia | Timeouts, reintentos, detener escaneo, mensajes claros y pruebas con varios dispositivos |
| WebView sin BLE | La versión web no puede escanear | Aviso explícito; la funcionalidad se valida solo en Android |
| Pérdida de datos locales | Tareas irrecuperables | Persistencia inmediata; valorar exportación/backup en la siguiente etapa |
| Alcance excesivo | Entrega inestable | Priorizar base funcional; calendario, objetivos y estadísticas quedan para después |

---

## 12. Cronograma tentativo

| Semana | Fechas | Actividades | Entregable |
|---|---|---|---|
| 1 | 9–13 dic 2026 | Análisis, planificación, estructura y navegación | Documento y esqueleto funcional |
| 2 | 14–20 dic 2026 | CRUD, persistencia, dashboard y estilos | Primer avance web |
| 3 | 21–27 dic 2026 | BLE central, sincronización Android y prueba física | Escaneo y conexión demostrables |
| 4 | 28 dic–3 ene 2027 | GATT server nativo, transferencia, pruebas y documentación final | Transferencia y evidencia |

*El cronograma es ajustable según la fecha de entrega de la asignatura y la disponibilidad de dispositivos físicos.*

---

## 13. Entregables

1. Código fuente del proyecto en `AlDia/`.
2. Documento de planificación (este archivo).
3. Bocetos de interfaz en `docs/bocetos/wireframes.svg`.
4. Manual breve de ejecución en `README.md`.
5. Evidencias de pruebas en dispositivo (capturas y resultados).
6. Prototipo o plugin de transferencia BLE entre dispositivos.

---

## 14. Trazabilidad con la consigna

| Requisito de la consigna | Dónde se responde |
|---|---|
| Descripción general de la app | §1 |
| Objetivo principal y beneficios | §2 |
| Funciones principales | §4 |
| Boceto de la interfaz de usuario | §5 y `docs/bocetos/wireframes.svg` |
| Lenguaje y plataforma adecuados | §6 |
| Tecnología de conectividad investigada | §7.1 |
| Funcionamiento estable e interacción entre dispositivos | §7.2–§7.6, §10 y §11 |
| Planificación del trabajo | §9 y §12 |

---

## Anexo A. Comandos de ejecución

```bash
# Instalar dependencias
npm install

# Servir en el navegador
npm start

# Compilar la web
npm run build

# Sincronizar los assets web con Android
npx cap sync android

# Abrir el proyecto nativo en Android Studio
npx cap open android
```

Para compilar por consola se necesita JDK y Android SDK:

```powershell
cd android
.\gradlew.bat assembleDebug
```

APK resultante: `android/app/build/outputs/apk/debug/app-debug.apk`.

---

## Anexo B. Referencias técnicas

- Ionic Framework: <https://ionicframework.com/docs>
- Ionic Storage: <https://github.com/ionic-team/ionic-storage>
- Capacitor: <https://capacitorjs.com/docs>
- Capacitor Network: <https://capacitorjs.com/docs/apis/network>
- Bluetooth LE para Capacitor: <https://github.com/capacitor-community/bluetooth-le>
- Permisos BLE en Android: <https://developer.android.com/guide/topics/connectivity/bluetooth/permissions>
- Android GATT server: <https://developer.android.com/reference/android/bluetooth/BluetoothGattServer>

---

**Fin del documento.**

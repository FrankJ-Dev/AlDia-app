# AlDía — Functional stabilization
Branch: master (user forbids commits, index or branch changes). Delivery: local only, ask-on-risk; forecast ~1,200 lines. Runner: Angular CLI / Vitest.
Route: incremental inline units in the existing staged tree; no parallel writers. Risk: item 4 (async ordering), item 3 (shared services).

## Specs
S1. “Preserva también el estado del índice de Git.” “Si no puedes garantizar una recuperación segura, detente antes de modificar el código.”
S2. “Resolver TASK-01, TASK-02, DATA-01 y DATA-02.” “No sobrescribir automáticamente datos inválidos o incompatibles.”
S3. “Resolver DASH-02, DASH-03, DASH-04, DASH-05 y los errores de interacción asociados a TASK-02.” “Resolver PROFILE-01, PROFILE-02, PROFILE-03 y DASH-01.” “Resolver NAV-01.”
S4. “Resolver BLE-01, BLE-02, BLE-03 y BLE-04.” “Resolver NET-01 en src/app/core/services/network.service.ts.”
S5. “No introducir nuevos errores de ESLint.” “Crear docs/FASE_1_ESTABILIZACION.md.” “Al finalizar, entrega el informe y detente. No comiences la Fase 2 sin autorización.”

## Tasks
T1 S1 inline done — 313 hashes, fsck 0, index SHA-256 110FC508F85C8A274CA63D4F2FD5E96F7733A00E4A5063593F31A50A74BDBD64.
T2 S2 inline done — 3 failing tests reproduced; 4/4 pass after serialization and validation.
T3 S3 S2 inline done — missing APIs on RED, 20/20 passed including HomePage.
T4 S4 inline done — 6 failures reproduced; 9/9 simulated BLE/network tests passed.
T5 S5 S1-S4 inline active — build, tests, lint, isolated web, verification and report.

## Log
L1:

# AlDía — Fase 1: Estabilización funcional

Actúa como ingeniero de software senior especializado en Ionic, Angular, TypeScript, RxJS, Capacitor y pruebas automatizadas.

## Contexto

La Fase 0 ha finalizado. Ahora estás autorizado a implementar las correcciones funcionales correspondientes a la Fase 1.

Utiliza como fuentes de referencia:

- AUDITORIA_TECNICA_UNIDAD_VI.md.
- docs/FASE_0_LINEA_BASE.md.
- docs/PLANIFICACION.md.
- Código fuente actual.

Resultados de la línea base:

- Compilación Angular correcta.
- Build de producción correcto.
- Compilación de especificaciones correcta.
- Vitest: una prueba aprobada y una fallida.
- ESLint: 52 errores.
- CRUD y persistencia web funcionales en pruebas básicas.
- Java, Android SDK y Gradle disponibles.
- Ningún dispositivo Android conectado.

## Objetivo

Estabilizar las funcionalidades existentes de AlDía antes de incorporar el módulo de geolocalización y sensores.

## 1. Protección del proyecto

Antes de modificar archivos:

- Inspecciona nuevamente el estado de Git.
- Preserva los 108 archivos preparados y cualquier cambio posterior del usuario.
- Crea una copia de seguridad local recuperable fuera del repositorio, incluyendo archivos rastreados, cambios preparados, cambios no preparados y archivos relevantes sin rastrear.
- Preserva también el estado del índice de Git.
- Verifica que la copia sea utilizable y documenta su ubicación.
- Excluye dependencias y artefactos regenerables cuando sea seguro hacerlo.
- No realices commits, push, cambios de rama ni modificaciones del índice.
- No ejecutes operaciones destructivas.

Si no puedes garantizar una recuperación segura, detente antes de modificar el código.

## 2. Restricciones técnicas

- Mantener las versiones actuales de Ionic, Angular, TypeScript y Capacitor.
- Mantener NgModules, RxJS e Ionic Storage.
- Conservar la arquitectura y las convenciones existentes.
- Conservar la identidad visual de AlDía.
- No instalar dependencias nuevas sin autorización.
- No implementar todavía geolocalización, mapas, geofencing ni sensores.
- No implementar transferencia de tareas por Bluetooth.
- No realizar refactorizaciones masivas.
- No desactivar reglas de ESLint.
- No modificar las claves ni el formato de persistencia sin una justificación imprescindible y una estrategia de compatibilidad.
- Mantener los datos existentes del usuario.

## 3. Corrección de tareas y persistencia

Archivos principales:

- src/app/core/services/task.service.ts
- src/app/core/models/task.model.ts

Resolver TASK-01, TASK-02, DATA-01 y DATA-02.

Implementar una estrategia de serialización que abarque la operación completa:

1. Obtener el último estado consistente.
2. Calcular la modificación.
3. Persistir el nuevo estado.
4. Publicar el resultado únicamente después de una escritura exitosa.

Aplicar esta estrategia a create(), update(), toggleCompleted(), remove() y clearAll().

Requisitos:

- Evitar pérdidas de cambios por operaciones simultáneas.
- Garantizar que una operación fallida no bloquee las operaciones posteriores.
- Mantener el último estado consistente si falla una escritura.
- Diferenciar los estados de carga, éxito, vacío y error.
- Permitir reintentar la inicialización.
- Validar los registros recuperados del almacenamiento.
- No sobrescribir automáticamente datos inválidos o incompatibles.
- Informar los errores a la interfaz.

Añadir pruebas unitarias que reproduzcan escrituras simultáneas y fallos de almacenamiento.

## 4. Dashboard y gestión de tareas

Archivos principales:

- src/app/home/home.page.ts
- src/app/home/home.page.html
- src/app/home/home.page.scss
- src/app/pages/tasks/tasks.page.*

Resolver DASH-02, DASH-03, DASH-04, DASH-05 y los errores de interacción asociados a TASK-02.

Implementar:

- Separación visual de tareas vencidas, tareas de hoy y próximas tareas.
- Las tareas vencidas no deben desplazar las próximas tareas.
- Las tareas sin fecha no deben provocar mensajes que indiquen incorrectamente que no existen tareas.
- Confirmación de eliminación tanto desde Inicio como desde Tareas.
- Manejo visible de errores al completar o eliminar tareas.
- Actualización de la fecha del dashboard al regresar a la pantalla o reactivar la aplicación.

Reutilizar los componentes y estilos existentes.

Evitar duplicar innecesariamente la lógica de confirmación.

## 5. Perfil reactivo

Archivos principales:

- src/app/core/services/preferences.service.ts
- src/app/pages/settings/settings.page.*
- src/app/home/home.page.*

Resolver PROFILE-01, PROFILE-02, PROFILE-03 y DASH-01.

Implementar:

- Una fuente reactiva de preferencias mediante RxJS.
- Actualización automática del saludo y avatar al guardar el perfil.
- Validación del nombre después de aplicar trim().
- Mensajes claros cuando el nombre sea inválido.
- Manejo de errores de lectura y escritura de localStorage.
- Publicación de cambios únicamente después de persistirlos correctamente.
- Compatibilidad con la clave aldia.profile.v1 y los datos existentes.

No introducir una biblioteca adicional de gestión de estado.

## 6. Navegación

Resolver NAV-01.

Modificar los flujos de creación y edición de tareas para conservar la pantalla de origen.

Comportamiento esperado:

- Inicio → Crear tarea → Guardar → Inicio.
- Inicio → Editar tarea → Guardar → Inicio.
- Tareas → Crear tarea → Guardar → Tareas.
- Tareas → Editar tarea → Guardar → Tareas.
- Cancelar debe regresar al origen correspondiente.
- Las aperturas directas del formulario deben tener un destino seguro por defecto.

Validar los destinos permitidos para evitar redirecciones arbitrarias.

Mantener las rutas existentes.

## 7. Bluetooth BLE

Archivos principales:

- src/app/core/services/bluetooth.service.ts
- src/app/pages/bluetooth/bluetooth.page.*

Resolver BLE-01, BLE-02, BLE-03 y BLE-04.

Implementar:

- Acción visible para desconectar un dispositivo.
- Acción de reintento ante errores de inicialización.
- Política explícita de una sola conexión activa.
- Desconexión segura del dispositivo anterior antes de conectar otro.
- Actualización del estado ante desconexiones externas.
- Tiempo límite configurable para el escaneo, con un valor predeterminado razonable.
- Detención del escaneo al abandonar la pantalla.
- Restablecimiento del estado cuando se desactiva Bluetooth.
- Prevención de escaneos simultáneos.
- Liberación de listeners y temporizadores.
- Comprobación del estado al regresar desde los ajustes del dispositivo.

Mantener la restricción actual del navegador.

No implementar transferencia de tareas, rol periférico ni nuevas funcionalidades BLE.

No modificar todavía los permisos de geolocalización destinados a la Fase 2.

Las pruebas físicas de Bluetooth deben permanecer pendientes mientras no exista un dispositivo Android y un periférico BLE disponibles.

## 8. Conectividad

Resolver NET-01 en src/app/core/services/network.service.ts.

Implementar recuperación ante errores de inicialización, prevención de listeners duplicados y una estrategia de reintento controlada.

Mantener la funcionalidad del indicador de conectividad existente.

## 9. Pruebas automatizadas

Corregir la prueba fallida de HomePage proporcionando correctamente sus dependencias de prueba, incluido Storage cuando corresponda.

No eliminar pruebas ni modificar el código de producción únicamente para hacerlas pasar.

Añadir pruebas funcionales para:

- Creación y modificación concurrente de tareas.
- Persistencia exitosa.
- Fallo de escritura.
- Fallo de lectura y reintento.
- Recuperación después de una operación fallida.
- Confirmación y cancelación de eliminación.
- Actualización reactiva del perfil.
- Validación de nombres vacíos o compuestos únicamente por espacios.
- Clasificación de tareas vencidas, próximas y sin fecha.
- Navegación al origen.
- Estados y limpieza de recursos Bluetooth mediante mocks cuando sea posible.

Diferenciar las pruebas automatizadas con mocks de las verificaciones físicas.

## 10. Verificación final

Ejecutar:

- Compilación Angular.
- Build de producción.
- Compilación de especificaciones.
- Suite completa de Vitest.
- ESLint.
- Pruebas funcionales web en un entorno aislado.

Utilizar datos de prueba y no alterar información real del usuario.

Comparar los resultados con la Fase 0.

No introducir nuevos errores de ESLint. No realizar una migración global de las reglas existentes; esa limpieza se realizará en la fase de calidad.

No generar APK ni sincronizar archivos nativos durante esta fase.

## 11. Documentación

Crear docs/FASE_1_ESTABILIZACION.md.

Incluir:

- Resumen ejecutivo.
- Ubicación y verificación del punto de recuperación.
- Problemas corregidos y sus identificadores de auditoría.
- Archivos modificados.
- Explicación técnica de cada solución.
- Pruebas añadidas.
- Comandos ejecutados y resultados.
- Comparación con la línea base.
- Problemas pendientes.
- Limitaciones de las pruebas físicas.
- Estado final de Git.
- Recomendaciones para la Fase 2.

## Criterios de aceptación

- No se pierden cambios durante operaciones concurrentes de tareas en las pruebas.
- Los errores de almacenamiento no se confunden con listas vacías.
- Las eliminaciones requieren confirmación.
- El perfil se actualiza sin recargar la aplicación.
- Los formularios regresan a la pantalla de origen.
- Las tareas sin fecha no generan estados vacíos engañosos.
- Bluetooth dispone de desconexión, reintento y limpieza de recursos.
- La aplicación compila correctamente.
- Todas las pruebas automatizadas ejecutadas pasan, o los bloqueos restantes se documentan explícitamente.
- No se introducen regresiones conocidas.
- Se conserva la identidad visual y los datos existentes.

Implementa las correcciones de manera incremental, verificando cada bloque antes de continuar.

Al finalizar, entrega el informe y detente. No comiences la Fase 2 sin autorización.

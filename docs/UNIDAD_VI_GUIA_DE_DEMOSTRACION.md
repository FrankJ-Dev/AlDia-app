# Unidad VI — Guía de demostración en Android

**Objetivo:** obtener evidencia del posicionamiento y del acelerómetro de un teléfono real. Las pruebas automáticas y las comprobaciones con emulación no reemplazan estas evidencias.

## Antes de grabar

- Utilizar el APK debug indicado en el [informe de implementación](UNIDAD_VI_IMPLEMENTACION_FINAL.md). Instalarlo **manualmente** en un Android compatible. Si el sistema pide autorización para el instalador, permitir solo el origen del APK que se verificó.
- Activar los servicios de ubicación y la conexión a Internet. Las teselas del mapa requieren conexión; la lectura de coordenadas es independiente del mapa.
- Elegir un lugar seguro, abierto y que no revele un domicilio privado. Las capturas muestran coordenadas reales: revisar qué información se comparte antes de entregarlas.

## Prueba paso a paso

| Paso | Acción | Evidencia esperada |
|---:|---|---|
| 1 | Instalar y abrir **AlDía**. Entrar en **Ubicación → Mapa**. | La quinta pestaña está disponible. Antes de la primera lectura, las coordenadas dicen «No disponible». |
| 2 | Pulsar **Obtener ubicación** y conceder permiso mientras se usa la app. Para la demostración, elegir ubicación precisa si está disponible. | Latitud, longitud, precisión horizontal en metros y hora. Si solo se concede acceso aproximado, la app lo indica. |
| 3 | Centrar el mapa en la posición. Acercar, alejar y desplazar. | Marcador, círculo de precisión si hay una medición válida y atribución a OpenStreetMap. |
| 4 | Pulsar **Iniciar seguimiento** y caminar por un lugar seguro. | Estado activo; las lecturas y el marcador se actualizan cuando el proveedor entrega nuevas posiciones. La vista no se recentra por cada cambio. |
| 5 | Elegir la ubicación como centro de la geocerca y activar la zona. Empezar con 100 m. | Círculo de la geocerca, radio, distancia y evaluación. Aumentar el radio si la precisión reportada impide confirmar la posición. |
| 6 | Con la misma ubicación y la zona activa, elegir en el mapa un centro claramente más lejano que el radio más el margen de precisión. | Estado «Fuera de la zona». Luego, para volver a «Dentro», usar la posición actual como centro o aumentar el radio. |
| 7 | Para mostrar las notificaciones de entrada y salida, mantener fijo el centro y el radio y cruzar el límite con seguimiento activo. | Un aviso por transición confirmada. En el borde puede mostrarse incertidumbre y no debe repetirse el aviso. |
| 8 | Detener el seguimiento. Desactivar la ubicación del teléfono o revocar el permiso de AlDía en los ajustes de Android. Volver y pulsar **Actualizar ubicación** o **Reintentar**. | Mensaje de recuperación específico. Una lectura conservada se identifica como anterior. Volver a activar la ubicación y conceder el permiso después de capturar la evidencia. |
| 9 | Abrir el segmento **Sensores**, pulsar **Iniciar sensor** y mover el teléfono suavemente. | Ejes X, Y y Z en m/s², tipo de aceleración y magnitud si hay tres ejes válidos. Si no llegan datos, comprobar el hardware y WebView. |
| 10 | Pulsar **Detener sensor**. Cambiar de segmento o enviar la app al fondo y volver. | No llegan mediciones nuevas ni se reanuda automáticamente. |

Para demostrar dentro y fuera sin desplazarte, cambia **la zona**, no la ubicación: modifica el radio o selecciona un centro en el mapa. Si el estado sigue siendo incierto, deja más separación entre tu posición y el borde o espera una lectura más precisa. No uses emuladores de GPS para estas capturas.

## Capturas para la entrega

- [ ] Mapa con el marcador, la atribución, las coordenadas reales y la precisión.
- [ ] Seguimiento activo con hora visible.
- [ ] Dentro de la geocerca con radio y distancia.
- [ ] Fuera de la geocerca con radio y distancia.
- [ ] Manejo de error con ubicación desactivada o acceso denegado.
- [ ] Acelerómetro funcionando, con ejes en m/s² y el tipo de lectura visible.

## Guion para un video de 2–3 minutos

| Tiempo | Qué mostrar |
|---|---|
| 0:00–0:25 | Presentar AlDía, abrir Ubicación, conceder permiso y obtener coordenadas. |
| 0:25–0:55 | Mostrar marcador, precisión, zoom e inicio del seguimiento. |
| 0:55–1:35 | Configurar la geocerca y demostrar dentro y fuera. Explicar la incertidumbre si aparece en el borde. |
| 1:35–2:00 | Desactivar la ubicación o revocar permiso; volver a AlDía para mostrar el error. |
| 2:00–2:35 | Abrir Sensores, iniciar el acelerómetro, mover el teléfono y detenerlo. |

Si una comprobación falla en el teléfono, anota el modelo, la versión de Android, el estado de permisos y el paso exacto. No la marques como aprobada ni fabriques una captura.

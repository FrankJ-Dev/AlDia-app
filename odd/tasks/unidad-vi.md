# AlDía — Unit VI academic delivery
Branch master; local only, no commits or index changes. Runner: Angular CLI / Vitest, Chrome, Gradle. Forecast ~950 authored lines.
Delivery ask-on-risk. Risks: item 4 (resource lifecycle), item 5 (dependencies and Android build).

## Specs
S1. “Antes de editar, verifica Git y crea un punto de recuperación externo del estado actual, siguiendo el procedimiento utilizado anteriormente.”
S2. “Completa la prueba web del seguimiento que quedó pendiente.” “No crees un segundo servicio de geolocalización ni un segundo observador para alimentar el mapa.”
S3. “Integra Leaflet.js en la pestaña Ubicación.” “Implementa una geocerca simulada circular.” “Utiliza un radio terrestre de 6 371 000 metros.” “Establece un radio inicial de 100 metros, modificable por el usuario.”
S4. “Para el último requisito se utilizará exclusivamente el acelerómetro.” “No sustituyas mediciones ausentes por ceros.”
S5. “Dentro de Ubicación, utiliza ion-segment con dos secciones:” “Mapa.” “Sensores.” “Al cambiar de segmento, libera los recursos que ya no sean necesarios.”
S6. “Cuando todas las funcionalidades estén implementadas, realiza una única ronda de integración nativa.” “No instales automáticamente la aplicación.”
S7. “docs/UNIDAD_VI_GUIA_DE_DEMOSTRACION.md”, “docs/UNIDAD_VI_IMPLEMENTACION_FINAL.md”. “No crees informes independientes para las fases 3 y 4.”

## Tasks
T1 S1 inline done — 334 hashes, fsck 0, identical index SHA-256 F02B3FFABF534FBAEE438F5D118F9E5929F7C2F78050CCA5A5FB88F904DDFDD8.
T2 S3 delegated done — 9 RED against stub, then 9/9 GREEN. Parent integrated Ionic toast and validated transition in Chrome.
T3 S4 delegated done — 10 RED failures against stub; focused test blocked by sibling test types; final suite passes all 11 sensor cases.
T4 S2 S5 inline done — segment switch RED → 4/4 GREEN; browser seam passes 30 checks including teardown and reentry.
T5 S6 S7 inline done — 79/79, one Android sync, web-only copy after verifier fix, assembleDebug 0, manifest/registry/signature verified; independent S5 recheck 1/1. Physical proof pending, no native review receipt.

## Log
L1. User request: “AlDía — Finalización de la actividad académica de la Unidad VI”; sixteen sections in the active session. “Ejecuta todas las tareas anteriores sin detenerte entre fases.” “No te limites a elaborar un plan: implementa, verifica y compila.” “La actividad solo podrá considerarse completamente validada después de las pruebas físicas y la generación de las evidencias solicitadas.”
L2. Recovery folder: `AlDia-backups/unidad-vi-20261216-201556`, verified against repository status and bytes. No standalone academic guide located among Git files; use the user's ten requirements.
L3. npm graph added exactly Leaflet, Motion, Leaflet types and GeoJSON types. Chrome verified initial location/accuracy, denied permission, one provider watch, cleanup on stop/leave/suspend and no automatic restart. Chrome's second CDP location override produced provider error 2; controlled callback verified reactive updates without changing production code.
L4. Android APK `android/app/build/outputs/apk/debug/app-debug.apk`, 6208457 bytes; original index hash preserved. ESLint retains 48 errors and 2 warnings; no new rules or suppressions. Native review preflight did not return a valid transition; no review receipt or provider consent action.
L5. Independent S5 probe reported disabled sensor control after resume. Exact regression observed RED then GREEN. Foreground state now a signal. Suite 79/79, browser 32/32, web-only `cap copy android` and rebuild produced 6272777-byte APK; SHA-256 `F36A7ED52D23C17984E44A01089C7694871247F6A290ADE1E2E30CD3A524ABC6`.

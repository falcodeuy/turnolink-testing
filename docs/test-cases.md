# Casos de prueba E2E (simple)

Mapa vivo de lo que cubre Playwright. **Este archivo es el catálogo de
auditoría**: al agregar o retirar un caso, actualizalo acá.

Preferí la capa más barata que demuestre el comportamiento (`@screen`
antes que `@journey`). En la matriz de reserva, usá el menor número de
journeys que cubra cada flag en on/off y las combinaciones cruzadas; no
armes el producto cartesiano. Cada spec corre en **Desktop Chrome** y
**Mobile Chrome** (Pixel 5).

## Capas

| Capa        | Carpeta                    | Tag            |
| ----------- | -------------------------- | -------------- |
| Smoke       | `tests/smoke/`             | `@smoke`       |
| Auth        | `tests/auth/`              | `@auth`        |
| Pantalla    | `tests/screen-validation/` | `@screen`      |
| Journey     | `tests/journeys/`          | `@journey`     |
| Integración | `tests/integrations/`      | `@integration` |
| Producción  | `tests/production/`        | —              |

## Casos cubiertos

### Reserva pública → panel

| Caso                   | Qué prueba                                    |
| ---------------------- | --------------------------------------------- |
| Book + ver en Reservas | Servicio único, sin salas, 1 pro, sin descuentos → panel → cancelar (`appointment`) |
| Cancelar por estado    | Book → panel → Estado Cancelado               |
| Cliente aparece        | Tras book, Clientes lista nombre/email/tel    |
| Embed                  | Funnel `/embed` → Reservas                    |
| Multi-servicio         | Toggle múltiples → 2 variantes → panel        |
| Salas + pickers        | Config panel + reserva con 2 pros, salas, fotos/texto, recurso, promo (`appointment-rooms`) |
| Pickers apagados       | Switch profesional/sala off → salta pasos → book |
| Descuentos checkout    | Volumen+promo, volumen solo, volumen off → book |
| Cuponera               | Package multi-sesión → confirmación           |
| Paquete exclusivo      | `@screen` replace regulares + block tras Atrás (`package-exclusive-cart`) |
| Capacidad empleado     | Owner capacity-1: slot se llena; flags email/WhatsApp del empleado persisten |

### Configuración (panel → efecto)

| Caso                     | Qué prueba                                                             |
| ------------------------ | ---------------------------------------------------------------------- |
| Datos básicos            | Descripción / web / Instagram → tab Información pública                |
| Color de marca           | Persiste en Personalización (`@screen`; reflejo público pendiente)     |
| Horarios                 | Lunes apertura/cierre persiste (panel)                                 |
| Intervalo (panel)        | “Habilitar reservas cada” guarda y restaura                            |
| Intervalo → slots        | 1 hora → solo `:00`; 30 min → aparece `:30` en agenda pública          |
| Términos                 | Texto en Reservas Online → tab + página pública                        |
| Pendiente confirmación   | Modo pendiente → `paymentStatus=pending` (no “¡Reserva confirmada!”)   |
| Cancelación anticipación | Mutar a 72h → restaura default 24h                                     |
| Selección empleados      | Toggle on; con 1 pro en servicio → `/availability` (sin `/employees`)  |
| Selección de sala        | Cubierto en journey salas + pickers (on) y pickers apagados (off)      |
| Multi-servicio           | Ya cubierto en journey multi-servicio                                  |
| Mensajes                 | Canales, recordatorios 6/12/24/48/72/Apagados, preview omite líneas ocultas y persiste flags (`@screen` + journey, restaura) |

### Empresa (CRUD)

| Caso               | Qué prueba                                                    |
| ------------------ | ------------------------------------------------------------- |
| Servicio           | Crear → aparece en árbol                                      |
| Empleado           | Crear Manager → lista + detalle                               |
| Sucursal           | Virtual, edición, cancelación y reactivación                  |
| Recurso compartido | Alta/edición, vacío y error diferenciados                     |
| Sala               | Alta/edición, horario, capacidad válida/inválida, vacío y error |
| Diagnóstico        | Filtros, disponible/no disponible, loading, error y reintento |

### Onboarding

| Caso          | Qué prueba                                       |
| ------------- | ------------------------------------------------ |
| Happy path    | Perfil virtual → horario → skip services → panel |
| A domicilio   | Sin dirección → panel                            |
| Multi horario | Bloque semana + fin de semana                    |
| Imágenes      | Logo (crop) + banner                             |

### Studio

| Caso                         | Qué prueba                                             |
| ---------------------------- | ------------------------------------------------------ |
| Drop-in / membresía          | Alta pública → confirmación                            |
| Plan create                  | Crear plan de membresía en panel                       |
| Packs de créditos (producto) | Fuera de alcance; créditos solo como recovery interno  |
| Cuotas                       | Pagar / listar pendientes / filtro deuda               |
| Horarios fijos               | Abrir y guardar sin cambios                            |
| Roster + check-in            | Vacío, alta, waitlist, baja, errores, Presente/Ausente |
| Movimiento de clase          | Destinos, límite/override, horizonte y errores         |
| Schedule edit                | Capacidad / add-horarios / edit serie                  |
| Class type                   | Crear + editar precio drop-in                          |
| Cancel firmado               | Link `/e/` cancela clase                               |

### Pantalla (`@screen`)

- **Studio:** deep links de Clases/Horarios/Planes/Membresías, validación de
  clase y drop-in, combinación clase/profesional, horizonte de movimiento,
  cantidad exacta de horarios fijos, roster completo, movimientos y pager
  táctil semanal.
- **Calendario:** mes inicial en desktop, día inicial en mobile, cambio entre
  Mes/Semana/Día, swipe horizontal, modos Studio/turnos, edición por teclado,
  bloqueo local editable y bloqueo de Google read-only.
- **Empresa:** las seis superficies, guards de empleado y servicio sin guardar,
  sucursal física/virtual, programación semanal y días especiales, recursos
  compartidos, salas con validación estricta y diagnóstico completo.
- **Público:** productos soportados sin packs de créditos, búsqueda y vacío, selección multi-sucursal y multi-profesional, información/términos, embed, redirects protegidos, estados vacíos/errores, waitlist, disponibilidad drop-in, paquete multi-sesión (selección + carrito exclusivo), membresía y previews específicos.
- **Responsive y accesibilidad:** overflow horizontal, márgenes, contención de
  diálogos, footer fijo sin solapar contenido, tabs/días/cards seleccionados,
  teclado y swipe en desktop y Pixel 5.
- **Salud React:** Studio, Calendario y Empresa sin hydration mismatch,
  selectores Redux inestables, inputs inválidos ni errores de nesting.
- **Configuración y auth:** login, Datos básicos, color de marca, Reservas
  Online, Mensajes y lifecycle de leases.

### Auth / smoke / producción

| Caso        | Qué prueba                                 |
| ----------- | ------------------------------------------ |
| Login email | Professional login                         |
| Google      | Opt-in `@google`                           |
| Smoke       | Public + professional cargan; portal shell |
| Producción  | Read-only loads                            |

## Matriz de reserva pública (config + flujo completo)

Auditoría de cobertura. Cada fila está **on y off** en alguno de los
journeys de abajo; no hay un spec por combinación.

| Flag | Off | On |
| ---- | --- | -- |
| Servicio único | `booking-discounts-checkout` (2 servicios) | `book-and-see-in-panel` |
| Salas en la reserva | `book-and-see-in-panel` | `appointment-rooms-booking` |
| Switch selección de sala | pickers apagados (asigna sola) | pickers on (elige sala) |
| Un profesional | `book-and-see-in-panel` | — |
| Más de un profesional | — | `appointment-rooms-booking` |
| Switch selección de profesional | pickers apagados | pickers on |
| Recurso compartido | `book-and-see-in-panel` | salas + checkout descuentos |
| Foto en sala | `E2E Sala solo texto` / `E2E Sala simple` | `E2E Sala foto y texto` / `E2E Sala solo foto` |
| Descripción en sala | salas sin texto | salas con texto |
| Descuento general / volumen activo | checkout `volume off` + baseline | checkout volumen on |
| Código de descuento | baseline + volumen sin promo | salas (promo sola) + checkout volumen+promo |
| Descuento por volumen aplicado | 1 servicio o volumen off | checkout 2 servicios |

Journeys (siempre desktop + Pixel 5):

| Spec | Prepare | Cubre |
| ---- | ------- | ----- |
| `tests/journeys/book-and-see-in-panel.spec.ts` | `appointment` | Único, sin salas, 1 pro, sin recurso, sin descuentos |
| `tests/journeys/appointment-rooms-booking.spec.ts` | `appointment-rooms` | Config salas/recurso/switches → book; pickers off |
| `tests/journeys/booking-discounts-checkout.spec.ts` | `booking-discounts` | Panel códigos/volumen → checkout con/sin volumen y promo |
| `tests/screen-validation/booking/booking-discounts.spec.ts` | `booking-discounts` | Nudge, excluido, preview, `?discount=` (sin confirmar) |

`appointment` deja el catálogo en un servicio público, sin salas ni
descuentos activos. `appointment-rooms` arma 4 salas (foto/texto on/off),
2 profesionales y un recurso compartido.

## Catálogo público — combinaciones de selección

Política de producto: `docs/system-behavior.md` (catálogo público). Implementación: `planCatalogVariantToggle` en `turnolink-web`.

| Combinación | Capa | Dónde | Estado |
| ----------- | ---- | ----- | ------ |
| Multi off → un servicio normal avanza | `@journey` | `multi-service-booking` (flag off al restaurar) + flows appointment | Cubierto de paso |
| Multi on → 2+ normales → panel | `@journey` | `multi-service-booking.spec.ts` | Cubierto |
| Paquete solo → availability + book | `@screen` + `@journey` | `package-selection`, `package-booking` | Cubierto |
| Normales → paquete: replace + aviso, no avanza | `@screen` | `package-exclusive-cart` | Cubierto |
| Paquete en carrito → normal: block + aviso | `@screen` | `package-exclusive-cart` (vía Atrás) | Cubierto |
| Paquete → otro paquete: replace + avanza | unit web | `planCatalogVariantToggle.test.ts` | Cubierto (sin E2E) |
| Deseleccionar paquete (tap de nuevo) | unit web | idem | Cubierto (sin E2E) |
| Company null: acumula, no auto-avanza | unit web + `useLayoutEffect` bootstrap | política `!== false` | Cubierto sin E2E dedicado |
| Drop-in / membresía en catálogo unificado | `@screen` / `@journey` | studio + membership specs | Cubierto (otro workflow) |
| Packs de créditos en catálogo público | — | fuera de producto | N/A |

## Descuentos en citas (volumen + promo)

Reglas: `docs/booking-discounts.md`. Matemática y stacking: pytest. Nudge: unit web + `@screen`. Checkout completo: journeys de la matriz. Studio no usa estos descuentos. En producto, el descuento general sobre servicios es el switch **Descuento activo** de volumen.

### Backend (fuente de verdad del precio)

| Caso | Archivo | Estado |
| ---- | ------- | ------ |
| Promo % reduce total y seña | `apps/schedules/tests_pricing.py` | Cubierto |
| Promo case-insensitive | idem | Cubierto |
| Volumen: mejor tramo `min_services` | idem | Cubierto |
| Volumen no aplica con 1 variante | idem | Cubierto |
| Tramo inactivo ignorado | idem | Cubierto |
| Stacking volumen → luego promo | idem | Cubierto |
| `exclude_from_volume_discount`: no cuenta ni recibe % | idem | Cubierto |
| Carrito con excluidos: hace falta 2 elegibles | idem | Cubierto |
| Solo excluidos → sin volumen | idem | Cubierto |
| Config volumen: tiers + sync `excluded_service_ids` | `apps/marketing/tests/test_volume_discount.py` | Cubierto |

### Web (unit)

| Caso | Archivo | Estado |
| ---- | ------- | ------ |
| Copy/umbral del nudge de volumen | `volumeDiscountNudge.test.ts` | Cubierto |
| Política carrito paquete (avisos structured) | `planCatalogVariantToggle.test.ts` | Cubierto |

### E2E público (`booking-discounts` prepare)

| Caso | Spec | Estado |
| ---- | ---- | ------ |
| Nudge progreso → aplicado con 2 elegibles | `booking-discounts.spec.ts` | Cubierto |
| Excluido no cuenta hacia el nudge | idem | Cubierto |
| Preview: breakdown volumen + aplicar código | idem | Cubierto (stacking UI) |
| Landing `?discount=` aplica código | idem | Cubierto |
| Checkout volumen + promo → panel | `booking-discounts-checkout.spec.ts` | Cubierto |
| Checkout volumen sin promo → panel | idem | Cubierto |
| Checkout con volumen apagado → panel | idem | Cubierto |
| Promo sola (1 servicio) + book | `appointment-rooms-booking.spec.ts` | Cubierto |
| Panel Descuentos (activar volumen / ver código) | checkout + rooms journeys | Cubierto (CRUD de tramos sigue smoke) |
| Volumen/promo **no** en drop-in/membresía | — | Fuera de alcance; no E2E |

## Aún no (o parcial)

| Gap | Nota |
| --- | ---- |
| Horarios → ventana de slots públicos | Cubierto con intervalos 60/30 min |
| Color de marca en botones públicos | Theme/cache; panel `@screen` sí |
| Cancelación cliente vs `max_cancellation_time` | Preferir journey corto o API |
| Medios de pago / MP | `@integration` |
| Recordatorios / WhatsApp | Entrega externa; flags de Mensajes y empleado sí están en E2E |
| Calendar Google write/sync real | Integración externa; read-only sí |
| Waitlist promote | Después de factory cupo lleno |
| Panel Descuentos (CRUD tiers / excluidos) | Activar/ver cubierto; alta/edición de tramos no |
| Paquete → otro paquete / deselect en UI | Unit web; E2E opcional |
| Reserva periódica pública | Backend + helper; sin journey E2E todavía |

## Mobile (Pixel 5)

Mismos specs que desktop vía proyecto Playwright `Mobile Chrome`.
Los fixtures heredan viewport/`isMobile` en `createRecordedContext`.

| Script                         | Qué corre                        |
| ------------------------------ | -------------------------------- |
| `npm run test:screen:mobile`   | `tests/screen-validation`        |
| `npm run test:journeys:mobile` | `tests/journeys`                 |
| `npm run test:config:mobile`   | company-config + screen/config   |
| `npm run test:mobile`          | suite local menos `@integration` |

Scripts desktop (`test:screen`, `test:journeys`, …) quedan en `--project=chromium`.

Helpers touch-aware: drawer `menu`, strip de días L–D en Estudio, dismiss de ayuda flotante.

## Parallelismo

| Clase                                              | Workers                    |
| -------------------------------------------------- | -------------------------- |
| Clientes / creates únicos                          | OK con platform-per-worker |
| Mutators de config (Horarios, intervalo, términos) | Cada worker su company     |
| `e2e_prepare studio`                               | Slug por worker            |
| Onboarding                                         | Email distinto             |

Actualizá este archivo al agregar o retirar un caso.

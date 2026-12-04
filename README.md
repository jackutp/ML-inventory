# FríoPredict · Frontend de gestión de inventarios con Machine Learning

Aplicación web (SPA) para pronosticar la demanda, calcular la reposición y controlar el vencimiento de productos perecederos en Rico Alimentos S.A.C. (Arequipa).

- Repositorio de este frontend: <https://github.com/jackutp/ML-inventory>
- Repositorio del backend: <https://github.com/jackutp/ML_Backend>

Este documento describe el frontend. El backend se documenta en su propio repositorio.

## Contenido

- [Qué problema resuelve](#qué-problema-resuelve)
  - [Indicadores que el sistema busca mejorar](#indicadores-que-el-sistema-busca-mejorar)
  - [Quién lo usa](#quién-lo-usa)
  - [Estado actual, sin adornos](#estado-actual-sin-adornos)
- [Vista rápida](#vista-rápida)
- [Requisitos previos](#requisitos-previos)
- [Ejecución paso a paso](#ejecución-paso-a-paso)
  - [A. Modo demo, la ruta más rápida](#a-modo-demo-la-ruta-más-rápida)
  - [B. Versión de producción de la demo](#b-versión-de-producción-de-la-demo)
  - [C. Modo real con el backend](#c-modo-real-con-el-backend)
  - [D. Pruebas](#d-pruebas)
- [Cómo visualizar el sistema](#cómo-visualizar-el-sistema)
  - [Usuarios demo](#usuarios-demo)
  - [Qué ve cada rol al ingresar](#qué-ve-cada-rol-al-ingresar)
- [Guía de uso paso a paso](#guía-de-uso-paso-a-paso)
  - [Inicio de sesión](#inicio-de-sesión)
  - [Panel general](#panel-general)
  - [Inventario por lote](#inventario-por-lote)
  - [Pronósticos](#pronósticos)
  - [Reposición](#reposición)
  - [Alertas](#alertas)
  - [Auditoría ML](#auditoría-ml)
- [Flujos de trabajo de ejemplo](#flujos-de-trabajo-de-ejemplo)
- [Solución de problemas](#solución-de-problemas)
- [Arquitectura en breve](#arquitectura-en-breve)
  - [Estructura de carpetas](#estructura-de-carpetas)
  - [Modo demo fail-closed](#modo-demo-fail-closed)
- [Contrato de API](#contrato-de-api)
- [Estado del proyecto y limitaciones](#estado-del-proyecto-y-limitaciones)
  - [Qué funciona hoy](#qué-funciona-hoy)
  - [Limitaciones conocidas](#limitaciones-conocidas)
  - [Hoja de ruta](#hoja-de-ruta)
  - [Créditos](#créditos)
- [Glosario](#glosario)

## Qué problema resuelve

En un almacén de perecederos, pedir de más genera mermas por vencimiento; pedir de menos genera quiebres de stock y ventas perdidas. Las reglas de reposición basadas solo en promedios o en umbrales fijos no distinguen esos dos costos ni se adaptan a una demanda que cambia por semana, por temporada y por promoción.

FríoPredict combina un pronóstico de demanda con Machine Learning y una política de reposición de costos asimétricos. El sistema calcula el punto de reorden (ROP; ver [Glosario](#glosario)), el stock de seguridad (SS) y la cantidad sugerida por SKU. También considera el lote y su fecha de vencimiento con lógica FEFO, y genera alertas de vencimiento y de stock bajo. La auditoría deja trazabilidad de las métricas del modelo y de las inferencias.

La interfaz está pensada para que un operador registre lotes, un analista revise pronósticos, un jefe de almacén apruebe reposiciones y un administrador audite el modelo. **Las cifras del modo demo son simuladas**: sirven para evaluar los flujos y la experiencia de uso, no para afirmar resultados productivos.

### Indicadores que el sistema busca mejorar

| Indicador | Qué mide |
| --- | --- |
| Fill Rate | Porcentaje de la demanda o de los pedidos que se atiende con stock disponible. Cuanto más alto, mejor nivel de servicio. |
| Tasa de merma | Porcentaje de unidades perdidas por vencimiento, daño o descarte sobre el volumen gestionado. Cuanto más baja, mejor. |
| Costo de merma | Valor en soles de los productos vencidos o descartados en un periodo. Cuanto más bajo, mejor. |
| Quiebre de stock | Porcentaje de solicitudes o SKU que no se pudieron atender por falta de stock. Cuanto más bajo, mejor. |
| Rotación | Veces que el inventario se renueva o se vende en un periodo. Una rotación sana reduce capital inmovilizado. |
| Ocupación | Porcentaje de la capacidad frigorífica utilizada. Una ocupación muy alta bloquea recepciones; una muy baja desaprovecha energía y espacio. |

### Quién lo usa

| Rol | Qué hace en el sistema |
| --- | --- |
| Administrador | Acceso completo. Revisa todas las pantallas, aprueba reposiciones y es el único que puede reentrenar el modelo. |
| Jefe de Almacén | Supervisa inventario, pronósticos, reposición, alertas y auditoría. Aprueba órdenes de compra, pero no registra lotes ni ejecuta inferencias. |
| Analista de Compras | Registra lotes, ejecuta pronósticos, revisa sugerencias de reposición, atiende alertas y consulta auditoría. No aprueba órdenes. |
| Operador de Cámara | Registra lotes, consulta inventario y atiende alertas. No ve pronósticos, reposición ni auditoría. |

Los permisos de la interfaz son de experiencia de usuario. La autorización real de cada endpoint debe hacerla el backend.

### Estado actual, sin adornos

- El frontend está completo en **modo demo**: las seis pantallas cargan datos simulados, se pueden registrar lotes, resolver alertas, aprobar reposiciones y simular un reentrenamiento.
- El backend está en **F1**: scaffolding, PostgreSQL, autenticación JWT, RBAC, errores uniformes, rate limit, seed y salud. Los endpoints de inventario, pronóstico, reposición, alertas y auditoría todavía no existen.
- En **modo real**, el backend F1 ya implementa el inicio de sesión (`POST /auth/login`). El frontend lo consume; después del login, las pantallas de datos muestran un error visible con opción de reintentar porque sus endpoints aún no están implementados. Eso es el estado esperado de F1, no un fallo del frontend.
- Las métricas, los gráficos y las recomendaciones del modo demo son **supuestos de trabajo**. No son resultados medidos en Rico Alimentos S.A.C.

## Vista rápida

1. **Inicio de sesión.** Acceso con correo y contraseña; en modo demo se ofrecen cuatro perfiles.

   ![Inicio de sesión](shots/01-login.png)

2. **Panel general.** KPIs, demanda contra pronóstico, lotes críticos, tendencia semanal y composición del stock.

   ![Panel general](shots/02-dashboard.png)

3. **Inventario por lote.** Trazabilidad, semáforo de vencimiento, filtros y registro de lotes.

   ![Inventario por lote](shots/03-inventario.png)

4. **Pronósticos.** Selección de SKU, horizonte de 7 o 14 días, métricas y gráfico con intervalo de confianza.

   ![Pronósticos](shots/04-pronosticos.png)

5. **Reposición.** Órdenes sugeridas con ROP, stock de seguridad, CSL y aprobación.

   ![Reposición](shots/05-reposicion.png)

6. **Alertas.** Vencimientos y stock bajo, con acciones para atender y configurar umbrales.

   ![Alertas](shots/06-alertas.png)

7. **Auditoría ML.** Comparación de modelos, métricas, deriva, bitácora de inferencias y reentrenamiento.

   ![Auditoría ML](shots/07-auditoria.png)

8. **Panel general en móvil.** La navegación se convierte en un menú lateral desplegable.

   ![Panel general en móvil](shots/08-mobile-dashboard.png)

9. **Inventario en móvil.** Tabla desplazable y acciones principales adaptadas a pantallas pequeñas.

   ![Inventario en móvil](shots/09-mobile-inventario.png)

## Requisitos previos

| Componente | Versión mínima | Cómo comprobarlo |
| --- | --- | --- |
| Git | 2.x | `git --version` |
| Node.js | 18 | `node -v`. Vite 5 declara `^18.0.0 \|\| >=20.0.0`. Probado con 24.15.0. |
| npm | 9 | `npm -v`. Probado con 12.0.1. |
| Navegador | Chrome o Edge actualizado | Es la combinación probada. No se ha probado en otros navegadores. |
| Python | 3.11 (probado con 3.12) | Solo para el modo real. `python --version`. |
| Docker Desktop | Con Docker Compose v2 | Solo para el modo real. `docker compose version`. |
| PostgreSQL | 15 | Lo levanta `docker-compose.yml` del backend; no hace falta instalarlo aparte. |

No necesitas Python ni Docker para el modo demo. Solo Git, Node.js y npm.

## Ejecución paso a paso

Hay cuatro rutas. La A es la más rápida y sirve para revisar toda la interfaz. La B compila la demo para servirla como archivos estáticos. La C conecta el frontend con el backend real y hoy solo permite probar autenticación y salud. La D ejecuta las pruebas automáticas.

### A. Modo demo, la ruta más rápida

1. Clona el repositorio y entra a la carpeta.

   Windows (PowerShell):

   ```powershell
   git clone https://github.com/jackutp/ML-inventory.git
   cd ML-inventory
   ```

   macOS/Linux:

   ```bash
   git clone https://github.com/jackutp/ML-inventory.git
   cd ML-inventory
   ```

   Al terminar debe existir la carpeta `ML-inventory` con `package.json`.

2. Instala las dependencias.

   ```powershell
   npm install
   ```

   En macOS/Linux el comando es el mismo. Debe terminar sin errores y crear la carpeta `node_modules/`.

3. Arranca el servidor de desarrollo.

   ```powershell
   npm run dev
   ```

   Debe aparecer `VITE v5.x ready` y `Local: http://localhost:5173/`. El navegador se abre solo porque `vite.config.js` define `server.open: true`.

4. Abre la aplicación.

   Si el navegador no se abrió, visita <http://localhost:5173>. La primera pantalla es el inicio de sesión.

5. Inicia sesión con un perfil demo.

   En modo demo se muestran cuatro perfiles. Al elegir uno se autocompletan el correo y la contraseña `demo1234`. También puedes escribir el correo y cualquier contraseña de 4 o más caracteres.

   | Perfil | Correo |
   | --- | --- |
   | Administrador | `admin@ricoalimentos.pe` |
   | Jefe de Almacén | `jefe.almacen@ricoalimentos.pe` |
   | Analista de Compras | `compras@ricoalimentos.pe` |
   | Operador de Cámara | `camara@ricoalimentos.pe` |

   Pulsa **Ingresar como [perfil]**. Debe aparecer el **Panel general** con el saludo, los seis KPI y el menú lateral filtrado según el rol.

6. Detén el servidor con `Ctrl+C` cuando termines.

**Qué debe verse al final:** el Panel general con datos simulados, el aviso **Modo demo** en la barra superior y el menú lateral con las secciones permitidas para el rol elegido.

### B. Versión de producción de la demo

1. Compila la demo.

   ```powershell
   npm run build:demo
   ```

   Debe crearse la carpeta `dist/` con `index.html`, los archivos de `assets/` y un chunk `mockApi-*.js`. Ese chunk contiene los datos simulados y solo se incluye en las compilaciones de demo.

2. Previsualiza la compilación.

   ```powershell
   npm run preview
   ```

   Debe aparecer `Local: http://localhost:4173/`.

3. Abre <http://localhost:4173> y repite el inicio de sesión del paso A5.

**Qué debe verse al final:** la misma aplicación, servida como archivos estáticos, con el modo demo activo.

### C. Modo real con el backend

El backend está en F1. Hoy están implementados la autenticación (`POST /auth/login`, `GET /auth/me`) y la salud (`GET /health`). Los endpoints de datos llegarán en fases posteriores. Por eso, en modo real se espera que el login funcione, pero las pantallas de datos muestran un error de carga con botón **Reintentar**.

Verificación pendiente: el stack completo no se ejecutó en esta revisión porque el daemon de Docker estaba detenido. El comportamiento descrito se deduce del contrato del backend F1 y del manejo de errores del frontend; no se comprobó con una sesión real de extremo a extremo.

1. Clona el backend y entra a su carpeta.

   ```powershell
   git clone https://github.com/jackutp/ML_Backend.git
   cd ML_Backend
   ```

2. Copia el archivo de variables y edítalo.

   Windows (PowerShell):

   ```powershell
   Copy-Item .env.example .env
   notepad .env
   ```

   macOS/Linux:

   ```bash
   cp .env.example .env
   nano .env
   ```

   Define al menos estos valores. No uses las claves de ejemplo en producción.

   ```env
   APP_ENV=development
   JWT_SECRET=cambia-esta-cadena-por-una-larga-y-aleatoria
   SEED_ADMIN_PASSWORD=cambia-esta-clave-admin
   SEED_WAREHOUSE_PASSWORD=cambia-esta-clave-jefe
   SEED_BUYER_PASSWORD=cambia-esta-clave-compras
   SEED_OPERATOR_PASSWORD=cambia-esta-clave-camara
   CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
   ```

   Si dejas una contraseña del seed vacía, el seed genera una aleatoria y la imprime una sola vez en la salida. Cópiala en ese momento.

3. Levanta PostgreSQL con Docker Compose.

   ```powershell
   docker compose up -d db
   docker compose ps
   ```

   Debe aparecer el contenedor `frio-db` con estado `healthy`. Si Docker no responde, abre Docker Desktop y espera a que el daemon termine de iniciar.

4. Crea el entorno virtual e instala las dependencias del backend.

   Windows (PowerShell):

   ```powershell
   python -m venv backend/.venv
   backend\.venv\Scripts\python -m pip install -e "backend[dev]"
   ```

   macOS/Linux:

   ```bash
   python3 -m venv backend/.venv
   backend/.venv/bin/python -m pip install -e "backend[dev]"
   ```

   Debe terminar con la instalación de FastAPI, SQLAlchemy, Alembic y las dependencias de desarrollo.

5. Aplica las migraciones y siembra los usuarios.

   Windows (PowerShell):

   ```powershell
   cd backend
   .\.venv\Scripts\alembic upgrade head
   .\.venv\Scripts\python -m app.seed
   ```

   macOS/Linux:

   ```bash
   cd backend
   .venv/bin/alembic upgrade head
   .venv/bin/python -m app.seed
   ```

   Debe aplicar las migraciones sin errores y crear los cuatro usuarios con los correos del frontend. Si definiste las contraseñas del seed, usa esas.

6. Arranca la API y déjala en una terminal aparte.

   Windows (PowerShell):

   ```powershell
   .\.venv\Scripts\uvicorn app.main:app --reload
   ```

   macOS/Linux:

   ```bash
   .venv/bin/uvicorn app.main:app --reload
   ```

   Debe aparecer `Uvicorn running on http://127.0.0.1:8000`. La documentación interactiva queda en <http://localhost:8000/docs>.

7. Verifica la salud de la API.

   Windows (PowerShell):

   ```powershell
   Invoke-RestMethod http://localhost:8000/health
   ```

   macOS/Linux:

   ```bash
   curl http://localhost:8000/health
   ```

   Debe responder un JSON con `status: "ok"` y `database: "ok"`. Si `database` es `"error"`, revisa que `frio-db` esté healthy y que `DATABASE_URL` apunte a `localhost:5432`.

8. Configura el frontend para consumir la API real.

   Abre otra terminal en la carpeta del frontend y crea `.env.local` (no se versiona):

   ```env
   VITE_USE_MOCK=false
   VITE_API_URL=http://localhost:8000/api/v1
   ```

   Arranca el frontend con el modo `real`:

   ```powershell
   npm run dev -- --mode real
   ```

   **Importante:** en Vite, `.env.development` se carga después de `.env.local` y tiene prioridad. Si ejecutas `npm run dev` sin `--mode real`, el `VITE_USE_MOCK=true` de `.env.development` gana y la aplicación sigue en modo demo. El modo `real` no tiene archivo propio, así que se usa `.env.local`.

9. Abre <http://localhost:5173> e inicia sesión con un correo del seed y la contraseña que definiste.

   No verás los perfiles demo porque la API real no los devuelve. Si el login es correcto, entrarás al Panel general. Como los endpoints de datos aún no existen, verás **No se pudo cargar la información** con el botón **Reintentar**. Eso confirma que la autenticación real funciona y que el resto del contrato está pendiente.

| Función en modo real | Estado hoy |
| --- | --- |
| `POST /auth/login` | Implementado. Devuelve token JWT y usuario con permisos. |
| `GET /auth/me` | Implementado. Devuelve el usuario autenticado. |
| `GET /health` | Implementado. Comprueba API y base de datos. |
| `GET /dashboard` | Pendiente. La pantalla muestra error y reintento. |
| `GET /inventory/skus` | Pendiente. La pantalla muestra error y reintento. |
| `POST /inventory/lots` | Pendiente. |
| `POST /forecasting/predict` | Pendiente. |
| `GET /ml/model` | Pendiente. |
| `GET /orders/suggestions` | Pendiente. |
| `POST /orders/suggestions/approve` | Pendiente. |
| `GET /alerts` | Pendiente. |
| `POST /alerts/{id}/resolve` | Pendiente. |
| `GET /audit` | Pendiente. |
| `POST /ml/retrain` | Pendiente. |

Para volver al modo demo, detén el servidor, elimina `.env.local` y ejecuta `npm run dev` sin el flag `--mode`.

### D. Pruebas

1. Ejecuta la suite.

   ```powershell
   npm test
   ```

2. Lee el resumen.

   El resultado verificado en este repositorio es:

   ```text
   Test Files  6 passed (6)
        Tests  49 passed (49)
   ```

3. Para desarrollo con recarga automática de pruebas:

   ```powershell
   npm run test:watch
   ```

| Archivo | Qué cubre |
| --- | --- |
| `src/lib/dates.test.js` | Fechas de calendario, zona America/Lima, cambios de mes, años bisiestos y varias zonas horarias del equipo. |
| `src/lib/inventory.test.js` | Semáforo de vencimiento, derivación de `daysLeft` y resúmenes de reposición y stock por categoría. |
| `src/config/env.test.js` | Modo demo fail-closed: solo `VITE_USE_MOCK=true` activa el mock; en producción exige `VITE_API_URL`. |
| `src/services/api.test.js` | Contrato del modo demo, login, inventario, creación de lotes, alertas y forma de las respuestas. |
| `src/architecture.test.js` | Ninguna página importa datos simulados; el mock se carga con importación dinámica; las páginas no usan `toISOString()` para "hoy". |
| `src/pages/pages.smoke.test.jsx` | Render de las seis páginas con datos, estado compartido de alertas, restricciones del rol Operador y perfiles demo. |

Las pruebas usan `VITE_USE_MOCK=true` y fijan `TZ=Asia/Tokyo` para detectar dependencias de la zona horaria del equipo. No hay pruebas E2E contra el backend real.

## Cómo visualizar el sistema

| Entorno | URL |
| --- | --- |
| Desarrollo en modo demo | <http://localhost:5173> |
| Previsualización de la demo compilada | <http://localhost:4173> |
| API real | <http://localhost:8000> |
| Documentación interactiva de la API | <http://localhost:8000/docs> |
| Salud de la API | <http://localhost:8000/health> |

**Navegador recomendado:** Chrome o Edge actualizado. No se ha probado en otros navegadores. La interfaz es responsive: en pantallas pequeñas el menú lateral se abre con el botón de menú y las tablas se desplazan horizontalmente.

**Vista móvil:** usa el modo dispositivo de las herramientas de desarrollo del navegador. Para probar en un teléfono conectado a la misma red Wi-Fi, arranca con `npm run dev -- --host` y abre la URL de red que muestra Vite. En modo real, agrega ese origen a `CORS_ORIGINS` del backend.

### Usuarios demo

| Perfil | Correo | Contraseña |
| --- | --- | --- |
| Administrador | `admin@ricoalimentos.pe` | `demo1234` (o cualquier contraseña de 4 o más caracteres) |
| Jefe de Almacén | `jefe.almacen@ricoalimentos.pe` | `demo1234` (o cualquier contraseña de 4 o más caracteres) |
| Analista de Compras | `compras@ricoalimentos.pe` | `demo1234` (o cualquier contraseña de 4 o más caracteres) |
| Operador de Cámara | `camara@ricoalimentos.pe` | `demo1234` (o cualquier contraseña de 4 o más caracteres) |

En modo demo, un correo que no sea uno de los cuatro se rechaza con **Credenciales inválidas**. Ya no se acepta un correo desconocido como Administrador.

### Qué ve cada rol al ingresar

| Rol | Panel general | Inventario | Pronósticos | Reposición | Alertas | Auditoría ML |
| --- | --- | --- | --- | --- | --- | --- |
| Administrador | Sí | Sí | Sí | Sí | Sí | Sí |
| Jefe de Almacén | Sí | Sí | Sí | Sí | Sí | Sí |
| Analista de Compras | Sí | Sí | Sí | Sí | Sí | Sí |
| Operador de Cámara | Sí | Sí | No | No | Sí | No |

Las pantallas visibles no son lo único que cambia. Las acciones también dependen del rol:

| Acción | Administrador | Jefe de Almacén | Analista de Compras | Operador de Cámara |
| --- | --- | --- | --- | --- |
| Registrar lote | Sí | No | Sí | Sí |
| Ejecutar pronóstico | Sí | No | Sí | No |
| Aprobar reposición | Sí | Sí | No | No |
| Marcar alerta como atendida | Sí | Sí | Sí | Sí |
| Reentrenar modelo | Sí | No | No | No |

## Guía de uso paso a paso

Cada sección indica el objetivo, quién puede entrar, los pasos, el resultado esperado y un consejo. Las capturas corresponden al modo demo. Si una acción no persiste, se indica expresamente.

### Inicio de sesión

**Objetivo:** entrar al sistema y cargar el menú y los permisos del rol.

**Quién puede entrar:** todos los perfiles.

**Pasos:**

1. Abre <http://localhost:5173>. Si ya hay una sesión guardada, la aplicación te lleva al panel.
2. En modo demo, elige uno de los cuatro perfiles de la columna izquierda del formulario. Se autocompletan el correo y la contraseña.
3. Si prefieres escribir, ingresa uno de los correos de la tabla de usuarios demo y una contraseña de 4 o más caracteres.
4. Pulsa **Ingresar como [perfil]**.

**Resultado esperado:** se abre el Panel general con el saludo al usuario, los seis KPI y el menú lateral filtrado. En la barra superior aparece el aviso **Modo demo**.

**Consejo:** para ver las restricciones de permisos, cierra sesión con el icono de salida de la barra lateral e ingresa como **Operador de Cámara**. El menú solo mostrará Panel general, Inventario y Alertas.

![Inicio de sesión](shots/01-login.png)

### Panel general

**Objetivo:** tener una visión operativa del almacén: nivel de servicio, mermas, ocupación, lotes críticos y reposición pendiente.

**Quién puede entrar:** los cuatro roles, porque todos tienen el permiso `dashboard`.

**Pasos:**

1. Inicia sesión. La aplicación abre el Panel general en la ruta `/`.
2. Revisa el banner superior de lotes críticos. Si hay lotes con menos de 7 días, aparece el número y los dos primeros productos en riesgo.
3. Revisa las seis tarjetas de KPI: Fill Rate, tasa de merma, costo por mermas, rotación, ocupación frigorífica y tasa de quiebre.
4. En el gráfico **Demanda real vs. pronóstico**, cambia el SKU con el selector de la esquina superior derecha.
5. Revisa **Lotes críticos**, **Impacto operativo semanal** y **Composición del stock**.
6. Usa los accesos rápidos: **Revisar lotes**, **Gestionar inventario**, **Ver reposición** o **Gestionar alertas**, según el rol.

**Resultado esperado:** el panel muestra la fecha de actualización, los KPI y los gráficos. El Operador de Cámara ve el mensaje **Pronósticos no disponibles para tu rol** en lugar del gráfico de pronóstico y no ve la tabla de reposición sugerida.

**Consejo:** el selector de SKU del panel cambia el pronóstico de ese gráfico, pero no modifica la configuración global. Para ejecutar una inferencia completa, entra a Pronósticos.

![Panel general](shots/02-dashboard.png)

### Inventario por lote

**Objetivo:** consultar la trazabilidad de cada lote, priorizar la rotación por vencimiento y registrar ingresos.

**Quién puede entrar:** Administrador, Jefe de Almacén, Analista de Compras y Operador de Cámara. Registrar lotes está disponible para Administrador, Analista y Operador; el Jefe de Almacén solo consulta.

**Pasos:**

1. En el menú lateral, elige **Inventario por lote** (`/inventario`).
2. Revisa las tarjetas de resumen: lotes activos, unidades en stock, valor a costo y lotes críticos.
3. Filtra la tabla por texto (producto, SKU, lote o ubicación), por categoría y por estado de vencimiento. Usa **Limpiar** para restablecer.
4. Pulsa una fila para abrir el detalle del lote. Revisa categoría, ubicación, stock actual, cantidad inicial, fechas, temperatura y porcentaje disponible.
5. En el detalle, **Programar rotación** solo muestra un aviso de confirmación; no guarda una programación real.
6. Para registrar un lote, pulsa **Registrar lote**. Si el botón está deshabilitado, tu rol no tiene `inventory:write`.
7. Completa el formulario: producto/SKU, código de lote, cantidad inicial, fecha de producción, fecha de vencimiento, ubicación frigorífica y temperatura de cámara.
8. Pulsa **Registrar lote**. El lote aparece al inicio de la tabla y se muestra un aviso de éxito.

**Validaciones del formulario:**

| Regla | Comportamiento |
| --- | --- |
| Código obligatorio | Sin código no se registra el lote. |
| Código único por SKU | La capa de servicios del modo demo rechaza un código repetido para el mismo SKU. En modo real, el backend debe imponer la misma regla. |
| Cantidad entera | Debe ser un número entero mayor que cero. No se aceptan decimales, cero ni negativos. |
| Fechas válidas | Producción y vencimiento deben ser fechas ISO reales (`YYYY-MM-DD`); se rechazan vacíos y fechas imposibles como `2026-02-31`. |
| Producción no futura | La fecha de producción no puede ser posterior a hoy en America/Lima. |
| Vencimiento posterior | La fecha de vencimiento debe ser estrictamente posterior a la de producción. |
| Lote no vencido | Si el lote ya venció, no se acepta como stock disponible. |
| Temperatura numérica | La temperatura de cámara debe ser un número válido. |

**Resultado esperado:** el lote nuevo aparece en la tabla con su código, cantidades, ubicación, temperatura y estado calculado. El estado se deriva de la fecha de vencimiento: **Crítico** hasta 7 días, **Por vencer** de 8 a 14 días y **Óptimo** con más de 14 días.

**Consejo:** para ver un lote en estado crítico, usa una fecha de vencimiento dentro de los próximos 7 días. El formulario propone 15 días por defecto, que corresponde a un lote óptimo. El lote nuevo se mantiene en memoria durante la sesión; al recargar la página vuelve el conjunto de datos de demostración.

![Inventario por lote](shots/03-inventario.png)

Captura pendiente: detalle del lote (`shots/14-detalle-lote.png`).

Captura pendiente: modal **Registrar lote perecedero** (`shots/10-registrar-lote.png`).

### Pronósticos

**Objetivo:** proyectar la demanda de un SKU a 7 o 14 días y revisar la calidad del modelo.

**Quién puede entrar:** Administrador, Jefe de Almacén y Analista de Compras. Ejecutar una nueva inferencia está disponible para Administrador y Analista; el Jefe de Almacén puede consultar y exportar.

**Pasos:**

1. En el menú lateral, elige **Pronósticos** (`/pronosticos`).
2. En **SKU a proyectar**, selecciona el producto.
3. En **Horizonte**, elige **7 días** o **14 días**. La página vuelve a pedir el pronóstico automáticamente al cambiar el SKU o el horizonte.
4. Revisa las cinco tarjetas de métricas: WAPE, MAE, RMSE, MASE y R². Los valores son del modelo y del SKU seleccionado.
5. Revisa el gráfico de demanda histórica contra pronóstico y la banda de intervalo de confianza al 80 %.
6. Revisa **Resumen de la proyección**, **Detalle diario del pronóstico**, **Modelo seleccionado** y **Variables del modelo**.
7. Pulsa **Ejecutar pronóstico** para forzar una nueva inferencia y ver el aviso **Inferencia completada**. Si el botón está deshabilitado, tu rol no tiene `forecast:run`.
8. Pulsa **Exportar** para descargar el CSV con fecha, pronóstico y límites inferior y superior.

**Resultado esperado:** el gráfico y la tabla cambian con el SKU y el horizonte. El resumen muestra la demanda total proyectada y el promedio diario. La exportación descarga un archivo `pronostico-[SKU]-[días]d.csv`.

**Consejo:** el Jefe de Almacén puede revisar y exportar el pronóstico, pero no ejecutarlo. Si necesitas una nueva inferencia y no tienes el permiso, pídesela al Analista o al Administrador.

![Pronósticos](shots/04-pronosticos.png)

### Reposición

**Objetivo:** revisar las órdenes sugeridas por la política de reposición y aprobar las que correspondan.

**Quién puede entrar:** Administrador, Jefe de Almacén y Analista de Compras. Aprobar está disponible para Administrador y Jefe de Almacén; el Analista solo consulta y exporta.

**Pasos:**

1. En el menú lateral, elige **Reposición** (`/reposicion`).
2. Revisa las tarjetas: SKU bajo ROP, unidades sugeridas, inversión estimada y CSL promedio.
3. Revisa la política: revisión semanal, lead time de 2 días, periodo de protección de 9 días e intervalo normal al 80 %.
4. En la tabla **Órdenes sugeridas**, marca o desmarca órdenes con las casillas. La casilla del encabezado selecciona todas las pendientes.
5. Revisa la columna **Estado**: Pendiente, Seleccionada o Aprobada.
6. Pulsa **Aprobar (n)** o **Registrar órdenes de compra**. Si el botón está deshabilitado, tu rol no tiene `orders:approve` o no hay órdenes seleccionadas.
7. En el modal, revisa el resumen de productos, cantidades y costo total.
8. Pulsa **Confirmar aprobación**.

**Resultado esperado:** las órdenes seleccionadas quedan marcadas como **Aprobada**, se deshabilitan sus casillas y aparece un aviso con el número de órdenes y el monto. La aprobación se refleja en la pantalla actual; no se persiste al recargar.

**Consejo:** si no seleccionas nada, **Exportar** descarga todas las sugerencias. Si seleccionas algunas, exporta solo las seleccionadas. El Analista de Compras puede preparar la revisión, pero la aprobación queda en manos del Jefe de Almacén o del Administrador.

![Reposición](shots/05-reposicion.png)

Captura pendiente: modal **Aprobar órdenes de reposición** (`shots/11-aprobar-reposicion.png`).

### Alertas

**Objetivo:** atender los vencimientos próximos y el stock bajo el punto de reposición.

**Quién puede entrar:** los cuatro roles, porque todos tienen el permiso `alerts`.

**Pasos:**

1. En el menú lateral, elige **Alertas** (`/alertas`). El contador rojo junto a **Alertas** muestra las alertas críticas activas.
2. Revisa las tarjetas: alertas activas, críticas, preventivas y stock bajo ROP.
3. Usa las pestañas **Todas**, **Críticas**, **Preventivas** y **Stock bajo** para filtrar.
4. En cada tarjeta, revisa el título, la severidad, el producto, el lote, el detalle, la ubicación, la fecha y los días restantes.
5. Pulsa **Marcar atendida** para resolver una alerta. La alerta desaparece de la lista y se actualizan el contador de la barra lateral y las alertas recientes de la barra superior.
6. Usa **Gestionar lote** para ir a Inventario o **Ver reposición** para ir a Reposición, según el tipo de alerta.
7. Pulsa **Umbrales** para abrir la configuración de días críticos, días preventivos y CSL objetivo.
8. Ajusta los valores y pulsa **Guardar configuración**. Se muestra un aviso, pero los umbrales no se aplican a las reglas ni se persisten; es una configuración visual pendiente de backend.
9. Pulsa **Exportar** para descargar el CSV de alertas activas.

**Resultado esperado:** al resolver una alerta, desaparece de la lista y el contador crítico baja. Si no quedan alertas en una pestaña, se muestra un estado vacío con el mensaje **Sin alertas en esta categoría**.

**Consejo:** resuelve primero las alertas críticas de vencimiento. Si el problema es de stock, el botón **Ver reposición** te lleva a la pantalla donde se aprueba la compra.

![Alertas](shots/06-alertas.png)

Captura pendiente: modal **Configurar umbrales de alerta** (`shots/12-umbrales-alertas.png`).

### Auditoría ML

**Objetivo:** revisar el desempeño del modelo, comparar algoritmos, consultar la bitácora de inferencias y ejecutar un reentrenamiento.

**Quién puede entrar:** Administrador, Jefe de Almacén y Analista de Compras. Reentrenar está reservado al Administrador.

**Pasos:**

1. En el menú lateral, elige **Auditoría ML** (`/auditoria`).
2. Revisa las tarjetas de disponibilidad, latencia p95, tasa de éxito y peticiones de hoy.
3. Revisa la tabla **Comparación de modelos**: modelo, tipo, WAPE, MAE, RMSE, MASE y R². El modelo seleccionado se marca con **Mejor** y con un icono de confirmación.
4. Revisa **Modelo en producción**, el WAPE actual contra el umbral de 12 %, la tarjeta **Calidad del software** (si la API la devuelve) y la **Deriva de concepto** semanal.
5. Revisa la **Prueba de deriva KS** y la **Bitácora de inferencia**.
6. Pulsa **Exportar métricas** para descargar el CSV de la comparación de modelos.
7. Si eres Administrador, pulsa **Reentrenar modelo** o **Ejecutar ahora**.
8. En el modal, revisa la versión actual y los registros disponibles. Pulsa **Iniciar reentrenamiento**.

**Resultado esperado:** en modo demo, el reentrenamiento tarda unos segundos, actualiza la versión a `xgb-perishable-v1.4.3`, cambia la fecha de último entrenamiento y agrega una entrada a la bitácora. No se persiste al recargar. En modo real, la acción depende de `POST /ml/retrain`, que aún no existe.

**Consejo:** la tarjeta **Calidad del software** solo aparece si la respuesta de `/audit` incluye `quality`. En modo demo se muestran valores simulados; no los cites como resultados del proyecto. El botón de reentrenamiento está deshabilitado para cualquier rol que no sea Administrador.

![Auditoría ML](shots/07-auditoria.png)

Captura pendiente: modal **Reentrenar modelo predictivo** (`shots/13-reentrenar-modelo.png`).

## Flujos de trabajo de ejemplo

### Flujo 1: el operador registra un lote y el jefe atiende una alerta y aprueba reposición

1. Inicia sesión como **Operador de Cámara**.
2. Entra a **Inventario por lote** y pulsa **Registrar lote**.
3. Elige un SKU, escribe un código nuevo (por ejemplo, `LT-DEMO-01`), una cantidad entera y una fecha de vencimiento dentro de los próximos 5 días. Usa la fecha de hoy como producción y una ubicación frigorífica.
4. Pulsa **Registrar lote**. El lote aparece en la tabla con estado **Crítico**.
5. Cierra sesión e ingresa como **Jefe de Almacén**.
6. Entra a **Alertas**. Atiende una alerta crítica existente con **Marcar atendida**.
7. Entra a **Reposición**, selecciona una o más órdenes y pulsa **Aprobar**.
8. En el modal, pulsa **Confirmar aprobación**.

**Resultado esperado:** el operador deja evidencia del ingreso del lote; el jefe reduce el contador de alertas y registra la reposición.

**Nota de alcance:** en el modo demo, el lote nuevo se ve en Inventario con su semáforo, pero la lista de Alertas se genera con los lotes de demostración. La creación automática de una alerta para un lote nuevo es una integración pendiente con el backend. Por eso, en el paso 6 se atiende una alerta existente.

### Flujo 2: el analista revisa, ejecuta y exporta un pronóstico

1. Inicia sesión como **Analista de Compras**.
2. Entra a **Pronósticos**.
3. Selecciona un SKU, por ejemplo `EMB-001`.
4. Elige el horizonte de **7 días**.
5. Revisa el gráfico y las métricas.
6. Pulsa **Ejecutar pronóstico** y espera el aviso **Inferencia completada**.
7. Pulsa **Exportar**.
8. Abre el archivo `pronostico-EMB-001-7d.csv` y comprueba que tenga las columnas Fecha, Pronóstico (unid.), Límite inferior y Límite superior.

**Resultado esperado:** el analista obtiene una proyección de 7 días y un archivo CSV listo para compartir con Compras.

### Flujo 3: el administrador audita el modelo y simula un reentrenamiento

1. Inicia sesión como **Administrador**.
2. Entra a **Auditoría ML**.
3. Revisa la comparación de modelos y la bitácora de inferencia.
4. Pulsa **Exportar métricas** y abre `auditoria-modelos.csv`.
5. Pulsa **Reentrenar modelo**.
6. En el modal, pulsa **Iniciar reentrenamiento**.
7. Espera el aviso **Reentrenamiento completado** y verifica que la versión cambió a `xgb-perishable-v1.4.3` en modo demo.

**Resultado esperado:** el administrador obtiene el CSV de métricas y ve el cambio de versión en la pantalla. En modo demo, el cambio es simulado y no se guarda al recargar. En modo real, la operación quedará disponible cuando el backend implemente `POST /ml/retrain`.

## Solución de problemas

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| El puerto 5173 está ocupado o Vite abre en 5174. | Otro servidor de Vite o un proceso Node quedó ejecutándose. | Detén el proceso anterior con `Ctrl+C`. En Windows puedes revisar con `Get-NetTCPConnection -LocalPort 5173`; en macOS/Linux, con `lsof -i :5173`. Si Vite usa 5174 en modo real, agrega `http://localhost:5174` a `CORS_ORIGINS` o libera el 5173. |
| La compilación real muestra una pantalla en blanco y la consola dice `VITE_API_URL no está definida`. | `npm run build` se ejecutó sin `VITE_API_URL`. El build termina, pero la aplicación falla al iniciar. | Define `VITE_API_URL` en `.env.local` o `.env` y vuelve a compilar. No uses `npm run build:demo` si quieres consumir la API real. |
| Al iniciar sesión aparece **Credenciales inválidas** o un 401. | En demo, el correo no es uno de los cuatro perfiles o la contraseña tiene menos de 4 caracteres. En real, el usuario no existe, la contraseña no coincide o el seed no se ejecutó. | Usa uno de los correos demo de este README. En real, revisa la salida de `python -m app.seed` y las variables `SEED_*_PASSWORD`. |
| El navegador bloquea las peticiones con un error de CORS. | El origen del frontend no está en `CORS_ORIGINS` del backend, o Vite está usando otro puerto. | Agrega el origen exacto (por ejemplo, `http://localhost:5173`) a `CORS_ORIGINS` en `.env` del backend y reinicia Uvicorn. |
| El login responde 429 o **Demasiados intentos**. | El backend limita a 5 fallos en 60 segundos y bloquea 300 segundos. | Espera 5 minutos y vuelve a intentar. En desarrollo puedes ajustar `LOGIN_MAX_ATTEMPTS`, `LOGIN_WINDOW_SECONDS` y `LOGIN_LOCKOUT_SECONDS`, y reiniciar la API. |
| `docker compose up -d db` falla con **cannot connect to the Docker daemon**. | Docker Desktop está cerrado o el daemon no terminó de iniciar. | Abre Docker Desktop, espera a que indique que está en ejecución, comprueba con `docker info` y repite el comando. |
| Una fecha aparece un día antes o un día después. | Se está tratando una fecha de calendario como un instante, o se usa la zona horaria del navegador en lugar de America/Lima. | Envía `production`, `expiry` y `labels` como `YYYY-MM-DD`. No uses `toISOString().slice(0, 10)` para calcular "hoy"; usa `todayLocal()` del frontend y `APP_TIMEZONE=America/Lima` en el backend. |
| El puerto 5432 está ocupado y PostgreSQL no arranca. | Hay un PostgreSQL local u otro contenedor usando el puerto. | Detén el servicio local (`Stop-Service postgresql*` en Windows o `sudo systemctl stop postgresql` en Linux) o cambia el mapeo a `5433:5432` en `docker-compose.yml` y actualiza `DATABASE_URL` a `localhost:5433`. |
| En modo real, después del login aparece **No se pudo cargar la información** o un 404. | Los endpoints de datos todavía no existen en el backend F1. | Verifica `GET /health`, revisa el estado del backend y usa el modo demo para revisar la interfaz. No es un error de credenciales. |
| El menú lateral no muestra Pronósticos, Reposición o Auditoría. | El rol no tiene esos permisos. | Es el comportamiento esperado. Ingresa como Administrador, Jefe de Almacén o Analista para ver esas pantallas. |
| `npm install` informa vulnerabilidades en dependencias de desarrollo. | Avisos de `npm audit` sobre el árbol de desarrollo. | Revisa con `npm audit` y actualiza antes de un despliegue real. No impide ejecutar la demo. |

## Arquitectura en breve

```text
Navegador (React 18 + Vite 5)
  │
  ├─ pages/ y components/        pantallas, tablas, gráficos y modales
  ├─ context/                    AuthContext, AlertsContext, ToastContext
  ├─ hooks/useResource.js        carga, error, reintento y cancelación lógica
  │
  └─ services/api.js             ÚNICO punto de acceso a datos
       ├─ VITE_USE_MOCK=true     import('./mock/mockApi')  (solo demo)
       └─ VITE_USE_MOCK=false    Axios → FastAPI /api/v1 → PostgreSQL 15
```

### Estructura de carpetas

```text
ML-inventory/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── .env.example              Plantilla de variables
├── .env.development          Solo `npm run dev`: modo demo
├── .env.demo                 Solo `npm run build:demo`
├── shots/                    Capturas de la interfaz
└── src/
    ├── main.jsx
    ├── App.jsx               Rutas y protección por permisos
    ├── components/
    │   ├── Layout.jsx
    │   ├── ProtectedRoute.jsx
    │   ├── Sidebar.jsx
    │   ├── Topbar.jsx
    │   ├── charts/           Gráficos con Chart.js
    │   └── ui/               Botones, tarjetas, modales, badges, estados
    ├── config/
    │   ├── env.js            USE_MOCK fail-closed y API_URL
    │   ├── domain.js         Categorías y semáforo de vencimiento
    │   └── permissions.js    Permisos por rol para la interfaz
    ├── context/
    │   ├── AuthContext.jsx
    │   ├── AlertsContext.jsx Estado compartido de alertas
    │   └── ToastContext.jsx
    ├── hooks/
    │   └── useResource.js    Carga con estados de carga, error y reintento
    ├── lib/
    │   ├── dates.js          Fechas independientes de la zona del navegador
    │   ├── format.js         Formato de números y soles
    │   ├── inventory.js      Derivados de inventario y resúmenes
    │   ├── errors.js         Mensajes de error legibles
    │   ├── charts.js         Estilos compartidos de Chart.js
    │   └── utils.js          Utilidades generales y CSV
    ├── pages/                Login, Panel, Inventario, Pronósticos, etc.
    ├── test/                 Configuración de Vitest y Testing Library
    └── services/
        ├── api.js            Único acceso a datos
        └── mock/             Datos y API simulada (solo builds de demo)
```

### Modo demo fail-closed

El modo demo solo se activa con el valor exacto `VITE_USE_MOCK=true`:

```js
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'
```

Cualquier otro valor, o no definir la variable, usa la API real. En una compilación de producción en modo real, si falta `VITE_API_URL`, la aplicación lanza un error visible en lugar de apuntar silenciosamente a `localhost`.

Los datos simulados viven en `src/services/mock/` y se cargan con `import('./mock/mockApi')` solo cuando el modo demo está activo. Una prueba de arquitectura verifica que ninguna página ni componente importe datos simulados directamente. En una compilación real, el chunk del mock no se incluye en el bundle.

El contrato completo de endpoints, con su estado actual en el backend, está en la sección [Contrato de API](#contrato-de-api).

## Contrato de API

El frontend espera el prefijo `/api/v1`. La tabla indica qué está implementado hoy en el backend F1 y qué falta.

| Método | Endpoint | Uso | Estado F1 |
| --- | --- | --- | --- |
| `POST` | `/auth/login` | Inicio de sesión; retorna `{ token, user }` con permisos. | Implementado |
| `GET` | `/auth/me` | Usuario autenticado. | Implementado |
| `GET` | `/health` | Salud de la API y de la base de datos. | Implementado |
| `GET` | `/dashboard` | KPIs y serie semanal: `{ kpis, weeklyKpis, updatedAt }`. | Pendiente |
| `GET` | `/inventory/skus` | Catálogo y lotes: `{ skus, lots }`. | Pendiente |
| `POST` | `/inventory/lots` | Registra un lote; retorna el lote creado. | Pendiente |
| `POST` | `/forecasting/predict` | Pronóstico por SKU y horizonte. | Pendiente |
| `GET` | `/ml/model` | Ficha del modelo: versión, entrenamiento, filas y comparación. | Pendiente |
| `GET` | `/orders/suggestions` | Sugerencias de reposición. | Pendiente |
| `POST` | `/orders/suggestions/approve` | Aprobación de órdenes. | Pendiente |
| `GET` | `/alerts` | Alertas activas de vencimiento y stock. | Pendiente |
| `POST` | `/alerts/{id}/resolve` | Marca una alerta como atendida. | Pendiente |
| `GET` | `/audit` | Modelo, servidor, inferencias, historial y calidad opcional. | Pendiente |
| `POST` | `/ml/retrain` | Reentrenamiento del modelo. | Pendiente |

Notas del contrato:

- Los lotes se envían con `expiry` en formato `YYYY-MM-DD`. El frontend calcula `daysLeft` y `status` a partir de esa fecha con una única regla en `src/config/domain.js`.
- Las fechas de calendario (`production`, `expiry`, `labels`) son `YYYY-MM-DD` sin zona horaria. "Hoy" se evalúa en America/Lima con `src/lib/dates.js`, no en la zona del navegador.
- `quality` en `/audit` es opcional. Si no viene, la tarjeta **Calidad del software** se oculta.
- Los permisos de la interfaz son solo de experiencia de usuario. El backend debe autorizar cada endpoint.
- `GET /health` se expone en la raíz del backend, fuera del prefijo `/api/v1`. Los demás endpoints de la tabla usan el prefijo.
- La documentación interactiva del backend está en <http://localhost:8000/docs> cuando la API está en ejecución.

Ejemplo de solicitud de pronóstico:

```json
{
  "sku": "EMB-001",
  "horizon": 14
}
```

Ejemplo de respuesta esperada:

```json
{
  "sku": { "sku": "EMB-001", "name": "Chorizo parrillero 500 g" },
  "labels": ["2026-11-07", "2026-11-08"],
  "actual": [null, null],
  "forecast": [31, 39],
  "lower": [25, 31],
  "upper": [37, 47],
  "metrics": { "wape": 8.4, "mae": 12.6, "rmse": 18.2, "mase": 0.41, "r2": 0.81 }
}
```

Los valores del ejemplo son ilustrativos del contrato; no son resultados medidos.

## Estado del proyecto y limitaciones

### Qué funciona hoy

- Las seis pantallas del frontend cargan y navegan en modo demo.
- El login demo valida los cuatro correos y una contraseña de 4 o más caracteres.
- El registro de lotes valida código, cantidad, fechas, vencimiento y temperatura.
- El estado de vencimiento se calcula desde la fecha de vencimiento con la zona America/Lima.
- Las alertas resueltas actualizan la lista, el contador de la barra lateral y las alertas recientes de la barra superior.
- La aprobación de reposición y el reentrenamiento se simulan en la pantalla en curso.
- Las exportaciones CSV de inventario, pronóstico, reposición, alertas y auditoría están implementadas.
- La suite automática tiene 49 pruebas y pasa completa.

### Limitaciones conocidas

- Las cifras del modo demo son simuladas y no deben presentarse como resultados del proyecto.
- El backend solo tiene F1. Los endpoints de datos están pendientes, por lo que el modo real muestra errores de carga después del login.
- Los cambios del modo demo se mantienen en memoria de la sesión. Al recargar, se pierden los lotes nuevos y las alertas resueltas.
- Las aprobaciones de reposición y el reentrenamiento solo se reflejan en la pantalla actual; no se persisten.
- La ventana **Configurar umbrales** de Alertas guarda una preferencia visual, pero no cambia las reglas ni el backend.
- La búsqueda global de la barra superior es visual; para buscar lotes usa los filtros de Inventario.
- **Programar rotación** en el detalle del lote solo muestra un aviso; no crea una programación.
- El enlace **¿Olvidaste tu contraseña?** no tiene flujo implementado.
- La autenticación real guarda el token en `localStorage`. Para producción se recomienda una cookie `httpOnly` y la validación de permisos en el backend.
- No hay pruebas E2E contra el backend real ni un pipeline de despliegue.
- `npm audit` puede reportar vulnerabilidades en dependencias de desarrollo; revísalas antes de desplegar.

### Hoja de ruta

- Backend: completar los endpoints de inventario, pronóstico, reposición, alertas y auditoría, y mantener actualizado el contrato.
- Frontend: conectar cada pantalla a su endpoint real y sustituir los estados de error de F1 por datos productivos.
- Persistencia: guardar lotes, alertas resueltas, aprobaciones y reentrenamientos en la base de datos.
- Alertas: generar alertas nuevas a partir de los lotes registrados y aplicar los umbrales configurados.
- Seguridad: mover el token a una cookie `httpOnly`, reforzar RBAC en el backend y revisar CORS por entorno.
- Calidad: agregar pruebas E2E, pruebas de contrato contra la API real y un pipeline de integración continua.
- Modelo: reemplazar las métricas simuladas por la evaluación real del modelo y documentar la partición y las variables utilizadas.

### Créditos

Autor: **Jack Clavijo**. Curso: **Taller de Investigación**. Universidad Tecnológica del Perú (UTP), Arequipa, 2026. Proyecto de investigación aplicado a Rico Alimentos S.A.C.

## Glosario

| Término | Definición |
| --- | --- |
| **Fill Rate** | Porcentaje de la demanda o de los pedidos que se atiende con stock disponible. |
| **Merma** | Pérdida de producto por vencimiento, daño o descarte. Se mide como tasa (porcentaje del volumen) o como costo (soles). |
| **Quiebre de stock** | Situación en la que no hay stock para atender una solicitud o un SKU. |
| **Rotación** | Número de veces que el inventario se renueva o se vende en un periodo. |
| **Ocupación** | Porcentaje de la capacidad frigorífica que está ocupada por producto. |
| **SKU** | Unidad de mantenimiento de stock; en este proyecto, cada producto vendible con su código, categoría y unidad. |
| **Lote** | Cantidad de producto fabricada o recibida en una fecha, con su propio código, producción y vencimiento. |
| **FEFO** | First Expired, First Out: primero en vencer, primero en salir. Prioriza despachar el lote con vencimiento más cercano. |
| **FIFO** | First In, First Out: primero en entrar, primero en salir. Se usa para rotación general cuando no hay una fecha de vencimiento crítica. |
| **ROP** | Reorder Point o punto de reorden. Nivel de stock que dispara una nueva orden. En la interfaz se calcula con la demanda del periodo de protección y el stock de seguridad. |
| **SS** | Safety Stock o stock de seguridad. Colchón para cubrir variabilidad de demanda y lead time. |
| **CSL** | Cycle Service Level o nivel de servicio del ciclo. Probabilidad de no quedarse sin stock durante el periodo de protección. En la interfaz aparece como `CSL*`, el nivel objetivo calculado con costos asimétricos. |
| **Lead time** | Tiempo entre emitir una orden de compra y recibir el producto. En la demo se muestran 2 días. |
| **Periodo de protección** | Tiempo que debe cubrir el stock: lead time más el intervalo de revisión. En la demo se muestran 9 días. |
| **WAPE** | Weighted Absolute Percentage Error. Error absoluto ponderado: suma de errores absolutos dividida entre la demanda total. Cuanto más bajo, mejor. |
| **MAE** | Mean Absolute Error. Error absoluto medio en unidades. |
| **RMSE** | Root Mean Squared Error. Raíz del error cuadrático medio; penaliza más los errores grandes. |
| **MASE** | Mean Absolute Scaled Error. MAE del modelo dividido entre el MAE de un pronóstico ingenuo estacional. Menor que 1 indica mejora sobre el ingenuo. |
| **R²** | Coeficiente de determinación. Proporción de la variabilidad de la demanda explicada por el modelo. |
| **Intervalo de confianza 80 %** | Rango entre los límites inferior y superior donde se espera que caiga la demanda con 80 % de probabilidad. |
| **JWT** | JSON Web Token. Token firmado que identifica al usuario y sus permisos. |
| **RBAC** | Role-Based Access Control. Control de acceso basado en roles. |
| **CORS** | Cross-Origin Resource Sharing. Reglas del backend que permiten o bloquean peticiones desde el origen del frontend. |
| **SPA** | Single Page Application. Aplicación web que carga una sola página y cambia de vista sin recargar el navegador. |
| **Modo demo fail-closed** | Modo de datos simulados que solo se activa con `VITE_USE_MOCK=true`. Cualquier otro valor usa la API real. |

# FríoPredict · Rico Alimentos S.A.C.

Frontend de la aplicación web con **Machine Learning para la gestión de inventarios** en Rico Alimentos S.A.C. (Arequipa). El sistema está orientado a productos perecibles de las categorías **Embutidos**, **Lácteos** y **Carnes frías**, e integra pronóstico de demanda, cálculo de ROP/stock de seguridad, recomendación de órdenes de compra, alertas por vencimiento y auditoría del modelo predictivo.

> Proyecto desarrollado a partir del contexto de `PC3/Avance_ClavijoJack.pdf` (RF-01 a RF-08, RNF-01 a RNF-05 y CU-01 a CU-08).

![Panel general](shots/02-dashboard.png)

## Contenido

- [Stack tecnológico](#stack-tecnológico)
- [Requisitos](#requisitos)
- [Puesta en marcha](#puesta-en-marcha)
- [Usuarios y roles de demostración](#usuarios-y-roles-de-demostración)
- [Módulos implementados](#módulos-implementados)
- [Trazabilidad con los requisitos](#trazabilidad-con-los-requisitos)
- [Modo demo y conexión con FastAPI](#modo-demo-y-conexión-con-fastapi)
- [Contrato de API esperado](#contrato-de-api-esperado)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Scripts disponibles](#scripts-disponibles)
- [Capturas de pantalla](#capturas-de-pantalla)
- [Notas y limitaciones](#notas-y-limitaciones)

## Stack tecnológico

| Capa | Tecnología |
| --- | --- |
| UI | React 18 + Vite 5 |
| Estilos | TailwindCSS 3 |
| Gráficos | Chart.js 4 + react-chartjs-2 |
| HTTP | Axios |
| Ruteo | React Router 6 (SPA) |
| Iconografía | lucide-react |
| Backend previsto | FastAPI (Python 3.11) + PostgreSQL 15 |

El frontend es una SPA responsive con navegación protegida por permisos, simulación de sesión JWT y capa de servicios desacoplada para sustituir los datos de demostración por la API real.

## Requisitos

- Node.js 18 o superior
- npm 9 o superior

## Puesta en marcha

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar el servidor de desarrollo (arranca en modo demo, sin configurar nada)
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

Para generar la versión de producción:

```bash
npm run build        # modo real: consume la API (requiere VITE_API_URL)
npm run build:demo   # modo demo: incluye datos simulados (p. ej. para publicar una demo)
npm run preview
```

## Usuarios y roles de demostración

En la pantalla de login se pueden seleccionar las cuatro cuentas. En modo demo **cualquier contraseña de 4 o más caracteres es válida** (por ejemplo, `demo1234`).

| Nombre | Correo | Rol | Permisos principales |
| --- | --- | --- | --- |
| Jack Clavijo | `admin@ricoalimentos.pe` | Administrador | Acceso total (`*`), incluido reentrenamiento |
| María Quispe | `jefe.almacen@ricoalimentos.pe` | Jefe de Almacén | Inventario, pronósticos, reposición/aprobación, alertas y auditoría |
| Luis Chávez | `compras@ricoalimentos.pe` | Analista de Compras | Registrar lotes, ejecutar pronósticos, inventario, alertas y auditoría |
| Rosa Mamani | `camara@ricoalimentos.pe` | Operador de Cámara | Registrar lotes, consultar inventario y atender alertas |

La sesión se conserva en `localStorage` (`frio.auth` y `frio.token`). Las rutas y acciones no permitidas para el rol se ocultan o redirigen automáticamente.

## Módulos implementados

### 1. Login (`/login`)
- Autenticación con selección de rol y validación de credenciales.
- Generación de un token JWT simulado para el modo demo.
- Redirección según sesión activa y mensajes de error en español.

### 2. Panel general (`/`)
- KPIs de **fill rate, tasa de merma, costo de merma, rotación, ocupación y quiebre de stock**.
- Comparación semanal de indicadores y composición del inventario por categoría.
- Pronóstico agregado, alertas críticas y accesos rápidos según permisos del rol.

### 3. Inventario por lote (`/inventario`)
- Catálogo de SKUs con stock, punto de reposición, cobertura y temperatura de cámara.
- Trazabilidad por lote: código, fecha de producción, caducidad, ubicación y estado del semáforo.
- Registro de nuevos lotes con validación de SKU, cantidad, fechas y ubicación frigorífica.
- Filtros por categoría/estado y exportación a CSV.

### 4. Pronósticos (`/pronosticos`)
- Proyección de demanda a **7 y 14 días** por SKU.
- Gráfico de demanda histórica vs. pronóstico con banda de confianza.
- Métricas del modelo: **WAPE, MAE, RMSE, MASE y R²**.
- Ejecución manual de inferencia (según permiso `forecast:run`) y lectura de ROP/SS asociados.

### 5. Reposición (`/reposicion`)
- Sugerencias de compra cuando el stock es menor o igual al **ROP**.
- Cálculo de cantidad sugerida, costo total, prioridad y fecha recomendada.
- Parámetros visibles: **stock de seguridad, CSL, lead time de 2 días y periodo de protección de 9 días**.
- Aprobación de órdenes (según permiso `orders:approve`) y exportación de la orden.

### 6. Alertas (`/alertas`)
- Semáforo de vencimiento: **rojo (< 7 días), amarillo (7–14 días) y verde (> 14 días)**.
- Alertas de stock por debajo del punto de reposición.
- Filtros por severidad/tipo, detalle del lote y acciones de atención/resolución.

### 7. Auditoría ML (`/auditoria`)
- Comparación de modelos candidatos y de referencia (Ingenuo estacional, Media móvil, ETS/ARIMA, Random Forest, XGBoost, LightGBM, LSTM).
- Métricas fuera de muestra y evolución semanal del WAPE.
- Disponibilidad, latencia promedio/p95, tasa de éxito y versión del modelo.
- Historial de inferencias y reentrenamiento manual con umbral de desviación del **12 %**.

## Trazabilidad con los requisitos

| Requisito | Dónde se cubre en el frontend |
| --- | --- |
| RF-01 · Autenticación y control de acceso | Login, `AuthContext`, `ProtectedRoute`, menú filtrado por permisos |
| RF-02 · Gestión de inventario por lote | Módulo Inventario y modal de registro de lotes |
| RF-03 · Ingesta y depuración (ETL) | Panel de auditoría y datos normalizados en formato ISO 8601 |
| RF-04 · Generación de pronósticos a 7/14 días | Módulo Pronósticos y gráfico de demanda |
| RF-05 · Cálculo de ROP y stock de seguridad | Indicadores en Inventario, Pronósticos y Reposición |
| RF-06 · Recomendador de órdenes de compra | Módulo Reposición y aprobación de sugerencias |
| RF-07 · Tablero de alertas con semáforo | Módulo Alertas y contador en la barra lateral |
| RF-08 · Auditoría de inferencia | Módulo Auditoría ML (métricas, latencias y logs) |

RNF considerados en la interfaz: tiempos de carga controlados mediante estados de espera, diseño responsive y accesible, separación entre capa de presentación y servicios, y sesión segura simulada con JWT.

## Modo demo y conexión con FastAPI

La interfaz obtiene **todos** sus datos a través de `src/services/api.js`. Ninguna página ni componente
importa datos simulados directamente (hay una prueba automática que lo verifica).

El modo demo **falla cerrado**: solo se activa con `VITE_USE_MOCK=true` (valor exacto). Cualquier otro valor,
o no definir la variable, usa la API real.

| Comando | Modo | Origen |
| --- | --- | --- |
| `npm run dev` | Demo | `.env.development` (solo desarrollo) |
| `npm run build` | **API real** | Requiere `VITE_API_URL`; sin ella la app falla de forma visible al iniciar |
| `npm run build:demo` | Demo | `.env.demo` |

Para desarrollar contra el backend real, crea un `.env.local` (no se versiona):

```env
VITE_USE_MOCK=false
VITE_API_URL=http://localhost:8000/api/v1
```

En modo real el token se envía en `Authorization: Bearer <token>`. En un build real **no se incluyen** los datos
simulados: viven en un chunk (`mockApi`) que solo existe en builds de demo y se carga bajo demanda.

## Contrato de API esperado

| Método | Endpoint | Uso |
| --- | --- | --- |
| `POST` | `/auth/login` | Inicio de sesión; retorna `{ token, user }` (`user.permissions` opcional) |
| `GET` | `/dashboard` | KPIs y serie semanal: `{ kpis, weeklyKpis, updatedAt }` |
| `GET` | `/inventory/skus` | Catálogo y lotes: `{ skus, lots }` |
| `POST` | `/inventory/lots` | Registra un lote; retorna el lote creado |
| `POST` | `/forecasting/predict` | Pronóstico por SKU y horizonte |
| `GET` | `/ml/model` | Ficha del modelo: `{ version, lastTraining, datasetRows, algorithm?, split?, comparison[] }` |
| `GET` | `/orders/suggestions` | Sugerencias de reposición |
| `POST` | `/orders/suggestions/approve` | Aprobación de órdenes |
| `GET` | `/alerts` | Alertas **activas** de vencimiento y stock |
| `POST` | `/alerts/{id}/resolve` | Marca una alerta como atendida |
| `GET` | `/audit` | `{ model, serverStats, inferenceLogs, forecastHistory, quality? }` |
| `POST` | `/ml/retrain` | Reentrenamiento del modelo |

Notas del contrato:

- Los lotes se envían con `expiry` (`YYYY-MM-DD`). El frontend calcula `daysLeft` y `status` a partir de esa fecha
  con una única regla (`src/config/domain.js`), por lo que el backend no necesita enviarlos.
- Las fechas de calendario (`production`, `expiry`, `labels`) son `YYYY-MM-DD` sin zona horaria. "Hoy" se evalúa en
  `America/Lima` (`src/lib/dates.js`), no en la zona del navegador.
- `quality` en `/audit` es opcional: si no viene, la tarjeta "Calidad del software" se oculta.
- Los permisos de la interfaz son solo de experiencia de usuario; el backend debe autorizar cada endpoint.

Ejemplo de solicitud de pronóstico:

```json
{
  "sku": "EMB-001",
  "horizon": 14
}
```

Ejemplo de respuesta:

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

## Estructura del proyecto

```
ML/
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.js
├── .env.example            # Plantilla de variables
├── .env.development        # Solo `npm run dev`: modo demo
├── .env.demo               # Solo `npm run build:demo`
├── shots/                  # Capturas de la interfaz
└── src/
    ├── main.jsx
    ├── App.jsx             # Rutas protegidas
    ├── index.css
    ├── components/
    │   ├── Layout.jsx
    │   ├── ProtectedRoute.jsx
    │   ├── Sidebar.jsx
    │   ├── Topbar.jsx
    │   ├── charts/         # Gráficos Chart.js
    │   └── ui/             # Componentes reutilizables
    ├── context/
    │   ├── AuthContext.jsx
    │   ├── ToastContext.jsx
    │   └── AlertsContext.jsx   # Alertas compartidas (barra lateral, topbar, página)
    ├── config/
    │   ├── env.js              # USE_MOCK (falla cerrado) y API_URL
    │   ├── domain.js           # Categorías y semáforo de vencimiento (fuente única)
    │   └── permissions.js      # Permisos por rol (respaldo de la UI)
    ├── hooks/
    │   └── useResource.js      # Carga con estados de carga/error/reintento
    ├── lib/
    │   ├── dates.js            # Fechas independientes de la zona del navegador
    │   ├── format.js           # Formateo de números y soles
    │   ├── inventory.js        # Derivados de inventario (daysLeft, resúmenes)
    │   └── errors.js, charts.js, utils.js
    ├── pages/                  # Login, Dashboard, Inventario, etc.
    ├── test/                   # Configuración de Vitest
    └── services/
        ├── api.js              # ÚNICO acceso a datos: Axios o mock (carga dinámica)
        └── mock/               # Datos y API simulada (solo en builds de demo)
```

## Scripts disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo en `http://localhost:5173` |
| `npm run build` | Compilación de producción en `dist/` (API real) |
| `npm run build:demo` | Compilación con datos simulados |
| `npm run preview` | Previsualización del build de producción |
| `npm test` | Pruebas (Vitest + Testing Library) |
| `npm run test:watch` | Pruebas en modo observador |

## Capturas de pantalla

| Login | Inventario |
| --- | --- |
| ![Login](shots/01-login.png) | ![Inventario](shots/03-inventario.png) |

| Pronósticos | Reposición |
| --- | --- |
| ![Pronósticos](shots/04-pronosticos.png) | ![Reposición](shots/05-reposicion.png) |

| Alertas | Auditoría ML |
| --- | --- |
| ![Alertas](shots/06-alertas.png) | ![Auditoría](shots/07-auditoria.png) |

También se incluyen vistas móviles en `shots/08-mobile-dashboard.png` y `shots/09-mobile-inventario.png`.

## Notas y limitaciones

- Los datos, métricas y recomendaciones son **supuestos de trabajo** alineados a la ficha del proyecto; no provienen todavía del backend productivo.
- La simulación JWT es solo para demostración: el backend real debe firmar y validar los tokens.
- Los cambios realizados en modo demo (lotes, alertas resueltas) se mantienen en memoria de la sesión y no se persisten; las aprobaciones de reposición y el reentrenamiento solo se reflejan en la pantalla en curso.
- Los umbrales de la ventana "Configurar umbrales" de Alertas aún no se aplican a ninguna regla (pendiente de backend).
- En modo real, la autenticación guarda el token en `localStorage`; para producción se recomienda una cookie `httpOnly`.
- `npm install` puede reportar vulnerabilidades en dependencias de desarrollo; se recomienda ejecutar `npm audit` y actualizar antes de un despliegue real.

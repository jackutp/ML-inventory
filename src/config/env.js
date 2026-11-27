/**
 * Configuración de entorno.
 *
 * Falla cerrado: el modo demo (datos simulados) SOLO se activa con
 * VITE_USE_MOCK=true de forma explícita. Cualquier otro valor, o la ausencia
 * de la variable, usa la API real.
 */
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

const configuredUrl = import.meta.env.VITE_API_URL

// En un build de producción en modo real, una URL ausente es un error de
// despliegue: es preferible fallar de forma visible a apuntar a localhost.
if (!USE_MOCK && !configuredUrl && import.meta.env.PROD) {
  throw new Error(
    'VITE_API_URL no está definida. Configúrala o compila con VITE_USE_MOCK=true para una demo.',
  )
}

export const API_URL = configuredUrl || 'http://localhost:8000/api/v1'

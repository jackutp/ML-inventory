/** Extrae un mensaje legible de un error de Axios/FastAPI o de un Error común. */
export const getErrorMessage = (error, fallback = 'Ocurrió un error inesperado.') => {
  const detail = error?.response?.data?.detail
  if (typeof detail === 'string' && detail) return detail
  return error?.message || fallback
}

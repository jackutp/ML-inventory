/**
 * Permisos por rol. Se usan como respaldo cuando la API no devuelve
 * `user.permissions` en la respuesta de login. La autorización real debe
 * validarse siempre en el backend: esto solo gobierna la interfaz.
 */
export const ROLE_PERMISSIONS = {
  Administrador: ['*'],
  'Jefe de Almacén': [
    'dashboard',
    'inventory:read',
    'forecast:read',
    'orders:read',
    'orders:approve',
    'alerts',
    'audit:read',
  ],
  'Analista de Compras': [
    'dashboard',
    'inventory:read',
    'inventory:write',
    'forecast:read',
    'forecast:run',
    'orders:read',
    'alerts',
    'audit:read',
  ],
  'Operador de Cámara': [
    'dashboard',
    'inventory:read',
    'inventory:write',
    'alerts',
  ],
}

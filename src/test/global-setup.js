// Zona horaria "del navegador" distinta a la del negocio (America/Lima, UTC-5):
// si algo dependiera de la zona local del equipo, los tests lo detectarían.
export default function setup() {
  process.env.TZ = process.env.TZ || 'Asia/Tokyo'
}

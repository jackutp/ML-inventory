import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js'

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
)

ChartJS.defaults.font.family = "'Plus Jakarta Sans', Inter, system-ui, sans-serif"
ChartJS.defaults.color = '#64728d'
ChartJS.defaults.font.size = 11

export const tooltipStyle = {
  backgroundColor: '#10141c',
  titleColor: '#f6f7f9',
  bodyColor: '#d4d9e3',
  padding: 12,
  cornerRadius: 10,
  displayColors: true,
  boxPadding: 4,
  titleFont: { weight: '600', size: 12 },
  bodyFont: { size: 12 },
  borderColor: 'rgba(255,255,255,0.08)',
  borderWidth: 1,
}

export const gridStyle = {
  color: 'rgba(100, 114, 141, 0.12)',
  drawTicks: false,
}

export { ChartJS }

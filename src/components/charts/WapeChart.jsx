import { useMemo } from 'react'
import { Line } from 'react-chartjs-2'
import { forecastHistory } from '../../data/mockData'
import { tooltipStyle } from '../../lib/charts'

export default function WapeChart({ height = 250, threshold = 12 }) {
  const data = useMemo(
    () => ({
      labels: forecastHistory.map((item) => item.week),
      datasets: [
        {
          label: 'WAPE fuera de muestra',
          data: forecastHistory.map((item) => item.wape),
          borderColor: '#6366f1',
          backgroundColor: (context) => {
            const { chart } = context
            const { ctx, chartArea } = chart
            if (!chartArea) return 'rgba(99,102,241,0.10)'
            const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom)
            gradient.addColorStop(0, 'rgba(99, 102, 241, 0.22)')
            gradient.addColorStop(1, 'rgba(99, 102, 241, 0)')
            return gradient
          },
          borderWidth: 2.4,
          pointRadius: 3,
          pointHoverRadius: 5,
          pointBackgroundColor: '#ffffff',
          pointBorderColor: '#6366f1',
          pointBorderWidth: 2,
          fill: true,
          tension: 0.35,
        },
        {
          label: 'Umbral de reentrenamiento',
          data: forecastHistory.map(() => threshold),
          borderColor: '#ef4444',
          borderDash: [5, 4],
          borderWidth: 1.4,
          pointRadius: 0,
          fill: false,
        },
      ],
    }),
    [threshold],
  )

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          position: 'top',
          align: 'end',
          labels: {
            usePointStyle: true,
            pointStyle: 'circle',
            boxWidth: 7,
            boxHeight: 7,
            padding: 14,
            color: '#4f5b74',
            font: { size: 11, weight: '600' },
          },
        },
        tooltip: {
          ...tooltipStyle,
          callbacks: {
            label: (item) => ` ${item.dataset.label}: ${Number(item.raw).toFixed(1)} %`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: { color: '#8290a8', font: { size: 10 } },
        },
        y: {
          beginAtZero: false,
          min: 6,
          max: 14,
          border: { display: false },
          grid: { color: 'rgba(100, 114, 141, 0.09)', drawTicks: false },
          ticks: {
            color: '#8290a8',
            font: { size: 10 },
            padding: 8,
            callback: (value) => `${value} %`,
          },
        },
      },
    }),
    [],
  )

  return (
    <div style={{ height }}>
      <Line data={data} options={options} />
    </div>
  )
}

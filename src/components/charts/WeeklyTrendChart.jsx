import { useMemo } from 'react'
import { Bar } from 'react-chartjs-2'
import { formatSoles } from '../../lib/format'
import { tooltipStyle } from '../../lib/charts'

export default function WeeklyTrendChart({ data: weeklyKpis, height = 260 }) {
  const data = useMemo(
    () => ({
      labels: weeklyKpis.map((item) => item.week),
      datasets: [
        {
          type: 'bar',
          label: 'Costo de mermas',
          data: weeklyKpis.map((item) => item.wasteCost),
          backgroundColor: weeklyKpis.map((item, index) =>
            index === weeklyKpis.length - 1 ? '#11a89c' : 'rgba(17, 168, 156, 0.28)',
          ),
          borderRadius: 6,
          borderSkipped: false,
          barPercentage: 0.55,
          categoryPercentage: 0.7,
          yAxisID: 'y',
        },
        {
          type: 'line',
          label: 'Fill Rate',
          data: weeklyKpis.map((item) => item.fillRate),
          borderColor: '#f59e0b',
          backgroundColor: '#f59e0b',
          borderWidth: 2.2,
          pointRadius: 3,
          pointBackgroundColor: '#ffffff',
          pointBorderColor: '#f59e0b',
          pointBorderWidth: 2,
          tension: 0.35,
          yAxisID: 'y1',
        },
      ],
    }),
    [weeklyKpis],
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
            padding: 16,
            color: '#4f5b74',
            font: { size: 11, weight: '600' },
          },
        },
        tooltip: {
          ...tooltipStyle,
          callbacks: {
            label: (item) =>
              item.dataset.label === 'Costo de mermas'
                ? ` Costo de mermas: ${formatSoles(item.raw, 0)}`
                : ` Fill Rate: ${item.raw.toFixed(1)} %`,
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
          beginAtZero: true,
          border: { display: false },
          grid: { color: 'rgba(100, 114, 141, 0.09)', drawTicks: false },
          ticks: {
            color: '#8290a8',
            font: { size: 10 },
            padding: 8,
            callback: (value) => `S/ ${value / 1000}k`,
          },
        },
        y1: {
          position: 'right',
          min: 88,
          max: 96,
          border: { display: false },
          grid: { display: false },
          ticks: {
            color: '#c58a10',
            font: { size: 10 },
            callback: (value) => `${value} %`,
          },
        },
      },
    }),
    [],
  )

  return (
    <div style={{ height }}>
      <Bar data={data} options={options} />
    </div>
  )
}

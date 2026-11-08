import { useMemo } from 'react'
import { Line } from 'react-chartjs-2'
import { formatDate } from '../../data/mockData'
import { tooltipStyle } from '../../lib/charts'

const todayLinePlugin = {
  id: 'todayLine',
  afterDatasetsDraw(chart) {
    const index = chart.options.plugins?.todayLine?.index
    if (index == null || index < 0) return
    const { ctx, chartArea, scales } = chart
    const x = scales.x.getPixelForValue(index)
    if (!x) return

    ctx.save()
    ctx.beginPath()
    ctx.setLineDash([5, 5])
    ctx.lineWidth = 1.2
    ctx.strokeStyle = 'rgba(100, 114, 141, 0.55)'
    ctx.moveTo(x, chartArea.top + 6)
    ctx.lineTo(x, chartArea.bottom)
    ctx.stroke()

    ctx.setLineDash([])
    ctx.fillStyle = '#64728d'
    ctx.font = "600 10px 'Plus Jakarta Sans', sans-serif"
    ctx.textAlign = 'center'
    ctx.fillText('Hoy', x, chartArea.top + 2)
    ctx.restore()
  },
}

export default function ForecastChart({ forecast, height = 290 }) {
  const { labels, actual, forecast: predicted, lower, upper } = forecast

  const data = useMemo(
    () => ({
      labels,
      datasets: [
        {
          label: 'Límite inferior',
          data: lower,
          borderColor: 'transparent',
          backgroundColor: 'transparent',
          pointRadius: 0,
          pointHoverRadius: 0,
          fill: false,
          tension: 0.35,
        },
        {
          label: 'Intervalo 80 %',
          data: upper,
          borderColor: 'transparent',
          backgroundColor: 'rgba(99, 102, 241, 0.10)',
          pointRadius: 0,
          pointHoverRadius: 0,
          fill: '-1',
          tension: 0.35,
        },
        {
          label: 'Demanda real',
          data: actual,
          borderColor: '#0a877f',
          backgroundColor: 'rgba(10, 135, 127, 0.08)',
          borderWidth: 2.4,
          pointRadius: 0,
          pointHoverRadius: 4,
          pointBackgroundColor: '#0a877f',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          fill: true,
          tension: 0.35,
        },
        {
          label: 'Pronóstico ML',
          data: predicted,
          borderColor: '#6366f1',
          backgroundColor: 'rgba(99, 102, 241, 0.06)',
          borderWidth: 2.4,
          borderDash: [6, 4],
          pointRadius: 0,
          pointHoverRadius: 4,
          pointBackgroundColor: '#6366f1',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          fill: false,
          tension: 0.35,
        },
      ],
    }),
    [labels, actual, predicted, lower, upper],
  )

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      layout: { padding: { top: 14, right: 4, left: 0 } },
      plugins: {
        legend: {
          display: true,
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
            filter: (item) => !['Límite inferior', 'Intervalo 80 %'].includes(item.text),
          },
        },
        tooltip: {
          ...tooltipStyle,
          callbacks: {
            title: (items) => (items[0] ? formatDate(items[0].label, { weekday: 'short' }) : ''),
            label: (item) => {
              if (item.raw == null) return null
              return ` ${item.dataset.label}: ${item.raw} unid.`
            },
            filter: (item) => item.raw != null && !['Límite inferior', 'Intervalo 80 %'].includes(item.dataset.label),
          },
        },
        todayLine: { index: actual.filter((value) => value != null).length - 1 },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: {
            maxTicksLimit: 8,
            maxRotation: 0,
            color: '#8290a8',
            font: { size: 10 },
            callback(value) {
              return formatDate(labels[value], { day: '2-digit', month: 'short' })
            },
          },
        },
        y: {
          beginAtZero: true,
          border: { display: false },
          grid: { color: 'rgba(100, 114, 141, 0.10)', drawTicks: false },
          ticks: {
            color: '#8290a8',
            font: { size: 10 },
            padding: 8,
            callback: (value) => `${value}`,
          },
          title: {
            display: true,
            text: 'Unidades',
            color: '#aeb7c8',
            font: { size: 10, weight: '600' },
          },
        },
      },
    }),
    [labels, actual],
  )

  return (
    <div style={{ height }}>
      <Line data={data} options={options} plugins={[todayLinePlugin]} />
    </div>
  )
}

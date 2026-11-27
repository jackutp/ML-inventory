import { useMemo } from 'react'
import { Doughnut } from 'react-chartjs-2'
import { formatNumber } from '../../lib/format'

const centerTextPlugin = {
  id: 'centerText',
  beforeDraw(chart) {
    const { ctx, chartArea } = chart
    if (!chartArea) return
    const total = chart.data.datasets[0].data.reduce((sum, value) => sum + value, 0)
    const x = (chartArea.left + chartArea.right) / 2
    const y = (chartArea.top + chartArea.bottom) / 2

    ctx.save()
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#10141c'
    ctx.font = "800 26px 'Plus Jakarta Sans', sans-serif"
    ctx.fillText(formatNumber(total), x, y - 8)
    ctx.fillStyle = '#8290a8'
    ctx.font = "600 11px 'Plus Jakarta Sans', sans-serif"
    ctx.fillText('unidades en stock', x, y + 16)
    ctx.restore()
  },
}

export default function CategoryDonut({ data: categoryStock, height = 210 }) {
  const total = categoryStock.reduce((sum, category) => sum + category.units, 0)

  const data = useMemo(
    () => ({
      labels: categoryStock.map((category) => category.name),
      datasets: [
        {
          data: categoryStock.map((category) => category.units),
          backgroundColor: categoryStock.map((category) => category.color),
          borderColor: '#ffffff',
          borderWidth: 4,
          hoverOffset: 6,
          borderRadius: 5,
        },
      ],
    }),
    [categoryStock],
  )

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      cutout: '72%',
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#10141c',
          padding: 10,
          cornerRadius: 10,
          callbacks: {
            label: (item) => ` ${formatNumber(item.raw)} unid. · ${((item.raw / total) * 100).toFixed(1)} %`,
          },
        },
      },
    }),
    [total],
  )

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative shrink-0" style={{ width: 210, height }}>
        <Doughnut data={data} options={options} plugins={[centerTextPlugin]} />
      </div>
      <ul className="w-full space-y-3">
        {categoryStock.map((category) => {
          const share = (category.units / total) * 100
          return (
            <li key={category.id}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: category.color }} />
                  <span className="truncate text-xs font-semibold text-ink-700">{category.name}</span>
                </div>
                <span className="text-xs font-bold text-ink-900">{share.toFixed(1)} %</span>
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${share}%`, backgroundColor: category.color }}
                  />
                </div>
                <span className="w-16 text-right text-[10px] text-ink-400">{formatNumber(category.units)} u.</span>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

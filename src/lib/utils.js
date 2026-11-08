export const cn = (...values) => values.filter(Boolean).join(' ')

export const downloadCsv = (filename, rows, headers) => {
  const escape = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`
  const body = [
    headers.map(escape).join(','),
    ...rows.map((row) => row.map(escape).join(',')),
  ].join('\n')

  const blob = new Blob([`\uFEFF${body}`], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export const percentage = (value, decimals = 1) =>
  `${Number(value).toFixed(decimals).replace('.', ',')} %`

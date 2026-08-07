/** Exporta o SVG renderizado (ou captura de canvas) para download. */

export function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function downloadSvg(filename: string, svgMarkup: string) {
  const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' })
  downloadBlob(filename.endsWith('.svg') ? filename : `${filename}.svg`, blob)
}

export async function exportElementToPng(
  element: HTMLElement,
  filename: string,
): Promise<void> {
  const { toPng } = await import('html-to-image')
  const dataUrl = await toPng(element, {
    cacheBust: true,
    pixelRatio: 2,
    backgroundColor: '#ffffff',
  })
  const res = await fetch(dataUrl)
  const blob = await res.blob()
  downloadBlob(filename.endsWith('.png') ? filename : `${filename}.png`, blob)
}

export async function exportElementToPdf(
  element: HTMLElement,
  filename: string,
): Promise<void> {
  const { toPng } = await import('html-to-image')
  const { jsPDF } = await import('jspdf')
  const dataUrl = await toPng(element, {
    cacheBust: true,
    pixelRatio: 2,
    backgroundColor: '#ffffff',
  })

  const img = new Image()
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve()
    img.onerror = () => reject(new Error('Falha ao carregar imagem para PDF'))
    img.src = dataUrl
  })

  const orientation = img.width >= img.height ? 'landscape' : 'portrait'
  const pdf = new jsPDF({ orientation, unit: 'pt', format: 'a4' })
  const pageW = pdf.internal.pageSize.getWidth()
  const pageH = pdf.internal.pageSize.getHeight()
  const margin = 24
  const maxW = pageW - margin * 2
  const maxH = pageH - margin * 2
  const scale = Math.min(maxW / img.width, maxH / img.height)
  const w = img.width * scale
  const h = img.height * scale
  const x = (pageW - w) / 2
  const y = (pageH - h) / 2
  pdf.addImage(dataUrl, 'PNG', x, y, w, h)
  pdf.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`)
}

export function extractSvgFromContainer(container: HTMLElement): string | null {
  const svg = container.querySelector('svg')
  if (!svg) return null
  return new XMLSerializer().serializeToString(svg)
}

import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import type { PlannerStats } from '../hooks/usePlannerStore'
import {
  CATEGORY_META,
  DAY_ORDER,
  TIME_SLOT_META,
  TIME_SLOT_ORDER,
} from '../types/planner'
import type {
  Category,
  GoalGroup,
  GoalGroupId,
  TimeBlock,
  WeekPlan,
} from '../types/planner'

type Rgb = [number, number, number]

interface PdfCategoryPalette {
  bg: Rgb
  bgDone: Rgb
  accent: Rgb
  labelText: Rgb
}

const PDF_CATEGORY_PALETTE: Record<Category, PdfCategoryPalette> = {
  akademi: {
    bg: [238, 242, 255],
    bgDone: [244, 246, 252],
    accent: [79, 70, 229],
    labelText: [55, 48, 163],
  },
  tez: {
    bg: [245, 243, 255],
    bgDone: [248, 247, 252],
    accent: [124, 58, 237],
    labelText: [91, 33, 182],
  },
  kariyer: {
    bg: [236, 253, 245],
    bgDone: [244, 250, 247],
    accent: [5, 150, 105],
    labelText: [6, 95, 70],
  },
  sahne: {
    bg: [255, 251, 235],
    bgDone: [250, 248, 242],
    accent: [217, 119, 6],
    labelText: [146, 64, 14],
  },
  proje: {
    bg: [236, 254, 255],
    bgDone: [244, 250, 251],
    accent: [8, 145, 178],
    labelText: [21, 94, 117],
  },
  dil: {
    bg: [239, 246, 255],
    bgDone: [245, 248, 252],
    accent: [37, 99, 235],
    labelText: [30, 64, 175],
  },
  mola: {
    bg: [241, 245, 249],
    bgDone: [248, 250, 252],
    accent: [100, 116, 139],
    labelText: [51, 65, 85],
  },
}

const PDF_GOAL_COLORS: Record<
  GoalGroupId,
  { headerBg: Rgb; accent: Rgb; text: Rgb }
> = {
  career: {
    headerBg: [236, 253, 245],
    accent: [5, 150, 105],
    text: [6, 95, 70],
  },
  academic: {
    headerBg: [238, 242, 255],
    accent: [79, 70, 229],
    text: [55, 48, 163],
  },
  projects: {
    headerBg: [236, 254, 255],
    accent: [8, 145, 178],
    text: [21, 94, 117],
  },
}

interface LayoutPreset {
  bodyFontSize: number
  titleFontSize: number
  metaFontSize: number
  headFontSize: number
  cellPadding: number
  lineHeightMm: number
  titleLineHeightMm: number
  goalsHeight: number
  goalFontSize: number
  goalLineHeightMm: number
  maxDescChars: number
  maxTitleLines: number
}

const LAYOUT_PRESETS: readonly LayoutPreset[] = [
  {
    bodyFontSize: 7.4,
    titleFontSize: 8.0,
    metaFontSize: 6.2,
    headFontSize: 7.6,
    cellPadding: 1.8,
    lineHeightMm: 3.15,
    titleLineHeightMm: 3.45,
    goalsHeight: 33,
    goalFontSize: 7.2,
    goalLineHeightMm: 3.2,
    maxDescChars: 170,
    maxTitleLines: 3,
  },
  {
    bodyFontSize: 6.7,
    titleFontSize: 7.2,
    metaFontSize: 5.8,
    headFontSize: 7.1,
    cellPadding: 1.4,
    lineHeightMm: 2.85,
    titleLineHeightMm: 3.15,
    goalsHeight: 30,
    goalFontSize: 6.7,
    goalLineHeightMm: 2.95,
    maxDescChars: 135,
    maxTitleLines: 2,
  },
  {
    bodyFontSize: 6.1,
    titleFontSize: 6.5,
    metaFontSize: 5.4,
    headFontSize: 6.6,
    cellPadding: 1.1,
    lineHeightMm: 2.55,
    titleLineHeightMm: 2.85,
    goalsHeight: 27.5,
    goalFontSize: 6.2,
    goalLineHeightMm: 2.7,
    maxDescChars: 105,
    maxTitleLines: 2,
  },
  {
    bodyFontSize: 5.6,
    titleFontSize: 5.9,
    metaFontSize: 5.0,
    headFontSize: 6.2,
    cellPadding: 0.9,
    lineHeightMm: 2.35,
    titleLineHeightMm: 2.6,
    goalsHeight: 25.5,
    goalFontSize: 5.8,
    goalLineHeightMm: 2.5,
    maxDescChars: 80,
    maxTitleLines: 2,
  },
]

interface CachedFonts {
  regular: string
  bold: string
}

let cachedFonts: CachedFonts | null = null

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  const chunkSize = 0x8000
  let binary = ''
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize)
    binary += String.fromCharCode(...slice)
  }
  return btoa(binary)
}

async function loadFonts(): Promise<CachedFonts> {
  if (cachedFonts) return cachedFonts

  const [regRes, boldRes] = await Promise.all([
    fetch('/fonts/Roboto-Regular.ttf'),
    fetch('/fonts/Roboto-Bold.ttf'),
  ])

  if (!regRes.ok || !boldRes.ok) {
    throw new Error('Türkçe PDF font dosyaları yüklenemedi.')
  }

  const [regBuf, boldBuf] = await Promise.all([
    regRes.arrayBuffer(),
    boldRes.arrayBuffer(),
  ])

  cachedFonts = {
    regular: arrayBufferToBase64(regBuf),
    bold: arrayBufferToBase64(boldBuf),
  }

  return cachedFonts
}

function registerFonts(doc: jsPDF, fonts: CachedFonts): void {
  doc.addFileToVFS('Roboto-Regular.ttf', fonts.regular)
  doc.addFileToVFS('Roboto-Bold.ttf', fonts.bold)
  doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal')
  doc.addFont('Roboto-Bold.ttf', 'Roboto', 'bold')
  doc.setFont('Roboto', 'normal')
}

function truncateText(text: string, maxChars: number): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= maxChars) return clean
  return `${clean.slice(0, Math.max(0, maxChars - 1)).trimEnd()}…`
}

function slugifyTurkish(input: string): string {
  const trMap: Record<string, string> = {
    ğ: 'g',
    Ğ: 'g',
    ş: 's',
    Ş: 's',
    ı: 'i',
    İ: 'i',
    ö: 'o',
    Ö: 'o',
    ü: 'u',
    Ü: 'u',
    ç: 'c',
    Ç: 'c',
  }
  const normalized = input
    .split('')
    .map((ch) => trMap[ch] ?? ch)
    .join('')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

  return normalized || 'haftalik'
}

function drawCheckbox(
  doc: jsPDF,
  x: number,
  y: number,
  size: number,
  checked: boolean,
  accent: Rgb,
): void {
  doc.setLineWidth(0.24)
  if (checked) {
    doc.setFillColor(accent[0], accent[1], accent[2])
    doc.setDrawColor(accent[0], accent[1], accent[2])
    doc.rect(x, y, size, size, 'FD')
    doc.setDrawColor(255, 255, 255)
    doc.setLineWidth(0.36)
    doc.line(x + size * 0.2, y + size * 0.54, x + size * 0.43, y + size * 0.77)
    doc.line(x + size * 0.43, y + size * 0.77, x + size * 0.82, y + size * 0.26)
  } else {
    doc.setFillColor(255, 255, 255)
    doc.setDrawColor(148, 163, 184)
    doc.rect(x, y, size, size, 'FD')
  }
}

function drawHeader(
  doc: jsPDF,
  week: WeekPlan,
  stats: PlannerStats,
  marginX: number,
  topY: number,
  contentWidth: number,
): number {
  const headerHeight = 16
  // Beyaz/açık kart zemini
  doc.setFillColor(248, 250, 252)
  doc.setDrawColor(226, 232, 240)
  doc.setLineWidth(0.25)
  doc.roundedRect(marginX, topY, contentWidth, headerHeight, 1.8, 1.8, 'FD')

  // Sol indigo vurgu şeridi
  doc.setFillColor(79, 70, 229)
  doc.rect(marginX, topY, 1.8, headerHeight, 'F')

  // Başlık ve tarih aralığı
  doc.setFont('Roboto', 'bold')
  doc.setFontSize(12.5)
  doc.setTextColor(15, 23, 42)
  const titleText = 'Haftalık Akademi & Kariyer Planlayıcı'
  doc.text(titleText, marginX + 4.5, topY + 5.7)

  const titleWidth = doc.getTextWidth(titleText)
  doc.setFont('Roboto', 'normal')
  doc.setFontSize(8.5)
  doc.setTextColor(71, 85, 105)
  doc.text(`•  ${week.dateRangeLabel}`, marginX + 4.5 + titleWidth + 2.5, topY + 5.5)

  // Sağ: tamamlanma yüzdesi ve küçük ilerleme çubuğu
  const progressBarW = 36
  const progressBarH = 2.6
  const rightEdge = marginX + contentWidth - 4.5
  const barX = rightEdge - progressBarW
  const barY = topY + 3.2

  doc.setFont('Roboto', 'bold')
  doc.setFontSize(8)
  doc.setTextColor(55, 48, 163)
  doc.text(
    `Tamamlanma: %${stats.completionPercent} (${stats.completedBlocks}/${stats.totalBlocks})`,
    barX - 2.5,
    topY + 5.4,
    { align: 'right' },
  )

  doc.setFillColor(226, 232, 240)
  doc.roundedRect(barX, barY, progressBarW, progressBarH, 1.2, 1.2, 'F')
  if (stats.completionPercent > 0) {
    const fillW = Math.max(
      1.8,
      (progressBarW * Math.min(100, stats.completionPercent)) / 100,
    )
    doc.setFillColor(79, 70, 229)
    doc.roundedRect(barX, barY, fillW, progressBarH, 1.2, 1.2, 'F')
  }

  // Alt satır: Haftanın Ana Odağı
  doc.setDrawColor(226, 232, 240)
  doc.setLineWidth(0.2)
  doc.line(marginX + 4.2, topY + 7.6, rightEdge, topY + 7.6)

  doc.setFont('Roboto', 'bold')
  doc.setFontSize(7.6)
  doc.setTextColor(51, 65, 85)
  const focusLabel = 'Haftanın Ana Odağı: '
  doc.text(focusLabel, marginX + 4.5, topY + 11.4)

  const focusLabelW = doc.getTextWidth(focusLabel)
  doc.setFont('Roboto', 'normal')
  doc.setFontSize(7.6)
  doc.setTextColor(30, 41, 59)
  const focusMaxW = contentWidth - 9 - focusLabelW
  const focusLines = doc.splitTextToSize(
    week.mainFocus.trim() || 'Belirtilmedi',
    focusMaxW,
  ) as string[]
  doc.text(focusLines.slice(0, 2), marginX + 4.5 + focusLabelW, topY + 11.4, {
    lineHeightFactor: 1.25,
  })

  return topY + headerHeight
}

function drawGoalsStrip(
  doc: jsPDF,
  goalGroups: GoalGroup[],
  marginX: number,
  startY: number,
  contentWidth: number,
  height: number,
  preset: LayoutPreset,
): void {
  const gap = 3.5
  const boxWidth = (contentWidth - gap * 2) / 3
  const headerBarH = 6.2

  goalGroups.slice(0, 3).forEach((group, idx) => {
    const x = marginX + idx * (boxWidth + gap)
    const palette = PDF_GOAL_COLORS[group.id]
    const doneCount = group.items.filter((i) => i.completed).length

    // Kutu çerçevesi (beyaz zemin)
    doc.setFillColor(255, 255, 255)
    doc.setDrawColor(203, 213, 225)
    doc.setLineWidth(0.25)
    doc.roundedRect(x, startY, boxWidth, height, 1.6, 1.6, 'FD')

    // Üst başlık şeridi
    doc.setFillColor(
      palette.headerBg[0],
      palette.headerBg[1],
      palette.headerBg[2],
    )
    doc.rect(x + 0.15, startY + 0.15, boxWidth - 0.3, headerBarH, 'F')
    doc.setFillColor(palette.accent[0], palette.accent[1], palette.accent[2])
    doc.rect(x, startY, 1.3, headerBarH + 0.15, 'F')

    doc.setDrawColor(203, 213, 225)
    doc.setLineWidth(0.2)
    doc.line(x, startY + headerBarH, x + boxWidth, startY + headerBarH)

    doc.setFont('Roboto', 'bold')
    doc.setFontSize(7.4)
    doc.setTextColor(palette.text[0], palette.text[1], palette.text[2])
    doc.text(group.title, x + 3.0, startY + 4.2)

    doc.setFont('Roboto', 'bold')
    doc.setFontSize(6.8)
    doc.setTextColor(71, 85, 105)
    doc.text(`${doneCount}/${group.items.length}`, x + boxWidth - 2.6, startY + 4.2, {
      align: 'right',
    })

    // Maddeler (vektörel kutucuk + Türkçe metin)
    let cursorY = startY + headerBarH + 2.8
    const maxY = startY + height - 2.2
    const checkSize = 2.35
    const textX = x + 2.6 + checkSize + 1.8
    const textMaxW = boxWidth - (2.6 + checkSize + 1.8 + 2.4)

    if (group.items.length === 0) {
      doc.setFont('Roboto', 'normal')
      doc.setFontSize(preset.goalFontSize)
      doc.setTextColor(148, 163, 184)
      doc.text('Bu hafta için henüz madde eklenmedi.', x + 2.8, cursorY + 1.8)
      return
    }

    doc.setFont('Roboto', 'normal')
    doc.setFontSize(preset.goalFontSize)

    for (let i = 0; i < group.items.length; i += 1) {
      const item = group.items[i]
      const wrapped = doc.splitTextToSize(
        item.text.replace(/\s+/g, ' ').trim(),
        textMaxW,
      ) as string[]
      const lineCount = Math.min(2, wrapped.length)
      const itemHeight = lineCount * preset.goalLineHeightMm + 1.1

      if (cursorY + itemHeight > maxY) {
        const remaining = group.items.length - i
        if (remaining > 0 && cursorY + 2.4 <= startY + height - 0.8) {
          doc.setFont('Roboto', 'normal')
          doc.setFontSize(Math.max(5.4, preset.goalFontSize - 0.8))
          doc.setTextColor(100, 116, 139)
          doc.text(`+${remaining} madde daha`, textX, cursorY + 1.2)
        }
        break
      }

      drawCheckbox(doc, x + 2.6, cursorY - 1.4, checkSize, item.completed, palette.accent)

      const linesToDraw = wrapped.slice(0, lineCount)
      if (wrapped.length > lineCount) {
        linesToDraw[lineCount - 1] = truncateText(
          `${linesToDraw[lineCount - 1]}…`,
          Math.max(12, linesToDraw[lineCount - 1].length),
        )
      }

      if (item.completed) {
        doc.setTextColor(148, 163, 184)
      } else {
        doc.setTextColor(30, 41, 59)
      }

      doc.setFont('Roboto', 'normal')
      doc.setFontSize(preset.goalFontSize)
      linesToDraw.forEach((line, lineIdx) => {
        const ly = cursorY + 0.5 + lineIdx * preset.goalLineHeightMm
        doc.text(line, textX, ly)
        if (item.completed) {
          const lw = doc.getTextWidth(line)
          doc.setDrawColor(148, 163, 184)
          doc.setLineWidth(0.18)
          doc.line(textX, ly - 0.75, textX + lw, ly - 0.75)
        }
      })

      cursorY += itemHeight
    }
  })
}

function buildSinglePagePdf(
  week: WeekPlan,
  stats: PlannerStats,
  fonts: CachedFonts,
  preset: LayoutPreset,
): { doc: jsPDF; finalY: number; maxTableBottomY: number } {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  })

  registerFonts(doc, fonts)

  const pageWidth = 297
  const pageHeight = 210
  const marginX = 8
  const topY = 7
  const bottomMargin = 6
  const contentWidth = pageWidth - marginX * 2 // 281 mm
  const bottomLimit = pageHeight - bottomMargin // 204 mm

  // Yazdırmaya uygun kesin beyaz arka plan
  doc.setFillColor(255, 255, 255)
  doc.rect(0, 0, pageWidth, pageHeight, 'F')

  const headerEndY = drawHeader(doc, week, stats, marginX, topY, contentWidth)
  const tableStartY = headerEndY + 2.2
  const maxTableBottomY = bottomLimit - preset.goalsHeight - 2.4
  const availableTableHeight = Math.max(80, maxTableBottomY - tableStartY)

  const timeColWidth = 24
  const dayColWidth = (contentWidth - timeColWidth) / 7
  const headRowHeight = 8.4
  const targetRowHeight = Math.max(
    18,
    (availableTableHeight - headRowHeight) / TIME_SLOT_ORDER.length,
  )

  const headRow = [
    'Zaman\nDilimi',
    ...DAY_ORDER.map((dayKey) => {
      const day = week.days[dayKey]
      const subtitle = day.subtitle.trim()
      return subtitle ? `${day.fullLabel}\n${truncateText(subtitle, 22)}` : day.fullLabel
    }),
  ]

  // Hücrelerin gerçek TimeBlock verisini indeksle
  const cellBlocks: Record<string, TimeBlock> = {}

  const bodyRows = TIME_SLOT_ORDER.map((slotId, rowIndex) => {
    const slotMeta = TIME_SLOT_META[slotId]
    const cells: string[] = [`${slotMeta.label}\n${slotMeta.defaultTime}`]
    DAY_ORDER.forEach((dayKey, colOffset) => {
      const block = week.days[dayKey].blocks[slotId]
      cellBlocks[`${rowIndex}-${colOffset + 1}`] = block
      // Metinleri didDrawCell içinde hassas konumlandırma & kırpma ile çizeceğiz
      cells.push('')
    })
    return cells
  })

  const columnStyles: Record<number, { cellWidth: number }> = {
    0: { cellWidth: timeColWidth },
  }
  for (let i = 1; i <= 7; i += 1) {
    columnStyles[i] = { cellWidth: dayColWidth }
  }

  autoTable(doc, {
    startY: tableStartY,
    margin: { top: topY, left: marginX, right: marginX, bottom: bottomMargin },
    tableWidth: contentWidth,
    theme: 'grid',
    head: [headRow],
    body: bodyRows,
    rowPageBreak: 'avoid',
    columnStyles,
    styles: {
      font: 'Roboto',
      fontSize: preset.bodyFontSize,
      cellPadding: preset.cellPadding,
      lineColor: [203, 213, 225],
      lineWidth: 0.2,
      valign: 'top',
      overflow: 'linebreak',
      textColor: [30, 41, 59],
    },
    headStyles: {
      font: 'Roboto',
      fontStyle: 'bold',
      fontSize: preset.headFontSize,
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
      halign: 'center',
      valign: 'middle',
      cellPadding: { top: 1.4, bottom: 1.4, left: 1.0, right: 1.0 },
      minCellHeight: headRowHeight,
      lineColor: [148, 163, 184],
      lineWidth: 0.22,
    },
    bodyStyles: {
      minCellHeight: targetRowHeight,
    },
    willDrawCell: (data) => {
      if (data.section === 'head' && data.column.index > 0) {
        data.cell.text = []
        return
      }
      if (data.section === 'body') {
        if (data.column.index === 0) {
          data.cell.styles.fillColor = [248, 250, 252]
          data.cell.styles.valign = 'middle'
          data.cell.styles.halign = 'center'
          data.cell.styles.fontStyle = 'bold'
          data.cell.text = []
          return
        }
        const block = cellBlocks[`${data.row.index}-${data.column.index}`]
        if (block) {
          const palette = PDF_CATEGORY_PALETTE[block.category]
          data.cell.styles.fillColor = block.completed
            ? palette.bgDone
            : palette.bg
          data.cell.text = []
        }
      }
    },
    didDrawCell: (data) => {
      // Başlık hücrelerini iki katmanlı (Gün kalın + alt başlık küçük normal) çiz
      if (data.section === 'head' && data.column.index > 0) {
        const day = week.days[DAY_ORDER[data.column.index - 1]]
        const cx = data.cell.x + data.cell.width / 2
        const subtitle = truncateText(day.subtitle, 22)

        doc.setFont('Roboto', 'bold')
        doc.setFontSize(preset.headFontSize)
        doc.setTextColor(15, 23, 42)
        if (subtitle) {
          doc.text(day.fullLabel, cx, data.cell.y + 3.4, { align: 'center' })
          doc.setFont('Roboto', 'normal')
          doc.setFontSize(Math.max(5.0, preset.headFontSize - 1.9))
          doc.setTextColor(71, 85, 105)
          doc.text(subtitle, cx, data.cell.y + 6.4, { align: 'center' })
        } else {
          doc.text(day.fullLabel, cx, data.cell.y + data.cell.height / 2 + 1.0, {
            align: 'center',
          })
        }
        return
      }

      if (data.section !== 'body') return

      // Sol sütun: Zaman dilimi adı + saat aralığı
      if (data.column.index === 0) {
        const slotId = TIME_SLOT_ORDER[data.row.index]
        const slotMeta = TIME_SLOT_META[slotId]
        const cx = data.cell.x + data.cell.width / 2
        const cy = data.cell.y + data.cell.height / 2
        doc.setFont('Roboto', 'bold')
        doc.setFontSize(preset.headFontSize - 0.3)
        doc.setTextColor(30, 41, 59)
        const labelLines = doc.splitTextToSize(
          slotMeta.label,
          data.cell.width - 2.6,
        ) as string[]
        const totalBlockH = labelLines.length * preset.lineHeightMm + 3.2
        let ly = cy - totalBlockH / 2 + 2.0
        labelLines.forEach((line) => {
          doc.text(line, cx, ly, { align: 'center' })
          ly += preset.lineHeightMm
        })
        doc.setFont('Roboto', 'normal')
        doc.setFontSize(preset.metaFontSize)
        doc.setTextColor(100, 116, 139)
        doc.text(slotMeta.defaultTime, cx, ly + 0.5, { align: 'center' })
        return
      }

      const block = cellBlocks[`${data.row.index}-${data.column.index}`]
      if (!block) return

      const palette = PDF_CATEGORY_PALETTE[block.category]
      const catMeta = CATEGORY_META[block.category]
      const slotMeta = TIME_SLOT_META[block.slotId]

      // Sol kenarda kategori rengi şeridi
      doc.setFillColor(palette.accent[0], palette.accent[1], palette.accent[2])
      doc.rect(data.cell.x, data.cell.y, 1.05, data.cell.height, 'F')

      const padX = preset.cellPadding + 0.7
      const padTop = preset.cellPadding
      const innerX = data.cell.x + padX
      const innerWidth = data.cell.width - padX - preset.cellPadding
      const maxCellY = data.cell.y + data.cell.height - preset.cellPadding

      // Sağ üst küçük vektörel onay kutusu
      const checkSize = 2.25
      drawCheckbox(
        doc,
        data.cell.x + data.cell.width - preset.cellPadding - checkSize,
        data.cell.y + padTop,
        checkSize,
        block.completed,
        palette.accent,
      )

      // Kategori + özel saat üst satırı
      let cursorY = data.cell.y + padTop + 2.0
      const hasCustomTime =
        block.timeRange.trim() !== '' &&
        block.timeRange.trim() !== slotMeta.defaultTime
      const metaLabel = hasCustomTime
        ? `${catMeta.label} • ${block.timeRange}`
        : catMeta.label

      doc.setFont('Roboto', 'bold')
      doc.setFontSize(preset.metaFontSize)
      doc.setTextColor(
        block.completed ? 148 : palette.labelText[0],
        block.completed ? 163 : palette.labelText[1],
        block.completed ? 184 : palette.labelText[2],
      )
      const metaLines = doc.splitTextToSize(
        metaLabel,
        Math.max(8, innerWidth - checkSize - 1.4),
      ) as string[]
      doc.text(metaLines[0] ?? '', innerX, cursorY)
      cursorY += preset.metaFontSize * 0.42 + 1.2

      // Başlık (Kalın)
      doc.setFont('Roboto', 'bold')
      doc.setFontSize(preset.titleFontSize)
      if (block.completed) {
        doc.setTextColor(120, 134, 150)
      } else {
        doc.setTextColor(15, 23, 42)
      }
      const titleLines = doc.splitTextToSize(
        block.title.replace(/\s+/g, ' ').trim(),
        innerWidth,
      ) as string[]
      const visibleTitleLines = titleLines.slice(0, preset.maxTitleLines)
      for (const line of visibleTitleLines) {
        if (cursorY > maxCellY) break
        doc.text(line, innerX, cursorY)
        if (block.completed) {
          const lw = doc.getTextWidth(line)
          doc.setDrawColor(148, 163, 184)
          doc.setLineWidth(0.18)
          doc.line(innerX, cursorY - 0.85, innerX + lw, cursorY - 0.85)
        }
        cursorY += preset.titleLineHeightMm
      }

      // Açıklama (Normal)
      if (block.description.trim() && cursorY + 0.5 <= maxCellY) {
        cursorY += 0.4
        doc.setFont('Roboto', 'normal')
        doc.setFontSize(preset.bodyFontSize)
        if (block.completed) {
          doc.setTextColor(148, 163, 184)
        } else {
          doc.setTextColor(71, 85, 105)
        }
        const descLines = doc.splitTextToSize(
          truncateText(block.description, preset.maxDescChars),
          innerWidth,
        ) as string[]
        for (let i = 0; i < descLines.length; i += 1) {
          if (cursorY > maxCellY) break
          let line = descLines[i]
          const isLastFitting =
            i < descLines.length - 1 &&
            cursorY + preset.lineHeightMm > maxCellY
          if (isLastFitting) {
            line = truncateText(line, Math.max(8, line.length - 2))
            if (!line.endsWith('…')) line = `${line}…`
          }
          doc.text(line, innerX, cursorY)
          cursorY += preset.lineHeightMm
          if (isLastFitting) break
        }
      }
    },
  })

  const lastTable = (
    doc as unknown as { lastAutoTable?: { finalY?: number } }
  ).lastAutoTable
  const finalY = lastTable?.finalY ?? maxTableBottomY

  return { doc, finalY, maxTableBottomY }
}

export async function exportWeekPlanToPdf(
  week: WeekPlan,
  stats: PlannerStats,
): Promise<string> {
  const fonts = await loadFonts()

  let chosenDoc: jsPDF | null = null
  let chosenPreset: LayoutPreset = LAYOUT_PRESETS[LAYOUT_PRESETS.length - 1]
  let chosenFinalY = 0

  for (const preset of LAYOUT_PRESETS) {
    const attempt = buildSinglePagePdf(week, stats, fonts, preset)
    const fitsSinglePage =
      attempt.doc.getNumberOfPages() === 1 &&
      attempt.finalY <= attempt.maxTableBottomY + 0.5

    chosenDoc = attempt.doc
    chosenPreset = preset
    chosenFinalY = attempt.finalY

    if (fitsSinglePage) {
      break
    }
  }

  if (!chosenDoc) {
    throw new Error('PDF belgesi oluşturulamadı.')
  }

  // Eğer ekstrem durumda 2. sayfa oluştuysa kesinlikle 1 sayfada tut
  while (chosenDoc.getNumberOfPages() > 1) {
    chosenDoc.deletePage(chosenDoc.getNumberOfPages())
  }
  chosenDoc.setPage(1)

  const bottomLimit = 204
  const goalsStartY = Math.min(
    Math.max(chosenFinalY + 2.2, bottomLimit - chosenPreset.goalsHeight),
    bottomLimit - 24,
  )
  const actualGoalsHeight = Math.max(24, bottomLimit - goalsStartY)

  drawGoalsStrip(
    chosenDoc,
    week.goalGroups,
    8,
    goalsStartY,
    281,
    actualGoalsHeight,
    chosenPreset,
  )

  const slug = slugifyTurkish(week.dateRangeLabel)
  const filename = `haftalik-plan-${slug}.pdf`
  chosenDoc.save(filename)
  return filename
}

import { format, terms, trip } from './pricing.js'

// Minimal two-page PDF for this fixed English template. ASCII keeps byte offsets
// exact for xref and uses standard built-in PDF fonts without fetching assets.
function ascii(text) {
  return String(text)
    .replaceAll('½', '.5')
    .replaceAll('·', ' / ')
    .replaceAll('×', 'x')
    .replace(/[–—]/g, '-')
    .replace(/[‘’]/g, "'")
    .replace(/[^ -~]/g, ' ')
}
function wrap(text, limit) {
  const lines = ['']
  for (const word of ascii(text).split(/\s+/)) {
    if (lines.at(-1).length + word.length + 1 > limit) lines.push('')
    lines[lines.length - 1] += (lines.at(-1) ? ' ' : '') + word
  }
  return lines
}

function page(title, index) {
  let commands = ''
  const dark = '0.06 0.18 0.19',
    sea = '0.03 0.37 0.37',
    white = '1 1 1'
  function rect(x, y, w, h, color) {
    commands += color + ' rg ' + [x, 842 - y - h, w, h].join(' ') + ' re f\n'
  }
  function text(x, y, size, value, face = 1, color = dark) {
    const safe = ascii(value).replace(/[\\()]/g, '\\$&')
    commands +=
      'BT ' +
      color +
      ' rg /F' +
      face +
      ' ' +
      size +
      ' Tf ' +
      x +
      ' ' +
      (842 - y) +
      ' Td (' +
      safe +
      ') Tj ET\n'
  }
  rect(0, 0, 595, 105, dark)
  text(38, 32, 11, 'Z-TOUR     /     ' + trip.agency.toUpperCase(), 2, white)
  text(38, 78, 32, title, 3, white)
  text(417, 32, 10, trip.reference, 2, white)
  rect(38, 793, 519, 1, sea)
  text(
    38,
    815,
    10,
    'FICTIONAL DEMO     /     No booking, payment or availability confirmed',
    2,
    sea,
  )
  text(523, 815, 10, index + ' / 2', 2, sea)
  return { text, rect, sea, dark, finish: () => commands }
}

function pages(q, days) {
  const front = page('Hunza Valley   /   Sample quote', 1)
  const { text, rect, sea } = front
  text(
    38,
    136,
    14,
    trip.dates + '    /    ' + q.selection.origin + '    /    ' + q.partyText,
    2,
  )
  text(
    38,
    157,
    11,
    q.stay + '    /    ' + q.transport + '    /    9 days, 8 nights',
  )
  text(
    38,
    178,
    10,
    'Updated ' +
      trip.revised +
      '    /    ' +
      (q.expired ? 'EXPIRED' : 'Valid through ' + trip.validity + ' PKT'),
    2,
    sea,
  )
  rect(38, 202, 519, 29, '0.90 0.94 0.93')
  text(49, 221, 10, 'SERVICE', 2, sea)
  text(253, 221, 10, 'QUANTITY x RATE (PKR)', 2, sea)
  text(465, 221, 10, 'COST (PKR)', 2, sea)
  let y = 252
  for (const row of q.rows) {
    text(49, y, 11, row.title)
    text(253, y, 10, row.quantity + ' ' + row.basis + ' x ' + format(row.unit))
    text(465, y, 11, format(row.amount), 2)
    y += 24
  }
  rect(38, y - 4, 519, 55, '0.998 0.88 0.65')
  text(49, y + 19, 15, 'Known estimate     PKR ' + format(q.total), 2)
  text(49, y + 38, 10, 'Approx. PKR ' + format(q.average) + ' per traveler')
  y += 78
  text(38, y, 11, 'EXCLUDED OR PENDING', 2, sea)
  for (const line of wrap(q.unknown, 88)) {
    y += 15
    text(38, y, 10, line)
  }
  y += 24
  text(38, y, 11, 'TRAVEL ARRANGEMENTS', 2, sea)
  const details = [
    'Each guest has a bed. Partly occupied rooms cost the full rate. Child prices apply at ages 2 to 11.',
    q.selection.origin === 'Lahore'
      ? 'Lahore coach seats before and after the nine-day itinerary are included. Additional nights are extra.'
      : 'Pickup and return in Islamabad.',
    ...terms.slice(1, 3).map(([, body]) => body),
  ]
  for (const detail of details) {
    for (const line of wrap(detail, 91)) {
      y += 14
      text(38, y, 10, line)
    }
    y += 5
  }
  if (y > 793) throw Error('Quote too long')
  const back = page('Nine days in Hunza', 2)
  y = 134
  for (const [i, day] of days.entries()) {
    back.text(38, y, 11, '0' + (i + 1), 2, sea)
    back.text(71, y, 12, day.name, 2)
    back.text(440, y, 10, day.time, 2, sea)
    y += 15
    const detail =
      day.depart +
      ' / ' +
      (day.hotel ? 'Stay at ' + day.hotel : 'Return to Islamabad') +
      '.'
    for (const line of wrap(detail, 85)) {
      back.text(71, y, 10, line)
      y += 13
    }
    y += 15
  }
  for (const [heading, body] of terms.slice(3)) {
    back.text(38, y, 11, heading.toUpperCase(), 2, sea)
    for (const line of wrap(body, 90)) {
      y += 15
      back.text(38, y, 10, line)
    }
    y += 25
  }
  if (y > 793) throw Error('Itinerary too long')
  return [front.finish(), back.finish()]
}

export function quotationPDF(quote, days) {
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Count 2 /Kids [6 0 R 8 0 R] >>',
    ...['Helvetica', 'Helvetica-Bold', 'Times-Roman'].map(
      (name) => '<< /Type /Font /Subtype /Type1 /BaseFont /' + name + ' >>',
    ),
  ]
  for (const content of pages(quote, days)) {
    objects.push(
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ' +
        (objects.length + 2) +
        ' 0 R >>',
    )
    objects.push(
      '<< /Length ' + content.length + ' >>\nstream\n' + content + 'endstream',
    )
  }
  let result = '%PDF-1.4\n'
  let xref = 'xref\n0 ' + (objects.length + 1) + '\n0000000000 65535 f \n'
  for (const [i, object] of objects.entries()) {
    xref += String(result.length).padStart(10, '0') + ' 00000 n \n'
    result += i + 1 + ' 0 obj\n' + object + '\nendobj\n'
  }
  const tail =
    'trailer\n<< /Size ' +
    (objects.length + 1) +
    ' /Root 1 0 R >>\nstartxref\n' +
    result.length +
    '\n%%EOF\n'
  return new Blob([result, xref, tail], { type: 'application/pdf' })
}

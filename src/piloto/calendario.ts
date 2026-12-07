import { MARCA } from '@/lib/marca'

/** Descarga la quedada del viernes como .ics (nada sale del móvil). */
export function calendario() {
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${MARCA}//Piloto//ES`, 'BEGIN:VEVENT',
    'UID:piloto-fuerza@movi', 'DTSTART:20261127T070000Z', 'DTEND:20261127T073000Z',
    'SUMMARY:Fuerza en las máquinas con Ana', 'LOCATION:Junto al cartel de las máquinas · Dehesa',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'fuerza-con-ana.ics'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

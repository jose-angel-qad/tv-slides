import type { Attachment } from '../../components/content/AttachmentView.vue'

// Placeholder attachments for the Highlight and Company update stories (generic artwork, not a real
// company). Colors live inside the files, as in a real upload; they are content, not UI tokens.

const enc = (svg: string) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`

// A landscape photo stand-in: sky, hills, a lake.
export const landscapePhoto: Attachment = {
  kind: 'image',
  alt: 'Aerial view of a town next to a lake',
  src: enc(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1130" viewBox="0 0 1600 1130"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FB6E8"/><stop offset="1" stop-color="#D8ECFA"/></linearGradient></defs><rect width="1600" height="1130" fill="url(#s)"/><path d="M0 420 Q300 330 620 400 T1300 360 T1600 390 V1130 H0Z" fill="#6E8F6A"/><path d="M0 560 Q420 470 860 540 T1600 520 V1130 H0Z" fill="#4E7A4B"/><ellipse cx="980" cy="720" rx="520" ry="170" fill="#8CA89A"/><path d="M0 860 Q500 780 1000 860 T1600 840 V1130 H0Z" fill="#3D6B3A"/><g fill="#D9D2C5">${Array.from({ length: 40 }, (_, i) => `<rect x="${60 + (i % 10) * 52}" y="${470 + Math.floor(i / 10) * 40}" width="34" height="24" rx="3"/>`).join('')}</g></svg>`,
  ),
}

// A wide 3:2 photo stand-in: a stone building under a sky.
export const buildingPhoto: Attachment = {
  kind: 'image',
  alt: 'Stone church with two bell towers',
  src: enc(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="1000" viewBox="0 0 1500 1000"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5E94D1"/><stop offset="1" stop-color="#E9EEF2"/></linearGradient></defs><rect width="1500" height="1000" fill="url(#s)"/><rect x="0" y="560" width="1500" height="440" fill="#CDB89A"/><rect x="520" y="240" width="460" height="560" fill="#C9AE88"/><rect x="560" y="120" width="120" height="300" fill="#BFA27A"/><rect x="820" y="120" width="120" height="300" fill="#BFA27A"/><circle cx="620" cy="120" r="60" fill="#9C8F86"/><circle cx="880" cy="120" r="60" fill="#9C8F86"/><path d="M700 800 V650 A50 50 0 0 1 800 650 V800Z" fill="#7A4A2E"/><rect x="0" y="880" width="1500" height="120" fill="#A8946F"/></svg>`,
  ),
}

// A portrait poster.
export const portraitPoster: Attachment = {
  kind: 'image',
  alt: 'Lift safe poster: bend your knees',
  src: enc(
    `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" viewBox="0 0 900 1200"><rect width="900" height="1200" fill="#1F4E79"/><circle cx="700" cy="250" r="150" fill="#F2B134"/><text x="80" y="620" font-family="Inter, Arial, sans-serif" font-size="110" font-weight="700" fill="#FFFFFF">Lift safe</text><rect x="80" y="700" width="740" height="10" fill="#FFFFFF" opacity="0.4"/><text x="80" y="800" font-family="Inter, Arial, sans-serif" font-size="48" fill="#FFFFFF">Bend your knees.</text></svg>`,
  ),
}

// A landscape announcement.
export const landscapeNotice: Attachment = {
  kind: 'image',
  alt: 'Holiday schedule: plant closed December 25 and January 1',
  src: enc(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900"><rect width="1600" height="900" fill="#1F4E79"/><circle cx="1310" cy="200" r="144" fill="#F2B134"/><text x="128" y="430" font-family="Inter, Arial, sans-serif" font-size="90" font-weight="700" fill="#FFFFFF">Holiday schedule</text><rect x="128" y="558" width="1344" height="11" fill="#FFFFFF" opacity="0.4"/><text x="128" y="666" font-family="Inter, Arial, sans-serif" font-size="40" fill="#FFFFFF">Plant closed Dec 25 and Jan 1. Overtime sign-up in the break room.</text></svg>`,
  ),
}

// PDF pages: white paper with a heading and lines of text.
const pdfPage = (n: number) =>
  enc(
    `<svg xmlns="http://www.w3.org/2000/svg" width="850" height="1100" viewBox="0 0 850 1100"><rect width="850" height="1100" fill="#FFFFFF"/><rect x="70" y="80" width="710" height="8" fill="#1F4E79"/><text x="70" y="170" font-family="Inter, Arial, sans-serif" font-size="56" font-weight="700" fill="#1A1A1A">Safety bulletin</text><text x="70" y="230" font-family="Inter, Arial, sans-serif" font-size="30" fill="#555555">Page ${n}: safe lifting</text>${Array.from({ length: 14 }, (_, i) => `<rect x="70" y="${300 + i * 48}" width="${i % 4 === 3 ? 420 : 710}" height="18" rx="4" fill="#D9DDE3"/>`).join('')}</svg>`,
  )

export const pdfFile = (pageCount: number): Attachment => ({
  kind: 'pdf',
  pages: Array.from({ length: pageCount }, (_, i) => ({ src: pdfPage(i + 1), alt: `Safety bulletin, page ${i + 1}` })),
})

// Long text as people paste it: one paragraph, no hierarchy.
export const longText =
  'Santo Domingo de Guzmán, Oaxaca de Juárez, Oaxaca, México. Thank you to every team that joined the community day this weekend. ' +
  'Volunteers from all three shifts painted the school, planted trees along the river and served lunch to more than four hundred families. ' +
  'Photos from the day are on the board by the cafeteria, and you can add yours in the Redzone app under Chats. ' +
  'The next community day is in March: talk to your shift leader if you want to help plan it, bring ideas for the projects, or sign up as a volunteer for the morning or the afternoon group. ' +
  'Remember to wear closed shoes and bring water, sunscreen and a hat. Transportation leaves from the main parking lot at 7:30 AM and returns at 4:00 PM. ' +
  'Families are welcome, and children under twelve must stay with an adult at all times. Thank you again for making this plant part of the community.'

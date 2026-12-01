import type { NewUser, WelcomeData } from './types'
import amara from '../../assets/mock/avatars/amara-okoye.jpg'
import kwame from '../../assets/mock/avatars/kwame-mensah.jpg'
import daniel from '../../assets/mock/avatars/daniel-novak.jpg'

// Users created this week at a fictional site. Three have a photo; the rest show their initials,
// as in Redzone when a user has not added one.
const people: NewUser[] = [
  { id: 'u1', name: 'Amara Okoye', photo: amara },
  { id: 'u2', name: 'Kwame Mensah', photo: kwame },
  { id: 'u3', name: 'Daniel Novak', photo: daniel },
  { id: 'u4', name: 'Sofía Ramírez Ortega' },
  { id: 'u5', name: 'Priya Natarajan' },
  { id: 'u6', name: 'Marcus Lee' },
  { id: 'u7', name: 'Elena Petrova' },
  { id: 'u8', name: 'Jamal Carter' },
  { id: 'u9', name: 'Mei Chen' },
  { id: 'u10', name: 'Luis Fernando Castillo Mendoza' },
  { id: 'u11', name: 'Hannah Schultz' },
  { id: 'u12', name: 'Tomás Silva' },
  { id: 'u13', name: "Grace O'Brien" },
  { id: 'u14', name: 'Rafael Duarte' },
]

const location = 'Plant 2'

export const welcomeOne: WelcomeData = { location, users: people.slice(0, 1) }
export const welcomeThree: WelcomeData = { location, users: people.slice(0, 3) }
export const welcomeSix: WelcomeData = { location, users: people.slice(0, 6), currentIndex: 0 }
export const welcomeNine: WelcomeData = { location, users: people.slice(0, 9), currentIndex: 4 }
// More than 9: the grid shows the next row cut at the bottom and scrolls as the highlight moves.
export const welcomeFourteen: WelcomeData = { location, users: people, currentIndex: 1 }
export const welcomeFourteenLater: WelcomeData = { location, users: people, currentIndex: 10 }
export const welcomeEmpty: WelcomeData = { location, users: [] }
export const welcomeLoading: WelcomeData = { location, users: [], loading: true }

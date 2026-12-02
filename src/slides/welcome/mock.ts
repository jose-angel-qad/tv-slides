import type { NewUser, WelcomeData } from './types'
import marcus from '../../assets/mock/avatars/marcus-johnson.jpg'
import andre from '../../assets/mock/avatars/andre-williams.jpg'
import sofia from '../../assets/mock/avatars/sofia-ramirez-ortega.jpg'
import emily from '../../assets/mock/avatars/emily-carter.jpg'
import luis from '../../assets/mock/avatars/luis-fernando-castillo-mendoza.jpg'
import ryan from '../../assets/mock/avatars/ryan-mitchell.jpg'
import kevin from '../../assets/mock/avatars/kevin-oconnor.jpg'
import minh from '../../assets/mock/avatars/minh-nguyen.jpg'
import thomas from '../../assets/mock/avatars/thomas-becker.jpg'

// Users created this week at a fictional site. Names match the people in the photos. Five have no
// photo and show their initials on an avatar color, as in Redzone when a user has not added one.
// Two long names show the one-line ellipsis in the grid.
const people: NewUser[] = [
  { id: 'u1', name: 'Marcus Johnson', photo: marcus },
  { id: 'u2', name: 'Sofía Ramírez Ortega', photo: sofia },
  { id: 'u3', name: 'Minh Nguyen', photo: minh },
  { id: 'u4', name: 'Emily Carter', photo: emily },
  { id: 'u5', name: 'Daniela Morales', avatarColor: 6 },
  { id: 'u6', name: 'Luis Fernando Castillo Mendoza', photo: luis },
  { id: 'u7', name: 'Kevin O’Connor', photo: kevin },
  { id: 'u8', name: 'Aaliyah Brooks', avatarColor: 5 },
  { id: 'u9', name: 'Andre Williams', photo: andre },
  { id: 'u10', name: 'Christopher Montgomery-Whitfield' },
  { id: 'u11', name: 'Mei Chen' },
  { id: 'u12', name: 'Ryan Mitchell', photo: ryan },
  { id: 'u13', name: 'Valentina Gutiérrez' },
  { id: 'u14', name: 'Thomas Becker', photo: thomas },
]

const location = 'Plant 2'

export const welcomeOne: WelcomeData = { location, users: people.slice(0, 1) }
export const welcomeThree: WelcomeData = { location, users: [people[0], people[5], people[4]] }
export const welcomeSix: WelcomeData = { location, users: people.slice(0, 6), currentIndex: 0 }
export const welcomeNine: WelcomeData = { location, users: people.slice(0, 9), currentIndex: 4 }
// More than 9: the grid shows the next row cut at the bottom and scrolls as the highlight moves.
export const welcomeFourteen: WelcomeData = { location, users: people, currentIndex: 1 }
export const welcomeFourteenLater: WelcomeData = { location, users: people, currentIndex: 9 }
export const welcomeEmpty: WelcomeData = { location, users: [] }
export const welcomeLoading: WelcomeData = { location, users: [], loading: true }

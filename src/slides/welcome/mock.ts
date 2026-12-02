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
import kevinSmall from '../../assets/mock/avatars/kevin-oconnor-small.jpg'
import logo from '../../assets/mock/logos/northfield-foods.svg'
import logoDark from '../../assets/mock/logos/northfield-foods-dark.svg'

// Users created this week at a fictional site. Names match the people in the photos. Five have no
// photo and show their initials on an avatar color, as in Redzone when a user has not added one.
// Two long names show the one-line ellipsis in the grid. Job titles come from the user profile;
// Kevin O’Connor has none, to show that names still line up.
const people: NewUser[] = [
  { id: 'u1', name: 'Marcus Johnson', photo: marcus, jobTitle: 'Line lead, packaging' },
  { id: 'u2', name: 'Sofía Ramírez Ortega', photo: sofia, jobTitle: 'Quality technician' },
  { id: 'u3', name: 'Minh Nguyen', photo: minh, jobTitle: 'Maintenance technician' },
  { id: 'u4', name: 'Emily Carter', photo: emily, jobTitle: 'Production scheduler' },
  { id: 'u5', name: 'Daniela Morales', avatarColor: 6, jobTitle: 'Machine operator' },
  { id: 'u6', name: 'Luis Fernando Castillo Mendoza', photo: luis, jobTitle: 'Process engineer' },
  { id: 'u7', name: 'Kevin O’Connor', photo: kevin },
  { id: 'u8', name: 'Aaliyah Brooks', avatarColor: 5, jobTitle: 'EHS coordinator' },
  { id: 'u9', name: 'Andre Williams', photo: andre, jobTitle: 'Shift supervisor' },
  { id: 'u10', name: 'Christopher Montgomery-Whitfield', jobTitle: 'Continuous improvement manager' },
  { id: 'u11', name: 'Mei Chen', jobTitle: 'Sanitation lead' },
  { id: 'u12', name: 'Ryan Mitchell', photo: ryan, jobTitle: 'Electrician' },
  { id: 'u13', name: 'Valentina Gutiérrez', jobTitle: 'Quality assurance supervisor' },
  { id: 'u14', name: 'Thomas Becker', photo: thomas, jobTitle: 'Plant manager' },
]

const location = 'Plant 2'
const companyLogo = { light: logo, dark: logoDark, name: 'Northfield Foods' }

export const welcomeOne: WelcomeData = { location, companyLogo, users: people.slice(0, 1) }
export const welcomeThree: WelcomeData = { location, companyLogo, users: [people[0], people[5], people[4]] }
export const welcomeSix: WelcomeData = { location, companyLogo, users: people.slice(0, 6), currentIndex: 0 }
export const welcomeNine: WelcomeData = { location, companyLogo, users: people.slice(0, 9), currentIndex: 4 }
// More than 9: the grid shows the next row cut at the bottom and scrolls as the highlight moves.
export const welcomeFourteen: WelcomeData = { location, companyLogo, users: people, currentIndex: 1 }
export const welcomeFourteenLater: WelcomeData = { location, companyLogo, users: people, currentIndex: 9 }
export const welcomeEmpty: WelcomeData = { location, users: [] }
export const welcomeLoading: WelcomeData = { location, users: [], loading: true }
// Job titles on: below each name, up to two lines.
export const welcomeTitles: WelcomeData = { ...welcomeNine, showJobTitles: true }
// No company logo: the top bar shows only "New this week".
export const welcomeNoLogo: WelcomeData = { location, users: people.slice(0, 9), currentIndex: 4 }
// The highlighted user's photo is small (240 px): square instead of portrait.
export const welcomeSmallPhoto: WelcomeData = {
  location,
  companyLogo,
  users: people.slice(0, 9).map((u) => (u.id === 'u7' ? { ...u, photo: kevinSmall } : u)),
  currentIndex: 6,
}

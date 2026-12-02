export interface NewUser {
  id: string
  name: string
  photo?: string
  /** Avatar color (1 to 6) when the system assigns one; otherwise it comes from the name. */
  avatarColor?: number
  /** Job title from the user's profile. Shown below the name; without one only the name shows. */
  jobTitle?: string
}

export interface WelcomeData {
  /** The location, site or organization the users were created in. Shown in the header. */
  location: string
  /** Users created this week, in creation order. */
  users: NewUser[]
  /** The highlighted user. It moves to the next one each time the slide comes back in the rotation. */
  currentIndex?: number
  /** Company logo in the top bar, for Light, and its Dark variant. Optional: without one, the top
   *  bar shows only "New this week!". */
  companyLogo?: { light: string; dark?: string; name: string }
  loading?: boolean
}

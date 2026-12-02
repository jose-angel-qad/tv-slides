export interface NewUser {
  id: string
  name: string
  photo?: string
  /** Avatar color (1 to 6) when the system assigns one; otherwise it comes from the name. */
  avatarColor?: number
}

export interface WelcomeData {
  /** The location, site or organization the users were created in. Shown in the header. */
  location: string
  /** Users created this week, in creation order. */
  users: NewUser[]
  /** The highlighted user. It moves to the next one each time the slide comes back in the rotation. */
  currentIndex?: number
  loading?: boolean
}

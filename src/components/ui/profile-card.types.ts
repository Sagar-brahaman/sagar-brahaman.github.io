export interface ProfileCardStat {
  label: string
  value: string | number
  kind?: 'rating'
}

export interface ProfileCardProps {
  name: string
  description?: string
  imageSrc?: string | null
  imageAlt?: string
  verified?: boolean
  verifiedLabel?: string
  stats?: readonly ProfileCardStat[]
  contactLabel?: string
  saveLabel?: string
}

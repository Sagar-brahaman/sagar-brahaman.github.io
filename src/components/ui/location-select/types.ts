import type { PhoneCountry } from '../phone-input/types'
import type { SelectProps } from '../select/types'

export type LocationSelectProps = Pick<SelectProps, 'id' | 'name' | 'form' | 'label' | 'placeholder' | 'size' | 'appearance' | 'required' | 'disabled' | 'clearable' | 'error'>

export type CountrySelectPrefix = 'flag' | 'icon' | 'code' | 'calling-code' | 'none'

export interface CountrySelectProps extends LocationSelectProps {
  locale?: string
  countries?: readonly PhoneCountry[]
  countryNames?: Partial<Record<PhoneCountry, string>>
  prefix?: CountrySelectPrefix
  showFlag?: boolean
  showCountryCode?: boolean
  showCallingCode?: boolean
}

export type TimeZoneGroupBy = 'region' | 'offset' | 'none'
export type TimeZoneSelectPrefix = 'icon' | 'offset' | 'none'

export interface TimeZoneSelectProps extends LocationSelectProps {
  locale?: string
  searchable?: boolean
  timeZones?: readonly string[]
  suggestedZones?: readonly string[]
  prefix?: TimeZoneSelectPrefix
  groupBy?: TimeZoneGroupBy
  showOffset?: boolean
  showTime?: boolean
  detect?: boolean
  date?: Date
}

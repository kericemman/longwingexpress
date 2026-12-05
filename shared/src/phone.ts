import {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
  isPossiblePhoneNumber,
  type CountryCode,
} from 'libphonenumber-js';
export {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
  isPossiblePhoneNumber,
  type CountryCode,
};
export function normalizeTelephone(value: string, country: CountryCode = 'KE') {
  return value.trim() ? (parsePhoneNumberFromString(value, country)?.number ?? value.trim()) : '';
}

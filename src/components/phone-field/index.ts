export * from "./phone-field";
// Straight from the server-safe module: through phone-field.tsx ("use client") it would be a client reference.
export {
  getPhoneCallingCode,
  getPhoneCountries,
  isPhoneCountryCode,
  isValidPhoneNumber,
  parsePhoneNumber,
  type ParsedPhoneNumber,
  type PhoneCountryCode,
} from "./phone-number";

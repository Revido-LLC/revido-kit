// Straight from the server-safe module: through address-fields.tsx ("use client") it would be a client reference.
export {
  addressFormatFor,
  changeAddressCountry,
  findSubdivision,
  formatAddressLines,
  getAddressCountries,
  HOUSE_NUMBER_ADDITION_COUNTRIES,
  HOUSE_NUMBER_COUNTRIES,
  isAddressCountry,
  normalizePostcode,
  validateAddress,
  validatePostcode,
  type AddressCountry,
  type AddressFieldLabel,
  type AddressFieldName,
  type AddressFieldSpec,
  type AddressFormat,
  type AddressFormatOptions,
  type AddressIssue,
  type AddressSubdivision,
  type AddressValue,
} from "./address-format";
export { addressMessagesNl } from "./address-messages";
export {
  AddressFields,
  type AddressFieldsChangeDetails,
  type AddressFieldsField,
  type AddressFieldsProps,
  type AddressFieldsValidation,
} from "./address-fields";

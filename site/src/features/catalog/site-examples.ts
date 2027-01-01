import type {RegistryExample} from './pair-examples';

/** Examples this site adds because they need the site itself: the address form guesses a country from the visitor's request. */
export const SITE_EXAMPLES: Record<string, RegistryExample> = {
  'address-fields': {
    name: 'Start with the visitor’s country',
    description: 'Pass the country your server saw as `suggestedCountry`. People can still choose another one.',
    code: '<AddressFields value={address} onChange={setAddress} suggestedCountry={countryFromRequest} />',
  },
};

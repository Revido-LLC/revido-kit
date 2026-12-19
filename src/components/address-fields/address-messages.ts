import type { KitMessages } from "../../lib/messages";

/**
 * Dutch copy for AddressFields: field labels for every country, the group name and the errors.
 * The Kit doesn't choose an app language; merge this into the catalog you pass to `KitProvider`
 * when the app runs in Dutch: `<KitProvider locale="nl-NL" messages={{ ...addressMessagesNl, ...appNl }}>`.
 */
export const addressMessagesNl = {
  Address: "Adres",
  Country: "Land",
  Street: "Straat",
  "Street address": "Straat en huisnummer",
  "House number": "Huisnummer",
  Addition: "Toevoeging",
  "Apartment, suite, etc.": "Appartement, verdieping, etc.",
  "Address line 3": "Adresregel 3",
  City: "Plaats",
  District: "District",
  "Post town": "Plaats",
  Suburb: "Wijk",
  Neighbourhood: "Buurt",
  Townland: "Townland",
  "Village / township": "Dorp / gemeente",
  Area: "Gebied",
  County: "Graafschap",
  Department: "Departement",
  "Do/Si": "Do/Si",
  Emirate: "Emiraat",
  Island: "Eiland",
  Oblast: "Oblast",
  Parish: "Parochie",
  Prefecture: "Prefectuur",
  Province: "Provincie",
  State: "Staat",
  "Postal code": "Postcode",
  "ZIP code": "Postcode (ZIP)",
  "PIN code": "Postcode (PIN)",
  Eircode: "Eircode",
  "Sorting code": "Sorteercode",
  "{label} is required.": "{label} is verplicht.",
  "Use a format like {example}.": "Gebruik de notatie {example}.",
  "Choose an option from the list.": "Kies een optie uit de lijst.",
  "Use at most {maxLength} characters.": "Gebruik maximaal {maxLength} tekens.",
  "{postcode} is in {state}.": "{postcode} ligt in {state}.",
  "This state doesn't match the postal code.": "Deze staat past niet bij de postcode.",
} as const satisfies KitMessages;

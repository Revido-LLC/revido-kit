# Third-party notices

The bundled Inter font files are distributed under the SIL Open Font License 1.1. See [fonts/LICENSE.txt](fonts/LICENSE.txt) for the complete notice and terms. Inter is copyright its respective authors.

`AddressFields` and `@revido-llc/kit/address` include a trimmed copy of Google's address metadata from the Address Data Service (https://chromium-i18n.appspot.com/ssl-address/data), the data published with Google's libaddressinput (https://github.com/google/libaddressinput). Address data © Google, licensed under the Creative Commons Attribution 4.0 International License (CC BY 4.0, https://creativecommons.org/licenses/by/4.0/). Changes: the Kit keeps only the layout, required fields, upper-case fields, postcode pattern and first example, field name types and top-level subdivisions of each country, prefers the Latin-script layout and names where Google provides them, and records the date the snapshot was taken in `src/components/address-fields/address-data.ts`. The house-number split is the Kit's own convention, not Google data.

Dependencies are distributed under their own licenses; consult their package metadata for their terms.

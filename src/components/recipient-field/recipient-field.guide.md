## Before sending

The field never drops what someone typed. A wrong address stays in `value` as an error chip, so check before you send:

```ts
import { isEmailAddress } from "@revido/kit";

const wrong = [...value.to, ...value.cc, ...value.bcc].filter(({ email }) => !isEmailAddress(email));
if (wrong.length) return; // The field shows what is wrong; keep the message open.
```

`isEmailAddress` checks the form only, and also refuses invisible characters that come along with a copied address.

## Text and recipients

`parseRecipients` turns text into recipients the way the field reads a paste, and `formatRecipient` writes one back:

```ts
import { formatRecipient, parseRecipients } from "@revido/kit";

parseRecipients('Visser, Mark <mark@example.com>; "Bos, Lisa" <lisa@example.com>');
// [{ name: "Visser, Mark", email: "mark@example.com" }, { name: "Bos, Lisa", email: "lisa@example.com" }]

formatRecipient({ name: "Visser, Mark", email: "mark@example.com" });
// "Visser, Mark" <mark@example.com>
```

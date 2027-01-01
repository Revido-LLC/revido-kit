---
"@revido/kit": patch
---

Toasts keep their styles under a Content-Security-Policy without `unsafe-inline`. They take the nonce of `<meta property="csp-nonce">`, else that of the scripts of the page.

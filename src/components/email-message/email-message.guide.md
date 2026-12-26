## HTML from outside

`text` is safe: it is shown as text, and only http(s) addresses in it become links. HTML of a received email is not. The
Kit shows what you pass, so clean it first. Clean means more than no scripts: styles can restyle or cover your app, forms
can ask for a password, and a remote picture tells the sender that the email was opened.

```ts
// clean-email.ts, with `npm install dompurify`
import DOMPurify from "dompurify";

export function cleanEmail(html: string, { showPictures = false } = {}) {
  const body = DOMPurify.sanitize(html, {
    RETURN_DOM: true,
    USE_PROFILES: { html: true },
    FORBID_TAGS: ["style", "form", "input", "button", "select", "textarea", "audio", "video", "picture", "source"],
    FORBID_ATTR: ["style", "class", "id", "name", "background", "srcset"],
  });
  for (const link of body.querySelectorAll("a")) {
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener noreferrer");
  }
  for (const picture of body.querySelectorAll("img")) {
    if (!showPictures && !picture.getAttribute("src")?.startsWith("data:")) picture.removeAttribute("src");
  }
  return body.innerHTML;
}
```

```tsx
const [showPictures, setShowPictures] = useState(false);

<EmailMessage sender={email.from.name} email={email.from.email} to={email.to} time={email.time}
  footer={showPictures ? null : <Button variant="quiet" size="sm" onPress={() => setShowPictures(true)}>Show pictures</Button>}>
  <Prose density="compact" dangerouslySetInnerHTML={{ __html: cleanEmail(email.html, { showPictures }) }} />
</EmailMessage>
```

To keep the sender's own layout and styles, show the HTML in an `<iframe sandbox="allow-popups" srcDoc={…}>` instead, with a
`Content-Security-Policy` that blocks remote pictures. Never combine `allow-scripts` with `allow-same-origin`.

## Who really sent it

The sender chooses the name, so always pass `email` too. The address stands beside the name when there is room, and the
line under it opens the full details on every screen. A name with an "@" in it is replaced by the real address.

"use client";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { TextField } from "../input/text-field";
import { Link } from "../link/link";
import { AuthSplitLayout } from "./auth-split-layout";

function SignInForm() {
  return (
    <form className="flex flex-col gap-4" onSubmit={(event) => event.preventDefault()}>
      <TextField label="Email" type="email" autoComplete="email" />
      <TextField label="Password" type="password" autoComplete="current-password" />
      <Button type="submit">Sign in</Button>
    </form>
  );
}

const tagline = (
  <>
    <p>Ship smarter.<span className="block">Book in minutes.</span></p>
    <p className="text-sm font-normal leading-6">Compare carriers, print labels and track every parcel in one place.</p>
  </>
);

export const { meta, examples } = defineExamples(
  {
    component: "AuthSplitLayout",
    keyboard: ["The layout adds no focus stop; Tab moves through the utilities, form controls and links."],
    category: "layout",
    status: "beta",
    description:
      "Branded split sign-in frame: a brand panel (logo, tagline, small print) beside the form; a top band with the logo and utilities on phones.",
    whenToUse: [
      "Sign-in, sign-up and recovery of branded or white-label apps, where the tenant's colour and logo lead.",
      "Signed-out pages that need a language switch on every width.",
    ],
    whenNotToUse: [
      "A quiet, unbranded sign-in — use AuthLayout.",
      "Authenticated pages inside a sidebar shell — use Page.",
    ],
    tokens: ["primary", "primary-foreground", "background", "background-sunken", "foreground-secondary"],
    related: ["AuthLayout", "TextField", "Button"],
    preview: () => (
      <AuthSplitLayout className="min-h-0" title="Sign in" brand={<strong>Example Shipping</strong>} tagline={tagline}>
        <SignInForm />
      </AuthSplitLayout>
    ),
  },
  [
    {
      name: "Sign in",
      description: "Brand panel with logo, tagline and small print; a utility (language switch) and links under the form.",
      render: () => (
        <AuthSplitLayout
          title="Sign in"
          description="Welcome back. Sign in to book and track your shipments."
          brand={<strong>Example Shipping</strong>}
          tagline={tagline}
          brandFooter="© 2026 Example Shipping"
          utilities={<Button variant="ghost" size="sm">English</Button>}
          footer={<span>No account yet? <Link href="#signup">Create account</Link></span>}
        >
          <SignInForm />
        </AuthSplitLayout>
      ),
      code: `<AuthSplitLayout
  title="Sign in"
  description="Welcome back."
  brand={<img src={logoUrl} alt={tenant.name} />}
  tagline={<p>Ship smarter.</p>}
  brandFooter={\`© \${year} \${tenant.name}\`}
  utilities={<LanguageSwitch />}
  footer={<span>No account yet? <Link href="/signup">Create account</Link></span>}
>
  <SignInForm />
</AuthSplitLayout>`,
    },
    {
      name: "Brand loading",
      description: "`brandTone=\"muted\"` keeps the panel's size on a quiet surface while the tenant's brand is unknown.",
      render: () => (
        <AuthSplitLayout title="Sign in" brand={<span>Loading brand</span>} brandTone="muted">
          <SignInForm />
        </AuthSplitLayout>
      ),
      code: `<AuthSplitLayout title="Sign in" brand={<Skeleton className="h-(--size-step-8) w-(--size-step-40)" />} brandTone="muted">…</AuthSplitLayout>`,
    },
    {
      name: "Reading column",
      description: "`width=\"reading\"` widens the column for terms and other long text; the page scrolls while the panel stays in view.",
      render: () => (
        <AuthSplitLayout title="Terms and conditions" brand={<strong>Example Shipping</strong>} width="reading">
          <p className="text-sm leading-6">These terms apply to every shipment booked through the portal.</p>
        </AuthSplitLayout>
      ),
      code: `<AuthSplitLayout title="Terms and conditions" brand={logo} width="reading">{terms}</AuthSplitLayout>`,
    },
  ],
);

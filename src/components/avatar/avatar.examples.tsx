"use client";

import { Check, Mail } from "lucide-react";
import { ExampleMatrix } from "../../lib/example-matrix";
import { defineExamples } from "../../lib/examples";
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage, AVATAR_COLORS, AVATAR_SIZES, type AvatarColor, type AvatarSize } from "./avatar";

const SHAPES = ["person", "company"] as const;
const COLORS = ["neutral", "auto", ...AVATAR_COLORS] as const;
const TEAM = ["Ada Lovelace", "Grace Hopper", "Alan Turing", "Katherine Johnson", "Linus Torvalds", "Margaret Hamilton"];
/** An image that fails to decode: shows the fallback without a failing request from every page that renders the example. */
const BROKEN_IMAGE = "data:image/png;base64,AA==";

export const { meta, examples } = defineExamples(
  {
    component: "Avatar",
    keyboard: ["The avatar has no focus stop or keyboard action; its accessible name is read in document order."],
    category: "data-display",
    status: "stable",
    description: "Picture of a person (circle) or company (rounded square) with an initials fallback, and an optional badge.",
    whenToUse: [
      "Assignees, authors, attendees and owners — `shape=\"person\"`.",
      "Clients and organisations — `shape=\"company\"`.",
      "Several people at once — AvatarGroup with `max`.",
    ],
    whenNotToUse: ["Generic icons or status — use an icon or StatusIcon.", "Large profile pictures in a hero — use an image."],
    tokens: ["secondary", "foreground-secondary", "radius-pill", "radius-control", "avatar-tint", "avatar-blue"],
    subcomponents: ["AvatarImage", "AvatarFallback", "AvatarGroup"],
    related: ["Badge"],
    preview: () => (
      <div className="flex items-center gap-3">
        <Avatar name="Ada Lovelace" size="lg" />
        <Avatar name="Grace Hopper" size="lg" />
        <Avatar name="Acme Corp" shape="company" size="lg" />
        <Avatar name="Initech" shape="company" size="lg" />
      </div>
    ),
    controls: {
      name: { type: "text", default: "Ada Lovelace" },
      size: { type: "select", options: AVATAR_SIZES, default: "lg" },
      shape: { type: "select", options: SHAPES, default: "person" },
      color: { type: "select", options: COLORS, default: "neutral" },
    },
    playground: ({ name, size, shape, color }) => (
      <Avatar name={name} size={size as AvatarSize} shape={shape as (typeof SHAPES)[number]} color={color as AvatarColor} />
    ),
  },
  [
    {
      name: "Sizes and shapes",
      description: "16 · 20 · 24 · 32 · 40 · 64 px. People are circles; companies rounded squares.",
      render: () => (
        <ExampleMatrix label="Avatar sizes and shapes" rows={SHAPES} columns={AVATAR_SIZES}
          renderCell={(shape, size) => <Avatar size={size} shape={shape} name={shape === "person" ? "Ada Lovelace" : "Acme Corp"} />} />
      ),
      code: `<Avatar name="Ada Lovelace" size="md" />
<Avatar name="Acme Corp" shape="company" size="lg" />`,
    },
    {
      name: "Image with fallback",
      description: "Initials show while the image loads and when it fails.",
      render: () => (
        <div className="flex items-center gap-3">
          <Avatar name="Broken image" src={BROKEN_IMAGE} />
          <Avatar>
            <AvatarImage src={BROKEN_IMAGE} alt="Grace Hopper" />
            <AvatarFallback>GH</AvatarFallback>
          </Avatar>
        </div>
      ),
      code: `<Avatar name={user.name} src={user.avatarUrl} />
// shadcn-compatible compound form:
<Avatar><AvatarImage src={url} alt={name} /><AvatarFallback>GH</AvatarFallback></Avatar>`,
    },
    {
      name: "Badge",
      description: "A mark in a gap cut out of the picture, so it fits any background. A colored disc gives an icon its own fill.",
      render: () => (
        <div className="flex flex-wrap items-center gap-4">
          {AVATAR_SIZES.map((size) => (
            <Avatar key={size} name="Ada Lovelace" size={size} badgeLabel="Verified" badge={<span className="flex size-full items-center justify-center bg-success text-success-foreground"><Check strokeWidth={3} /></span>} />
          ))}
          <Avatar name="Acme Corp" shape="company" size="xl" badge={<Mail />} badgeLabel="Email" />
        </div>
      ),
      code: `<Avatar name={contact.name} size="xl" badge={<EmailLogo />} badgeLabel="Email" />`,
    },
    {
      name: "Colored initials",
      description: "`auto` always gives a name the same color. Set it for a whole app with the theme's `avatar.color`.",
      render: () => (
        <div className="flex flex-wrap items-center gap-3">
          {AVATAR_COLORS.map((color, index) => <Avatar key={color} name={TEAM[index % TEAM.length]} size="xl" color={color} />)}
        </div>
      ),
      code: `<Avatar name={person.name} color="auto" />
<Avatar name="Support" color="blue" />`,
    },
    {
      name: "Group",
      description: "Overlapping stack with a +N chip past `max`.",
      render: () => (
        <AvatarGroup max={4}>
          {TEAM.map((name) => (
            <Avatar key={name} name={name} />
          ))}
        </AvatarGroup>
      ),
      code: `<AvatarGroup max={4} size="md">
  {assignees.map((a) => <Avatar key={a.id} name={a.name} src={a.avatarUrl} />)}
</AvatarGroup>`,
    },

    {
      name: "Small project team",
      description: "List the avatars by hand when the team is small enough to show everyone.",
      render: () => (
        <AvatarGroup>
          <Avatar name="Priya Nair" />
          <Avatar name="Marco Silva" />
          <Avatar name="Lena Fischer" />
        </AvatarGroup>
      ),
      code: `<AvatarGroup>
  <Avatar name="Priya Nair" />
  <Avatar name="Marco Silva" />
  <Avatar name="Lena Fischer" />
</AvatarGroup>`,
    },
    {
      name: "Initials without a photo",
      description: "Compose the image and fallback parts yourself when you need control over the initials.",
      render: () => (
        <Avatar>
          <AvatarImage alt="Priya Nair" />
          <AvatarFallback>PN</AvatarFallback>
        </Avatar>
      ),
      code: `<Avatar>
  <AvatarImage alt="Priya Nair" />
  <AvatarFallback>PN</AvatarFallback>
</Avatar>`,
    },
  ],
);

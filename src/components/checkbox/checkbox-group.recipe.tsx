"use client";

import { useState } from "react";
import { Checkbox, CheckboxGroup } from "@revido-llc/kit";

export default function NotificationChannels() {
  const [channels, setChannels] = useState(["email"]);
  return (
    <div className="flex flex-col gap-3">
      <CheckboxGroup label="Notify me by" value={channels} onChange={setChannels}
        description="You can change this later.">
        <Checkbox value="email">Email</Checkbox>
        <Checkbox value="slack">Slack</Checkbox>
        <Checkbox value="push">Push</Checkbox>
      </CheckboxGroup>
      <output className="text-body text-foreground-secondary">
        Selected channels: {channels.join(", ") || "none"}
      </output>
    </div>
  );
}

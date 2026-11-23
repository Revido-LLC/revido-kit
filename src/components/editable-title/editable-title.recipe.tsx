"use client";

import { useState } from "react";
import { EditableTitle } from "@revido-llc/kit";

export default function PreviewTitle() {
  const [value, setValue] = useState("Acme rollout");
  return <div className="grid w-full max-w-(--size-step-80) justify-items-center">
    <EditableTitle size="sm" commitMode="blur" align="center" value={value} onChange={setValue} placeholder="Project name" className="w-full" />
  </div>;
}

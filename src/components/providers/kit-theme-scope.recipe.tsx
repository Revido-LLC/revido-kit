"use client";

import { useState } from "react";
import { Button, KitThemeScope, Sheet, SheetBody, SheetHeader, SheetTitle } from "@revido-llc/kit";
import { createKitThemeSnapshot, createTheme } from "@revido-llc/kit/tokens";

const theme = createKitThemeSnapshot(createTheme({ name: "forest", colors: { brand: "#136F53" } }), "dark");

export default function ThemedDrawer() {
  const [open, setOpen] = useState(false);
  return (
    <KitThemeScope theme={theme} className="rounded-card bg-background p-4 text-foreground">
      <Button onPress={() => setOpen(true)}>Open themed drawer</Button>
      <Sheet isOpen={open} onOpenChange={setOpen}>
        <SheetHeader><SheetTitle>Delivery details</SheetTitle></SheetHeader>
        <SheetBody>Controls in the drawer use the same theme as its trigger.</SheetBody>
      </Sheet>
    </KitThemeScope>
  );
}

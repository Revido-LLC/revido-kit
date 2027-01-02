"use client";

import { defineExamples } from "../../lib/examples";
import ThemedDrawer from "./kit-theme-scope.recipe";

export const { meta, examples } = defineExamples({
  component: "KitThemeScope",
  samples: {
    KitThemeScope: `import { createKitThemeSnapshot, createTheme } from "@revido/kit/tokens";

const theme = createKitThemeSnapshot(createTheme({ name: "forest", colors: { brand: "#136F53" } }), "light");

<KitThemeScope theme={theme}>
  <Button>Save</Button>
</KitThemeScope>`,
  },
  category: "layout",
  status: "beta",
  description: "Apply one Kit theme to a region and the overlays it opens.",
  whenToUse: ["Show a themed preview or embed a differently themed app in an existing page."],
  whenNotToUse: ["For an app-wide theme, set theme variables and mode on the document."],
  keyboard: ["The scope adds no focus stop. Each overlay keeps its own keyboard behavior."],
  related: ["KitProvider", "OverlayHost", "Sheet"],
  preview: () => <ThemedDrawer />,
}, [{
  name: "Themed drawer",
  description: "The drawer keeps the preview’s accent and color mode while it is open.",
  render: () => <ThemedDrawer />,
  recipeFile: "kit-theme-scope.recipe.tsx",
  code: "<KitThemeScope theme={theme}>{children}</KitThemeScope>",
}]);

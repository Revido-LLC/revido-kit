"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { KitViewportScope } from "../../providers/kit-viewport-scope";
import { Card } from "../card/card";
import { FilterButton, type FilterValue } from "../filter-bar/filter-bar";
import { Page, PageBar, PageContent, PageHeader, PageProvider } from "../page";
import { ViewToolbar } from "../view-toolbar/view-toolbar";

const FIELDS = [{ id: "status", label: "Status", options: [{ value: "open", label: "Open" }, { value: "won", label: "Won" }] }];

function SmallApp() {
  const [filters, setFilters] = useState<FilterValue>({});
  return (
    <Card>
      <KitViewportScope>
        <PageProvider>
          <PageBar headingLevel={3} crumbs={[{ label: "Sales", href: "#sales" }, { label: "Deals" }]} />
          <PageContent>
            <Page>
              <PageHeader title="Deals" count={12} primaryAction={{ label: "New deal", icon: <Plus />, onPress: () => {} }} secondaryActions={[{ label: "Export", onPress: () => {} }]} />
              <ViewToolbar aria-label="Deal view"><FilterButton fields={FIELDS} value={filters} onChange={setFilters} /></ViewToolbar>
            </Page>
          </PageContent>
        </PageProvider>
      </KitViewportScope>
    </Card>
  );
}

export const { meta, examples } = defineExamples({
  component: "KitViewportScope",
  samples: {
    KitViewportScope: `<KitViewportScope>
  <PageContent><Page><PageHeader title="Projects" /></Page></PageContent>
</KitViewportScope>`,
  },
  category: "layout",
  status: "beta",
  description: "Lets an app shown in a part of a page take its layout from the width of that part.",
  whenToUse: ["Show an app or a screen in a preview, a split view or a docs page, where it has less room than the window."],
  whenNotToUse: ["An app that fills the window: it follows the window by itself.", "A theme for one region — use KitThemeScope."],
  keyboard: ["The scope adds no focus stop."],
  related: ["KitThemeScope", "PageBar", "FilterButton"],
  preview: () => <SmallApp />,
}, [
  {
    name: "An app in a narrow column",
    description: "The bar shows its phone layout on a wide screen too: a link back, and the actions as icons beside the title.",
    render: () => <div className="max-w-sm"><SmallApp /></div>,
    code: `<KitViewportScope>
  <PageProvider>
    <PageBar crumbs={crumbs} />
    <PageContent>{children}</PageContent>
  </PageProvider>
</KitViewportScope>`,
  },
]);

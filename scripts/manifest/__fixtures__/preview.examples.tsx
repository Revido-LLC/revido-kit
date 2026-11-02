import { defineExamples } from "../../../src/lib/examples";

function BoundValue(_props: { label: string; onPress?: () => void }) { return null; }
function save() { return undefined; }
function callbackDefault() { return undefined; }

export const { meta, examples } = defineExamples({
  component: "BoundValue", category: "actions", status: "beta", description: "A preview fixture.", whenToUse: ["Testing."], whenNotToUse: ["Production."],
}, [
  { name: "Static preview", render: () => <BoundValue label="Literal" onPress={() => {}} />, code: 'const state = useState("Literal");\n<BoundValue label={state} onPress={save} />' },
  { name: "App callback", render: () => <BoundValue label="Effect" onPress={() => { save(); }} />, code: '<BoundValue label="Effect" onPress={save} />' },
  { name: "Callback default", render: () => <BoundValue label="Default" onPress={(_event = callbackDefault()) => {}} />, code: '<BoundValue label="Default" onPress={save} />' },
  { name: "Binding default", render: () => <BoundValue label="Default" onPress={({ value = save() } = {}) => {}} />, code: '<BoundValue label="Default" onPress={save} />' },
]);

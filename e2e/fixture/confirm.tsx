import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Button, KitProvider, Menu, MenuItem, MenuTrigger, Sheet, SheetBody, SheetHeader, SheetTitle, useConfirm } from "../../src";
import "./style.css";

function Ask({ where, onAnswer }: { where: string; onAnswer: (answer: string) => void }) {
  const confirm = useConfirm();
  const ask = async () => onAnswer(`${where}: ${await confirm({ title: "Delete the task?", description: "You can't undo this.", confirmLabel: "Delete", danger: true })}`);
  return <div className="flex gap-2">
    <Button onPress={ask}>{`Delete on the ${where}`}</Button>
    <MenuTrigger><Button>{`Actions on the ${where}`}</Button><Menu aria-label="Actions"><MenuItem onAction={ask}>Delete</MenuItem></Menu></MenuTrigger>
  </div>;
}

function Fixture() {
  const [answer, setAnswer] = useState("");
  const [isOpen, setOpen] = useState(false);
  return <main className="flex flex-col gap-4 p-6">
    <Ask where="page" onAnswer={setAnswer} />
    <Button onPress={() => setOpen(true)}>Open sheet</Button>
    <output>{answer}</output>
    <Sheet isOpen={isOpen} onOpenChange={setOpen}><SheetHeader><SheetTitle>Task</SheetTitle></SheetHeader><SheetBody><Ask where="sheet" onAnswer={setAnswer} /></SheetBody></Sheet>
  </main>;
}

createRoot(document.getElementById("root")!).render(<KitProvider><Fixture /></KitProvider>);

import { Card } from "@revido-llc/kit";

export function Bad() {
  return <div className="bg-blue-500 text-primary"><span className="text-[#ff0000]">!</span><button>x</button><Card className="p-4" /></div>;
}

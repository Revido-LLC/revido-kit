/** A small valid PDF with one solid colour per page, given as "r g b" from 0 to 1. */
export function pdfFile(colors: string[]): Blob {
  const kids = colors.map((_, index) => `${3 + index * 2} 0 R`).join(" ");
  const objects = [
    "<</Type/Catalog/Pages 2 0 R>>",
    `<</Type/Pages/Kids[${kids}]/Count ${colors.length}>>`,
    ...colors.flatMap((color, index) => {
      const paint = `${color} rg 0 0 300 400 re f`;
      return [`<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 400]/Resources<<>>/Contents ${4 + index * 2} 0 R>>`, `<</Length ${paint.length}>>stream\n${paint}\nendstream`];
    }),
  ];
  let text = "%PDF-1.7\n";
  const offsets = objects.map((object, index) => {
    const offset = text.length;
    text += `${index + 1} 0 obj${object}endobj\n`;
    return offset;
  });
  const size = objects.length + 1, start = text.length;
  text += `xref\n0 ${size}\n0000000000 65535 f \n${offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("")}`;
  text += `trailer<</Size ${size}/Root 1 0 R>>\nstartxref\n${start}\n%%EOF\n`;
  return new Blob([text], { type: "application/pdf" });
}

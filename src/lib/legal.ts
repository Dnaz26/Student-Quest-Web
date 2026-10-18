export type LegalSection = {
  id: string;
  title: string;
  level: number;
  body: string;
};

export function legalSections(markdown: string): LegalSection[] {
  const lines = markdown.replace(/\r\n/g, "\n").replace(/---/g, "").split("\n");
  const sections: LegalSection[] = [];
  let title = "Overview";
  let level = 1;
  let body: string[] = [];
  let index = 0;

  function flush() {
    const text = body.join("\n").trim();
    body = [];
    if (!text) return;
    sections.push({ id: `section-${index}`, title, level, body: text });
    index += 1;
  }

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("# ")) {
      flush();
      title = trimmed.slice(2).trim();
      level = 1;
    } else if (trimmed.startsWith("## ")) {
      flush();
      title = trimmed.slice(3).trim();
      level = 2;
    } else if (trimmed.startsWith("### ")) {
      body.push(trimmed.slice(4).trim());
    } else {
      body.push(line);
    }
  }
  flush();
  if (sections.length === 0) sections.push({ id: "full", title: "Document", level: 1, body: markdown });
  return sections;
}

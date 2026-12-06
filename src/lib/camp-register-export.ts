"use server";

import { strToU8, zipSync } from "fflate";

const escXml = (value: unknown) =>
  String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

const col = (index: number) => {
  let n = index + 1;
  let name = "";
  while (n) {
    const r = (n - 1) % 26;
    name = String.fromCharCode(65 + r) + name;
    n = Math.floor((n - 1) / 26);
  }
  return name;
};

export function makeRegisterXlsx(rows: string[][], title: string, subtitle: string): Uint8Array {
  const columns = Math.max(1, rows[0]?.length ?? 14);
  const lastCol = col(columns - 1);
  const dataRows = rows.slice(1);
  const makeCell = (address: string, value: unknown, style: number) =>
    '<c r="' + address + '" s="' + style + '" t="inlineStr"><is><t xml:space="preserve">' + escXml(value) + "</t></is></c>";
  const titleRow = '<row r="1" ht="28" customHeight="1">' + makeCell("A1", title, 1) + "</row>";
  const subtitleRow = '<row r="2" ht="22" customHeight="1">' + makeCell("A2", subtitle, 2) + "</row>";
  const spacer = '<row r="3" ht="8" customHeight="1"></row>';
  const heading = '<row r="4" ht="34" customHeight="1">' + rows[0].map((v, i) => makeCell(col(i) + "4", v, 3)).join("") + "</row>";
  const body = dataRows.map((row, ri) => {
    const rowNo = ri + 5;
    const style = ri % 2 ? 5 : 4;
    return '<row r="' + rowNo + '" ht="32" customHeight="1">' + row.map((v, i) => makeCell(col(i) + rowNo, v, style)).join("") + "</row>";
  }).join("");
  const lastRow = Math.max(4, dataRows.length + 4);
  const widths = [26, 9, 15, 31, 25, 17, 15, 23, 20, 23, 27, 21, 22, 16];
  const cols = Array.from({ length: columns }, (_, i) =>
    '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + (widths[i] ?? 20) + '" customWidth="1"/>'
  ).join("");
  const sheet = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
    '<sheetViews><sheetView showGridLines="0" workbookViewId="0"><pane ySplit="4" topLeftCell="A5" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
    '<sheetFormatPr defaultRowHeight="18"/><cols>' + cols + '</cols><sheetData>' + titleRow + subtitleRow + spacer + heading + body + '</sheetData>' +
    '<mergeCells count="2"><mergeCell ref="A1:' + lastCol + '1"/><mergeCell ref="A2:' + lastCol + '2"/></mergeCells>' +
    '<autoFilter ref="A4:' + lastCol + lastRow + '"/><printOptions horizontalCentered="1"/>' +
    '<pageMargins left="0.25" right="0.25" top="0.45" bottom="0.45" header="0.2" footer="0.2"/>' +
    '<pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0" r:id="rId1"/>' +
    '<headerFooter><oddFooter>&amp;CChristhood Ministries • Camp register • Page &amp;P of &amp;N</oddFooter></headerFooter></worksheet>';
  const styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<fonts count="3"><font><sz val="10"/><name val="Aptos"/></font><font><b/><sz val="16"/><color rgb="FFFFFFFF"/><name val="Aptos Display"/></font><font><sz val="10"/><color rgb="FFDED6F2"/><name val="Aptos"/></font></fonts>' +
    '<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF39234F"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF3F0F7"/><bgColor indexed="64"/></patternFill></fill></fills>' +
    '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="hair"><color rgb="FFE3DDE9"/></bottom><diagonal/></border></borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
    '<cellXfs count="6"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="center"/></xf>' +
    '<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="center"/></xf>' +
    '<xf numFmtId="0" fontId="2" fillId="2" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="center"/></xf>' +
    '<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>' +
    '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>' +
    '<xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf></cellXfs>' +
    '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  const files: Record<string, Uint8Array> = {
    "[Content_Types].xml": strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'),
    "_rels/.rels": strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'),
    "xl/workbook.xml": strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView/></bookViews><sheets><sheet name="Camp register" sheetId="1" r:id="rId1"/></sheets></workbook>'),
    "xl/_rels/workbook.xml.rels": strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'),
    "xl/styles.xml": strToU8(styles),
    "xl/worksheets/sheet1.xml": strToU8(sheet),
  };
  return zipSync(files, { level: 6 });
}

const pdfSafe = (value: unknown) => String(value ?? "").normalize("NFKD")
  .replace(/[\u0300-\u036f]/g, "")
  .replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/[–—]/g, "-").replace(/•/g, "-")
  .replace(/[^\x20-\x7E]/g, "?");
const pdfEsc = (value: unknown) => pdfSafe(value).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
const wrap = (value: unknown, limit: number) => {
  const words = pdfSafe(value).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    if (!line) line = word;
    else if ((line + " " + word).length <= limit) line += " " + word;
    else { lines.push(line); line = word; }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
};
const txt = (x: number, y: number, value: unknown, size: number, rgb = "0.16 0.13 0.20") =>
  "BT /F1 " + size + " Tf " + rgb + " rg " + x.toFixed(2) + " " + y.toFixed(2) + " Td (" + pdfEsc(value) + ") Tj ET\n";
const rect = (x: number, y: number, w: number, h: number, color: string) =>
  "q " + color + " rg " + x + " " + y + " " + w + " " + h + " re f Q\n";
const rule = (x: number, y: number, w: number, color: string) =>
  "q " + color + " RG 0.45 w " + x + " " + y + " m " + (x + w) + " " + y + " l S Q\n";

export function makeRegisterPdf(rows: string[][], title: string, date: string): Uint8Array {
  const data = rows.slice(1);
  const expected = data.filter((r) => !String(r[3] ?? "").includes("Previous camper")).length;
  const atCamp = data.filter((r) => ["At camp", "Here"].includes(r[8] ?? "")).length;
  const collected = data.filter((r) => r[8] === "Collected").length;
  const columns = [
    { label: "CHILD", x: 36, width: 124, value: (r: string[]) => r[0] + (r[1] ? " · age " + r[1] : "") },
    { label: "PARENT / PHONE", x: 160, width: 134, value: (r: string[]) => [r[4], r[5]].filter(Boolean).join(" · ") },
    { label: "REGISTRATION / PHOTOS", x: 294, width: 129, value: (r: string[]) => [r[3], r[6]].filter(Boolean).join(" · ") },
    { label: "STATUS / BROUGHT BY", x: 423, width: 132, value: (r: string[]) => [r[8], r[9] && "Brought by " + r[9]].filter(Boolean).join(" · ") },
    { label: "LOOKED AFTER BY", x: 555, width: 120, value: (r: string[]) => r[7] },
    { label: "COLLECTION / NOTES", x: 675, width: 131, value: (r: string[]) => [r[10] && "May collect: " + r[10], r[12] && "Collected by: " + r[12], r[11] && "Medicine: yes", r[13] && "Exception"].filter(Boolean).join(" · ") },
  ];
  const pageCommands: string[] = [];
  const makePage = (pageNo: number) => {
    let c = "";
    c += rect(0, 0, 842, 595, "0.985 0.981 0.991");
    c += rect(0, 515, 842, 80, "0.22 0.15 0.30");
    c += txt(36, 562, "CHRISTHOOKD MINISTRIES", 9, "0.89 0.84 0.93");
    c += txt(36, 536, "CAMP DAY REGISTER", 18, "1 1 1");
    c += txt(535, 550, title + "  |  " + date, 10, "1 1 1");
    c += txt(36, 493, "Expected: " + expected + "      At camp: " + atCamp + "      Collected: " + collected + "      Total on list: " + data.length, 9);
    c += txt(760, 493, "Page " + pageNo, 8, "0.45 0.40 0.49");
    c += rect(36, 459, 770, 24, "0.36 0.25 0.47");
    for (const column of columns) c += txt(column.x + 5, 468, column.label, 7, "1 1 1");
    return c;
  };
  let pageNo = 1;
  let commands = makePage(pageNo);
  let y = 459;
  for (let index = 0; index < data.length; index++) {
    const row = data[index];
    const values = columns.map((column) => wrap(column.value(row), Math.max(8, Math.floor((column.width - 10) / 4.5))).slice(0, 3));
    const height = Math.max(32, ...values.map((lines) => lines.length * 9 + 12));
    if (y - height < 42) {
      pageCommands.push(commands + rule(36, 30, 770, "0.82 0.79 0.84"));
      pageNo++;
      commands = makePage(pageNo);
      y = 459;
    }
    y -= height;
    if (index % 2 === 1) commands += rect(36, y, 770, height, "0.956 0.949 0.965");
    for (let ci = 0; ci < columns.length; ci++) {
      const column = columns[ci];
      const lines = values[ci];
      lines.forEach((line, li) => { commands += txt(column.x + 5, y + height - 14 - li * 9, line, 7.2); });
    }
    commands += rule(36, y, 770, "0.84 0.81 0.86");
  }
  commands += txt(36, 20, "Private camp register - keep secure and return to the camp office.", 7, "0.45 0.40 0.49");
  pageCommands.push(commands);
  const objects: string[] = [];
  objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  const pageRefs = pageCommands.map((_, i) => (4 + i * 2) + " 0 R").join(" ");
  objects[2] = "<< /Type /Pages /Kids [" + pageRefs + "] /Count " + pageCommands.length + " >>";
  objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";
  pageCommands.forEach((stream, i) => {
    const pageId = 4 + i * 2;
    const contentId = pageId + 1;
    objects[pageId] = "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /Font << /F1 3 0 R >> >> /Contents " + contentId + " 0 R >>";
    objects[contentId] = "<< /Length " + stream.length + " >>\nstream\n" + stream + "endstream";
  });
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (let i = 1; i < objects.length; i++) {
    offsets[i] = pdf.length;
    pdf += i + " 0 obj\n" + objects[i] + "\nendobj\n";
  }
  const xref = pdf.length;
  pdf += "xref\n0 " + objects.length + "\n0000000000 65535 f \n";
  for (let i = 1; i < objects.length; i++) pdf += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
  pdf += "trailer\n<< /Size " + objects.length + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF";
  return new TextEncoder().encode(pdf);
}

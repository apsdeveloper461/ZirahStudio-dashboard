const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(data: Uint8Array) {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i += 1) {
    c = CRC_TABLE[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function u16(n: number) {
  const b = new Uint8Array(2);
  new DataView(b.buffer).setUint16(0, n, true);
  return b;
}

function u32(n: number) {
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, n, true);
  return b;
}

function concat(parts: Uint8Array[]) {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

function asBlobPart(data: Uint8Array): BlobPart {
  return data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer;
}

function xmlEscape(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function colName(index: number) {
  let n = index + 1;
  let name = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    name = String.fromCharCode(65 + rem) + name;
    n = Math.floor((n - 1) / 26);
  }
  return name;
}

function colFromRef(ref: string) {
  const letters = ref.replace(/[0-9]/g, "");
  let n = 0;
  for (const ch of letters) n = n * 26 + (ch.toUpperCase().charCodeAt(0) - 64);
  return n - 1;
}

function textOf(el: Element | null) {
  if (!el) return "";
  return [...el.getElementsByTagName("*")]
    .filter((node) => node.localName === "t")
    .map((node) => node.textContent || "")
    .join("");
}

function kids(el: Element, name: string) {
  return [...el.getElementsByTagName("*")].filter((node) => node.localName === name);
}

export type SheetRows = string[][];

function sheetXml(rows: SheetRows, colWidths?: number[]) {
  const widths =
    colWidths ||
    Array.from({ length: Math.max(1, ...rows.map((row) => row.length)) }, () => 22);
  const cols = widths
    .map(
      (width, i) =>
        `<col min="${i + 1}" max="${i + 1}" width="${width}" customWidth="1"/>`,
    )
    .join("");

  const body = rows
    .map((row, r) => {
      const cells = row
        .map((value, c) => {
          const ref = `${colName(c)}${r + 1}`;
          return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xmlEscape(value)}</t></is></c>`;
        })
        .join("");
      return `<row r="${r + 1}">${cells}</row>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <cols>${cols}</cols>
  <sheetData>${body}</sheetData>
</worksheet>`;
}

function buildZip(files: { name: string; data: Uint8Array }[]) {
  const locals: Uint8Array[] = [];
  const centrals: Uint8Array[] = [];
  let offset = 0;

  for (const file of files) {
    const name = new TextEncoder().encode(file.name);
    const crc = crc32(file.data);
    const local = concat([
      u32(0x04034b50),
      u16(20),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(crc),
      u32(file.data.length),
      u32(file.data.length),
      u16(name.length),
      u16(0),
      name,
      file.data,
    ]);
    locals.push(local);
    centrals.push(
      concat([
        u32(0x02014b50),
        u16(20),
        u16(20),
        u16(0),
        u16(0),
        u16(0),
        u16(0),
        u32(crc),
        u32(file.data.length),
        u32(file.data.length),
        u16(name.length),
        u16(0),
        u16(0),
        u16(0),
        u16(0),
        u32(0),
        u32(offset),
        name,
      ]),
    );
    offset += local.length;
  }

  const central = concat(centrals);
  const eocd = concat([
    u32(0x06054b50),
    u16(0),
    u16(0),
    u16(files.length),
    u16(files.length),
    u32(central.length),
    u32(offset),
    u16(0),
  ]);

  return concat([...locals, central, eocd]);
}

export function buildXlsx(sheets: { name: string; rows: SheetRows; widths?: number[] }[]) {
  const encoder = new TextEncoder();
  const sheetFiles = sheets.map((sheet, i) => ({
    name: `xl/worksheets/sheet${i + 1}.xml`,
    data: encoder.encode(sheetXml(sheet.rows, sheet.widths)),
  }));

  const workbook = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    ${sheets
      .map(
        (sheet, i) =>
          `<sheet name="${xmlEscape(sheet.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`,
      )
      .join("")}
  </sheets>
</workbook>`;

  const workbookRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${sheets
    .map(
      (_, i) =>
        `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`,
    )
    .join("")}
</Relationships>`;

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  ${sheets
    .map(
      (_, i) =>
        `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`,
    )
    .join("")}
</Types>`;

  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const zip = buildZip([
    { name: "[Content_Types].xml", data: encoder.encode(contentTypes) },
    { name: "_rels/.rels", data: encoder.encode(rels) },
    { name: "xl/workbook.xml", data: encoder.encode(workbook) },
    { name: "xl/_rels/workbook.xml.rels", data: encoder.encode(workbookRels) },
    ...sheetFiles,
  ]);

  return new Blob([asBlobPart(zip)], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function viewU16(view: DataView, offset: number) {
  return view.getUint16(offset, true);
}

function viewU32(view: DataView, offset: number) {
  return view.getUint32(offset, true);
}

async function inflateRaw(data: Uint8Array) {
  const stream = new Blob([asBlobPart(data)]).stream().pipeThrough(
    new DecompressionStream("deflate-raw"),
  );
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function unzip(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  let eocd = -1;
  for (let i = bytes.length - 22; i >= 0; i -= 1) {
    if (viewU32(view, i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error("This Excel file could not be read.");

  const entries = viewU16(view, eocd + 10);
  let offset = viewU32(view, eocd + 16);
  const files = new Map<string, Uint8Array>();

  for (let i = 0; i < entries; i += 1) {
    if (viewU32(view, offset) !== 0x02014b50) break;
    const method = viewU16(view, offset + 10);
    const compact = viewU32(view, offset + 20);
    const nameLen = viewU16(view, offset + 28);
    const extraLen = viewU16(view, offset + 30);
    const commentLen = viewU16(view, offset + 32);
    const localOffset = viewU32(view, offset + 42);
    const name = new TextDecoder().decode(bytes.slice(offset + 46, offset + 46 + nameLen));
    const localNameLen = viewU16(view, localOffset + 26);
    const localExtraLen = viewU16(view, localOffset + 28);
    const dataStart = localOffset + 30 + localNameLen + localExtraLen;
    const packed = bytes.slice(dataStart, dataStart + compact);
    const data = method === 0 ? packed : method === 8 ? await inflateRaw(packed) : packed;
    files.set(name.replace(/\\/g, "/"), data);
    offset += 46 + nameLen + extraLen + commentLen;
  }

  return files;
}

function parseSharedStrings(xml: string) {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  return kids(doc.documentElement, "si").map((si) => textOf(si) || si.textContent || "");
}

function parseSheet(xml: string, shared: string[]) {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  const rows = kids(doc.documentElement, "row");
  const out: SheetRows = [];

  for (const row of rows) {
    const cells = kids(row, "c");
    const values: string[] = [];
    for (const cell of cells) {
      const ref = cell.getAttribute("r") || "";
      const index = colFromRef(ref);
      const type = cell.getAttribute("t") || "";
      let value = "";
      if (type === "inlineStr") value = textOf(cell);
      else if (type === "s") {
        const v = kids(cell, "v")[0]?.textContent || "0";
        value = shared[Number(v)] || "";
      } else if (type === "b") {
        value = kids(cell, "v")[0]?.textContent === "1" ? "TRUE" : "FALSE";
      } else {
        value = kids(cell, "v")[0]?.textContent || textOf(cell);
      }
      values[index] = value;
    }
    const width = values.length;
    for (let i = 0; i < width; i += 1) values[i] = values[i] || "";
    out.push(values);
  }

  return out;
}

export async function readXlsxSheet(buffer: ArrayBuffer, preferredName = "Products") {
  const files = await unzip(buffer);
  const workbookXml = files.get("xl/workbook.xml");
  if (!workbookXml) throw new Error("This Excel file has no workbook.");

  const relsXml = files.get("xl/_rels/workbook.xml.rels");
  const rels = new Map<string, string>();
  if (relsXml) {
    const relDoc = new DOMParser().parseFromString(
      new TextDecoder().decode(relsXml),
      "application/xml",
    );
    for (const rel of kids(relDoc.documentElement, "Relationship")) {
      const id = rel.getAttribute("Id") || "";
      const target = (rel.getAttribute("Target") || "").replace(/^\//, "");
      rels.set(id, target.startsWith("xl/") ? target : `xl/${target}`);
    }
  }

  const wbDoc = new DOMParser().parseFromString(
    new TextDecoder().decode(workbookXml),
    "application/xml",
  );
  const sheets = kids(wbDoc.documentElement, "sheet");
  const wanted =
    sheets.find(
      (sheet) => (sheet.getAttribute("name") || "").toLowerCase() === preferredName.toLowerCase(),
    ) || sheets[0];
  if (!wanted) throw new Error("This Excel file has no sheet.");

  const rid =
    wanted.getAttributeNS(
      "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
      "id",
    ) ||
    wanted.getAttribute("r:id") ||
    wanted.getAttribute("id") ||
    "";
  const path = rels.get(rid) || "xl/worksheets/sheet1.xml";
  const sheetXmlData = files.get(path);
  if (!sheetXmlData) throw new Error("The Products sheet could not be read.");

  const sharedFile = files.get("xl/sharedStrings.xml");
  const shared = sharedFile ? parseSharedStrings(new TextDecoder().decode(sharedFile)) : [];
  return parseSheet(new TextDecoder().decode(sheetXmlData), shared);
}

export function parseCsv(text: string) {
  const input = text.replace(/^\uFEFF/, "");
  const rows: SheetRows = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    const next = input[i + 1];
    if (quoted) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        quoted = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (ch !== "\r") {
      cell += ch;
    }
  }
  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

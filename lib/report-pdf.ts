import "server-only";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";

const W = 595, H = 842, M = 48;
const NAVY = rgb(0.04, 0.145, 0.25);

// Standard PDF fonts only support Latin characters, so anything else becomes "?".
const clean = (s: string) => s.replace(/\u20B9/g, "Rs. ").replace(/[^\x20-\x7E\xA0-\xFF]/g, "?");

export class ReportWriter {
  page!: PDFPage;
  y = 0;
  private constructor(public doc: PDFDocument, private font: PDFFont, private bold: PDFFont) {}

  static async create() {
    const doc = await PDFDocument.create();
    const w = new ReportWriter(
      doc,
      await doc.embedFont(StandardFonts.Helvetica),
      await doc.embedFont(StandardFonts.HelveticaBold),
    );
    w.newPage();
    return w;
  }

  newPage() {
    this.page = this.doc.addPage([W, H]);
    this.y = H - M;
  }
  private ensure(h: number) {
    if (this.y - h < M) this.newPage();
  }

  title(text: string, sub: string) {
    this.page.drawText(clean(text), { x: M, y: this.y - 18, size: 18, font: this.bold, color: NAVY });
    this.page.drawText(clean(sub), { x: M, y: this.y - 36, size: 10, font: this.font, color: rgb(0.3, 0.3, 0.3) });
    this.y -= 50;
  }

  async photo(bytes: Uint8Array, mime: string) {
    const img = mime === "image/png" ? await this.doc.embedPng(bytes) : await this.doc.embedJpg(bytes);
    const s = Math.min(90 / img.width, 110 / img.height);
    this.page.drawImage(img, { x: W - M - img.width * s, y: H - M - img.height * s, width: img.width * s, height: img.height * s });
  }

  heading(text: string) {
    this.ensure(40);
    this.y -= 12;
    this.page.drawText(clean(text.toUpperCase()), { x: M, y: this.y - 12, size: 11, font: this.bold, color: NAVY });
    this.page.drawLine({ start: { x: M, y: this.y - 17 }, end: { x: W - M, y: this.y - 17 }, thickness: 0.7, color: NAVY });
    this.y -= 28;
  }

  /** "Label: value" row. Long values wrap. */
  field(label: string, value: string | number | null | undefined) {
    const text = clean(value === null || value === undefined || value === "" ? "-" : String(value));
    const lines = this.wrap(text, this.font, 10, W - 2 * M - 170);
    this.ensure(lines.length * 14 + 2);
    this.page.drawText(clean(label), { x: M, y: this.y - 10, size: 10, font: this.bold });
    lines.forEach((l, i) => this.page.drawText(l, { x: M + 170, y: this.y - 10 - i * 14, size: 10, font: this.font }));
    this.y -= lines.length * 14 + 2;
  }

  /** Table row with fixed column x offsets. */
  row(cols: string[], xs: number[], bold = false) {
    this.ensure(16);
    cols.forEach((c, i) =>
      this.page.drawText(clean(c).slice(0, 55), { x: M + xs[i], y: this.y - 10, size: 9, font: bold ? this.bold : this.font }),
    );
    this.y -= 15;
  }

  note(text: string) {
    this.ensure(16);
    this.page.drawText(clean(text), { x: M, y: this.y - 10, size: 10, font: this.font, color: rgb(0.4, 0.4, 0.4) });
    this.y -= 16;
  }

  private wrap(text: string, font: PDFFont, size: number, max: number): string[] {
    const out: string[] = [];
    let line = "";
    for (const word of text.split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(next, size) > max && line) {
        out.push(line);
        line = word;
      } else line = next;
    }
    out.push(line);
    return out;
  }

  /** Appends a stored document: PDF pages are copied, images get their own page. */
  async appendDocument(label: string, bytes: Uint8Array, mime: string) {
    if (mime === "application/pdf") {
      const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const pages = await this.doc.copyPages(src, src.getPageIndices());
      pages.forEach((p, i) => {
        this.doc.addPage(p);
        if (i === 0) p.drawText(clean(`Attachment: ${label}`), { x: 20, y: 12, size: 8, font: this.font, color: rgb(0.4, 0.4, 0.4) });
      });
    } else {
      this.newPage();
      this.page.drawText(clean(`Attachment: ${label}`), { x: M, y: this.y - 14, size: 14, font: this.bold, color: NAVY });
      const img = mime === "image/png" ? await this.doc.embedPng(bytes) : await this.doc.embedJpg(bytes);
      const s = Math.min((W - 2 * M) / img.width, (H - 2 * M - 40) / img.height, 1.5);
      this.page.drawImage(img, { x: M, y: this.y - 40 - img.height * s, width: img.width * s, height: img.height * s });
    }
  }

  save() {
    return this.doc.save();
  }
}
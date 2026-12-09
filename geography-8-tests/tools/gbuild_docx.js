// География тест JSON-нан әр тақырыпқа екі Word файлын жасайды:
//   <out>/Мұғалім нұсқасы/NN Тақырып.docx – дұрыс жауаптар белгіленген (үлгідегідей)
//   <out>/Оқушы нұсқасы/NN Тақырып.docx   – белгісіз, басып шығаруға
// Қолданылуы: node gbuild_docx.js <tests.json> <out_dir> [тақырып нөмірлері, мысалы 1,2,10]
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell,
  AlignmentType, WidthType, ShadingType, BorderStyle, Header, Footer, PageNumber,
  TabStopType, VerticalAlign,
} = require('docx');

const [, , jsonPath, outDir, only] = process.argv;
const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
const onlySet = only ? new Set(only.split(',').map(Number)) : null;

const FONT = 'Times New Roman';
const SIZE = 24;                       // 12 pt
const PAGE = { top: 1134, right: 850, bottom: 709, left: 1701 }; // үлгідегі шеттер
const CONTENT_W = 11906 - PAGE.left - PAGE.right;
const L4 = ['a', 'b', 'c', 'd'];
const L6 = ['a', 'b', 'c', 'd', 'e', 'f'];
const YELLOW = 'FFFF00', GREEN = '00B050';

const run = (text, opts = {}) => new TextRun({ text, font: FONT, size: SIZE, ...opts });

function imagePara(img, maxW, maxH, keepNext) {
  let w = img.w, h = img.h;
  const k = Math.min(maxW / w, maxH / h, 1.0 * maxW / w);
  w = Math.round(w * k); h = Math.round(h * k);
  return new Paragraph({
    keepNext, spacing: { before: 60, after: 60 },
    children: [new ImageRun({ type: 'png', data: fs.readFileSync(img.path), transformation: { width: w, height: h } })],
  });
}

function question(num, text, keepNext = true) {
  return new Paragraph({ keepNext, keepLines: true, spacing: { before: 0, after: 0 }, children: [run(`${num}. ${text}`)] });
}

function optionParas(letters, options, answers, teacher) {
  return options.map((o, k) => new Paragraph({
    keepNext: k < options.length - 1, keepLines: true,
    spacing: { before: 0, after: k === options.length - 1 ? 200 : 0 },
    children: [run(`${letters[k]}) `), run(o, teacher && answers.includes(k) ? { highlight: 'yellow' } : {})],
  }));
}

function matchTable(item, teacher) {
  const border = { style: BorderStyle.SINGLE, size: 4, color: '000000' };
  const borders = { top: border, bottom: border, left: border, right: border };
  const lw = Math.round(CONTENT_W * 0.42), rw = CONTENT_W - lw;
  const colors = [YELLOW, GREEN];
  const shade = (c) => (teacher && c ? { fill: c, type: ShadingType.CLEAR, color: 'auto' } : undefined);
  const rightColor = (r) => { const k = item.answer.indexOf(r); return k >= 0 ? colors[k] : null; };
  const cell = (text, width, fill, extra = {}) => new TableCell({
    width: { size: width, type: WidthType.DXA }, borders, shading: shade(fill),
    margins: { top: 20, bottom: 20, left: 80, right: 80 }, verticalAlign: VerticalAlign.TOP, ...extra,
    children: [new Paragraph({ children: [run(text)] })],
  });
  const rows = [0, 1, 2, 3].map((r) => {
    const cells = [];
    if (r === 0 || r === 2) {
      const k = r / 2;
      cells.push(cell(`${L4[k]})  ${item.left[k]}`, lw, colors[k], { rowSpan: 2 }));
    }
    cells.push(cell(`${r + 1}. ${item.right[r]}`, rw, rightColor(r)));
    return new TableRow({ cantSplit: true, children: cells });
  });
  return new Table({ width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: [lw, rw], rows });
}

function variantBlocks(topic, variant, teacher, first) {
  const out = [];
  out.push(new Paragraph({
    pageBreakBefore: !first, alignment: AlignmentType.CENTER, spacing: { after: 0 },
    children: [run(topic.title, { bold: true })],
  }));
  out.push(new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { after: 240 },
    children: [run(variant.title, { bold: true }), ...(teacher ? [run('  (жауаптары белгіленген)', { italics: true, size: 20 })] : [])],
  }));
  let n = 0;
  for (const it of variant.items) {
    if (it.type === 'single' || it.type === 'multi') {
      n += 1;
      out.push(question(n, it.q));
      if (it.img) out.push(imagePara(it.img, 250, 220, true));
      out.push(...optionParas(it.type === 'multi' ? L6 : L4, it.options, it.answer, teacher));
    } else if (it.type === 'context') {
      it.text.forEach((t, k) => out.push(new Paragraph({
        alignment: AlignmentType.JUSTIFIED, indent: { firstLine: 567 }, keepNext: true,
        spacing: { after: k === it.text.length - 1 && !it.img ? 200 : 60 }, children: [run(t)],
      })));
      if (it.img) out.push(imagePara(it.img, 560, 380, false));
    } else if (it.type === 'match') {
      n += 1;
      out.push(question(n, it.q));
      out.push(matchTable(it, teacher));
      out.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
    }
  }
  return out;
}

function buildDoc(topic, teacher) {
  const children = [];
  topic.variants.forEach((v, k) => children.push(...variantBlocks(topic, v, teacher, k === 0)));
  return new Document({
    creator: 'Claude', title: `${topic.title} – тест`,
    styles: { default: { document: { run: { font: FONT, size: SIZE } } } },
    sections: [{
      properties: { page: { margin: { ...PAGE, header: 708, footer: 708 } } },
      headers: { default: new Header({ children: [new Paragraph({
        tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_W }],
        children: [run('ГЕОГРАФИЯ', { bold: true }), run('\t8', { bold: true })],
      })] }) },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 20 })] })] }) },
      children,
    }],
  });
}

const safe = (s) => s.replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, ' ').trim();
(async () => {
  for (const sub of ['Мұғалім нұсқасы', 'Оқушы нұсқасы']) fs.mkdirSync(path.join(outDir, sub), { recursive: true });
  let count = 0;
  for (const s of data) {
    for (const t of s.topics) {
      const num = Number((t.title.match(/§\s*(\d+)/) || [])[1]);
      if (onlySet && !onlySet.has(num)) continue;
      const full = safe(`${String(num).padStart(2, '0')} ${t.title.replace(/^§\s*[\d–-]+\.\s*/, '')}`);
      const name = full.length <= 90 ? full : full.slice(0, 90).replace(/\s+\S*$/, '');
      for (const [sub, teacher] of [['Мұғалім нұсқасы', true], ['Оқушы нұсқасы', false]]) {
        const buf = await Packer.toBuffer(buildDoc(t, teacher));
        fs.writeFileSync(path.join(outDir, sub, `${name}.docx`), buf);
      }
      count += 1;
    }
  }
  console.log(`${count} тақырып жазылды -> ${outDir}`);
})();

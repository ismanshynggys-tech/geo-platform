// Тест JSON-нан Word (.docx) құжатын жасайды.
// Қолданылуы: node build_docx.js <tests.json> <out.docx> [pages.json]
// pages.json – мазмұндағы бет нөмірлері ({"§1": 3, ..., "answers": 150});
// берілмесе, мазмұнда бет нөмірі орнына «…» тұрады.
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, WidthType, ShadingType, BorderStyle, HeadingLevel,
  Header, Footer, PageNumber, TabStopType, LeaderType, PageBreak,
} = require('docx');

const [, , jsonPath, outPath, pagesPath] = process.argv;
const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
const pages = pagesPath && fs.existsSync(pagesPath) ? JSON.parse(fs.readFileSync(pagesPath, 'utf8')) : {};

const FONT = 'Times New Roman';
const PAGE_W = 11906;               // A4
const MARGIN = 1134;                // 2 см
const CONTENT_W = PAGE_W - 2 * MARGIN;
const LETTERS = ['а', 'ә', 'б', 'в', 'г'];
const ANSWER_COLS = 12;

const topicKey = (title) => title.split('.')[0].trim(); // "§12"
const nTopics = data.reduce((a, s) => a + s.topics.length, 0);
const nQuestions = data.reduce((a, s) => a + s.topics.reduce((b, t) => b + t.questions.length, 0), 0);

const p = (text, opts = {}) => new Paragraph({ children: [new TextRun({ text, ...(opts.run || {}) })], ...(opts.para || {}) });

// ---------- Титул беті ----------
const title = [
  p('', { para: { spacing: { before: 2400 } } }),
  p('БИОЛОГИЯ', { para: { alignment: AlignmentType.CENTER, spacing: { after: 120 } }, run: { size: 64, bold: true, color: '1F3864' } }),
  p('7-сынып', { para: { alignment: AlignmentType.CENTER, spacing: { after: 600 } }, run: { size: 40, bold: true } }),
  p('Оқулықтың әр тақырыбына арналған', { para: { alignment: AlignmentType.CENTER }, run: { size: 32 } }),
  p('тест тапсырмалары және жауаптары', { para: { alignment: AlignmentType.CENTER, spacing: { after: 600 } }, run: { size: 32 } }),
  p(`${data.length} бөлім  ·  ${nTopics} тақырып  ·  ${nQuestions} тест сұрағы`, { para: { alignment: AlignmentType.CENTER, spacing: { after: 1200 } }, run: { size: 26, bold: true } }),
  p('Оқулық: А.Р. Соловьева, Б.Т. Ибраимова, Ж.Э. Алина. Биология: Жалпы білім беретін мектептің 7-сыныбына арналған оқулық. – Алматы: Атамұра, 2017. – 240 бет.', { para: { alignment: AlignmentType.CENTER, spacing: { after: 360 } }, run: { size: 22, italics: true } }),
  p('Әр тақырыптың тесті жаңа беттен басталады. Әр сұрақтың бес жауап нұсқасы бар (а, ә, б, в, г), олардың біреуі ғана дұрыс. Барлық тесттің жауаптары құжаттың соңындағы «Жауаптар» бөлімінде берілген.', { para: { alignment: AlignmentType.CENTER }, run: { size: 22 } }),
];

// ---------- Мазмұны ----------
const tocLine = (text, page, bold) => new Paragraph({
  tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_W, leader: LeaderType.DOT }],
  spacing: { after: bold ? 40 : 0, before: bold ? 120 : 0 },
  indent: bold ? undefined : { left: 284 },
  children: [new TextRun({ text, bold, size: bold ? 22 : 21 }), new TextRun({ text: `\t${page ?? '…'}`, bold, size: bold ? 22 : 21 })],
});
const toc = [new Paragraph({ children: [new PageBreak()] }), p('МАЗМҰНЫ', { para: { heading: HeadingLevel.HEADING_1 } })];
for (const s of data) {
  toc.push(tocLine(s.title, pages[topicKey(s.topics[0].title)], true));
  for (const t of s.topics) toc.push(tocLine(`${t.title} (${t.questions.length} сұрақ)`, pages[topicKey(t.title)], false));
}
toc.push(tocLine('Жауаптар', pages.answers, true));

// ---------- Тесттер ----------
const body = [];
for (const s of data) {
  s.topics.forEach((t, ti) => {
    if (ti === 0) {
      body.push(new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: true, children: [new TextRun(s.title)] }));
      body.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t.title)] }));
    } else {
      body.push(new Paragraph({ heading: HeadingLevel.HEADING_2, pageBreakBefore: true, children: [new TextRun(t.title)] }));
    }
    body.push(p(`Тест тапсырмалары (${t.questions.length} сұрақ). Дұрыс жауапты белгілеңдер.`, { para: { spacing: { after: 60 } }, run: { italics: true, size: 22 } }));
    body.push(p('Аты-жөні: ______________________________   Сыныбы: ________   Күні: __________', {
      para: { spacing: { after: 200 }, border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: '999999', space: 4 } } },
      run: { size: 22 },
    }));
    t.questions.forEach((q, qi) => {
      body.push(new Paragraph({
        keepNext: true, keepLines: true, spacing: { before: 120, after: 20 },
        children: [new TextRun({ text: `${qi + 1}. `, bold: true }), new TextRun({ text: q.q, bold: true })],
      }));
      q.options.forEach((o, oi) => {
        body.push(new Paragraph({
          keepNext: oi < q.options.length - 1, keepLines: true,
          indent: { left: 567, hanging: 340 }, spacing: { after: 0 },
          children: [new TextRun(`${LETTERS[oi]})\t${o}`)],
          tabStops: [{ type: TabStopType.LEFT, position: 567 }],
        }));
      });
    });
  });
}

// ---------- Жауаптар ----------
const border = { style: BorderStyle.SINGLE, size: 4, color: '808080' };
const cellBorders = { top: border, bottom: border, left: border, right: border };
const colW = Math.floor(CONTENT_W / ANSWER_COLS);
const tableW = colW * ANSWER_COLS;
const cell = (text, shaded, bold) => new TableCell({
  width: { size: colW, type: WidthType.DXA }, borders: cellBorders,
  shading: shaded ? { fill: 'D9E2F3', type: ShadingType.CLEAR, color: 'auto' } : undefined,
  margins: { top: 30, bottom: 30, left: 40, right: 40 },
  children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text, bold, size: 22 })] })],
});
const answers = [new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: true, children: [new TextRun('ЖАУАПТАР')] })];
for (const s of data) {
  answers.push(p(s.title, { para: { keepNext: true, spacing: { before: 240, after: 60 } }, run: { bold: true, size: 24, color: '1F3864' } }));
  for (const t of s.topics) {
    answers.push(p(t.title, { para: { keepNext: true, spacing: { before: 120, after: 60 } }, run: { bold: true, size: 22 } }));
    const rows = [];
    for (let start = 0; start < t.questions.length; start += ANSWER_COLS) {
      const nums = [], lets = [];
      for (let k = 0; k < ANSWER_COLS; k++) {
        const qi = start + k;
        nums.push(cell(qi < t.questions.length ? String(qi + 1) : '', true, true));
        lets.push(cell(qi < t.questions.length ? t.questions[qi].answer : '', false, false));
      }
      rows.push(new TableRow({ cantSplit: true, children: nums }), new TableRow({ cantSplit: true, children: lets }));
    }
    answers.push(new Table({ width: { size: tableW, type: WidthType.DXA }, columnWidths: Array(ANSWER_COLS).fill(colW), rows }));
  }
}

const doc = new Document({
  creator: 'Claude', title: 'Биология 7-сынып. Тақырыптық тесттер',
  styles: {
    default: { document: { run: { font: FONT, size: 24 }, paragraph: { spacing: { line: 252 } } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { font: FONT, size: 30, bold: true, color: '1F3864' },
        paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 0, after: 200 }, keepNext: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { font: FONT, size: 28, bold: true },
        paragraph: { spacing: { before: 120, after: 120 }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  sections: [{
    properties: { titlePage: true, page: { margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN } } },
    headers: { default: new Header({ children: [p('Биология, 7-сынып · Тақырыптық тесттер', { para: { alignment: AlignmentType.RIGHT }, run: { size: 18, color: '808080' } })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], size: 20 })] })] }) },
    children: [...title, ...toc, ...body, ...answers],
  }],
});

Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(outPath, buf); console.log('written', outPath); });

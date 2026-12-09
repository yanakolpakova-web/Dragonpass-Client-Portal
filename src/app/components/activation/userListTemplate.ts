import { FILE_RULES } from './activationData';

export const TEMPLATE_FILE_NAME = 'dragonpass-user-list-template.xlsx';

const NAVY = 'FF0A2333';
const GREY = 'FF6A7282';
const BORDER = 'FFE5E7EB';

const COLUMNS = [
  {
    header: 'Email',
    width: 34,
    example: 'john.doe@acme.com',
    rule: 'Required. Must be a valid email address, max 254 characters.',
    instruction: 'Email — required, valid email format, max 254 characters.',
  },
  {
    header: 'Client Name',
    width: 26,
    example: 'Acme Corporate',
    rule: 'Optional. Must match your membership template name in SaaS2.0, max 100 characters. Leave blank if not applicable.',
    instruction:
      'Client Name — optional, must match your membership template name in SaaS2.0, max 100 characters. Leave blank if not applicable.',
  },
  {
    header: 'Member Tier',
    width: 20,
    example: 'Gold',
    rule: 'Optional. Must be within your entitled card tiers, max 50 characters. Leave blank if not applicable.',
    instruction:
      'Member Tier — optional, must be within your entitled card tiers, max 50 characters. Leave blank if not applicable.',
  },
];

const FILE_LINES = [
  `File rules: ${FILE_RULES.extensions.join(' or ')}, UTF-8 encoded, max ${FILE_RULES.maxSizeLabel}.`,
  'No duplicate email check is performed, within the file or against previous uploads.',
  'Failed rows can be filtered out of the result file, corrected, and re-uploaded on their own.',
];

/** The workbook as bytes, with no DOM involved, so it can be inspected directly. */
export async function buildUserListTemplate(): Promise<ArrayBuffer> {
  const { Workbook } = await import('exceljs');
  const workbook = new Workbook();
  workbook.creator = 'Dragonpass Client Portal';
  workbook.created = new Date();

  // Sheet 1 — the one customers fill in and upload.
  const list = workbook.addWorksheet('User List');
  list.columns = COLUMNS.map(c => ({ key: c.header, width: c.width }));

  const headerRow = list.getRow(1);
  COLUMNS.forEach((column, i) => {
    const cell = headerRow.getCell(i + 1);
    cell.value = column.header;
    cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: NAVY } };
    cell.alignment = { vertical: 'middle' };
    cell.border = { bottom: { style: 'thin', color: { argb: BORDER } } };
    // The tooltip AC-02 asks for on each header.
    cell.note = { texts: [{ text: column.rule }] };
  });
  headerRow.height = 20;

  const exampleRow = list.getRow(2);
  COLUMNS.forEach((column, i) => {
    const cell = exampleRow.getCell(i + 1);
    cell.value = column.example;
    cell.font = { name: 'Calibri', size: 11, italic: true, color: { argb: GREY } };
  });
  const marker = exampleRow.getCell(COLUMNS.length + 1);
  marker.value = 'example — delete before upload';
  marker.font = { name: 'Calibri', size: 11, italic: true, color: { argb: GREY } };

  list.views = [{ state: 'frozen', ySplit: 1 }];

  // Sheet 2 — reference only, not uploaded.
  const instructions = workbook.addWorksheet('Instructions');
  instructions.columns = [{ width: 110 }];

  const title = instructions.getRow(1);
  title.getCell(1).value = 'How to use this template';
  title.getCell(1).font = { name: 'Calibri', size: 14, bold: true, color: { argb: NAVY } };
  title.height = 22;

  const lines: { text: string; bold?: boolean }[] = [
    { text: '' },
    { text: 'Fill in the "User List" sheet and upload it. This sheet is reference only.', bold: false },
    { text: '' },
    { text: 'Columns', bold: true },
    ...COLUMNS.map(c => ({ text: c.instruction })),
    { text: '' },
    { text: 'File', bold: true },
    ...FILE_LINES.map(text => ({ text })),
    { text: '' },
    { text: 'Delete the grey example row before uploading.' },
  ];

  lines.forEach((line, i) => {
    const cell = instructions.getRow(i + 2).getCell(1);
    cell.value = line.text;
    cell.font = {
      name: 'Calibri',
      size: 11,
      bold: line.bold ?? false,
      color: { argb: line.bold ? NAVY : GREY },
    };
    cell.alignment = { wrapText: true, vertical: 'top' };
  });

  return workbook.xlsx.writeBuffer();
}

export async function downloadUserListTemplate() {
  const buffer = await buildUserListTemplate();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = TEMPLATE_FILE_NAME;
  link.click();
  URL.revokeObjectURL(url);
}

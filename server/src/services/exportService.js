import fs from 'node:fs/promises';
import path from 'node:path';
import ExcelJS from 'exceljs';

const EXPORT_DIR = path.resolve(process.cwd(), 'server/exports');

const headers = [
  'Full Name',
  'First Name',
  'Last Name',
  'Title',
  'Organization',
  'Email',
  'LinkedIn URL',
  'City',
  'State',
  'Country'
];

const toRows = (records) =>
  records.map((r) => [
    r.fullName,
    r.firstName,
    r.lastName,
    r.title,
    r.organization,
    r.email,
    r.linkedinUrl,
    r.city,
    r.state,
    r.country
  ]);

export const exportContacts = async (records) => {
  await fs.mkdir(EXPORT_DIR, { recursive: true });

  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const csvName = `prospects-${stamp}.csv`;
  const xlsxName = `prospects-${stamp}.xlsx`;
  const csvPath = path.join(EXPORT_DIR, csvName);
  const xlsxPath = path.join(EXPORT_DIR, xlsxName);

  const rows = toRows(records);

  const csv = [headers.join(','), ...rows.map((row) => row.map((v) => `"${String(v || '').replaceAll('"', '""')}"`).join(','))].join('\n');

  await fs.writeFile(csvPath, csv, 'utf8');

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Prospects');
  sheet.addRow(headers);
  rows.forEach((row) => sheet.addRow(row));
  await workbook.xlsx.writeFile(xlsxPath);

  return {
    csvName,
    xlsxName,
    csvPath,
    xlsxPath
  };
};

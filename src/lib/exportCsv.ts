import type { Lang, ProgramItem, ProgramMatchResult } from '../types';

function csvEscape(value: string | number | boolean | null | undefined): string {
  const s = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportProgramsToCsv(
  rows: Array<ProgramItem & { match: ProgramMatchResult }>,
  lang: Lang
): void {
  const headers = [
    'Match %',
    'Waiver Status',
    'Country',
    'City',
    'Region',
    'University',
    'Course',
    'Degree',
    'Skills',
    'Duration',
    'Application Fee (LoA)',
    'Tuition Display',
    'Min IELTS',
    'Min TOEFL iBT',
    'English Requirement',
    'Academic Requirement',
    'Intake / Deadline',
    'Official Registration URL',
    'Data Source'
  ];

  const lines = [headers.map(csvEscape).join(',')];
  for (const r of rows) {
    lines.push(
      [
        r.match.isPersonalized ? `${r.match.score}%` : '—',
        r.isFreeWaiver ? 'Free Waiver / Tuition-Free' : 'Partial / Paid',
        lang === 'id' ? r.country : r.countryEn,
        r.city,
        r.region,
        r.university,
        r.course,
        r.degree,
        r.skills.join('; '),
        r.durationLabel,
        r.applicationFeeDisplay,
        r.costDisplay,
        r.ieltsMin,
        r.toeflMin,
        lang === 'id' ? r.englishNote : r.englishNoteEn,
        lang === 'id' ? r.academicReq : r.academicReqEn,
        r.intake,
        r.url,
        r.source
      ]
        .map(csvEscape)
        .join(',')
    );
  }

  // UTF-8 BOM for clean Excel compatibility
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `waivrio-masters-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

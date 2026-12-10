import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import * as XLSX from 'xlsx';
import { allSurveys, getQuestionList } from '../src/data/surveys.js';

const url = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRoleKey) {
  console.error('缺少 SUPABASE_URL 或 SUPABASE_SERVICE_ROLE_KEY。请在本地 .env.local 中配置管理员密钥。');
  process.exit(1);
}

const supabase = createClient(url, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function fetchAllRows(surveyType) {
  const allRows = [];
  const pageSize = 1000;
  for (let from = 0; ; from += pageSize) {
    const to = from + pageSize - 1;
    const { data, error } = await supabase
      .from('survey_submissions')
      .select('survey_type, answers, submitted_at')
      .eq('survey_type', surveyType)
      .order('submitted_at', { ascending: true })
      .range(from, to);
    if (error) throw error;
    allRows.push(...(data ?? []));
    if (!data || data.length < pageSize) break;
  }
  return allRows;
}

function cellValue(question, value) {
  if (value === undefined || value === null || value === '') return '';
  const selected = Array.isArray(value) ? value : [value];
  const labels = selected.map((code) => {
    const option = question.options?.find((item) => item.value === code);
    return option ? `${option.value}. ${option.label}` : String(code);
  });
  return labels.join('；');
}

async function exportSurvey(surveyType, survey) {
  const rows = await fetchAllRows(surveyType);
  const questions = getQuestionList(survey);
  const records = rows.map((row) => {
    const record = { 提交时间: row.submitted_at };
    for (const question of questions) {
      record[question.title] = cellValue(question, row.answers?.[question.id]);
    }
    return record;
  });

  const worksheet = XLSX.utils.json_to_sheet(records, {
    header: ['提交时间', ...questions.map((question) => question.title)],
  });
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, survey.audience);

  const outputDir = path.resolve('exports');
  fs.mkdirSync(outputDir, { recursive: true });
  const baseName = `${surveyType}-问卷答卷-${new Date().toISOString().slice(0, 10)}`;
  XLSX.writeFile(workbook, path.join(outputDir, `${baseName}.xlsx`));
  fs.writeFileSync(path.join(outputDir, `${baseName}.csv`), `\uFEFF${XLSX.utils.sheet_to_csv(worksheet)}`, 'utf8');
  console.log(`${survey.audience}：已导出 ${rows.length} 份答卷`);
}

try {
  await exportSurvey('teacher', allSurveys.teacher);
  await exportSurvey('student', allSurveys.student);
  console.log('导出完成。文件位于项目根目录的 exports/ 文件夹。请勿将答卷文件上传到公开 GitHub 仓库。');
} catch (error) {
  console.error('导出失败：', error.message ?? error);
  process.exit(1);
}

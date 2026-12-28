// data/terms.json 점검: node scripts/check-terms.mjs
import { readFileSync } from 'node:fs';
const { updated, stages, terms } = JSON.parse(readFileSync(new URL('../data/terms.json', import.meta.url), 'utf8'));
const bad = [], ids = new Set(), st = new Set(stages.map(s => s.id));
if (!/^\d\d\.\d\d\.\d\d$/.test(updated)) bad.push('updated는 YY.MM.DD 형식이어야 합니다.');
for (const t of terms) {
  const n = t.name || t.id;
  if (!/^[a-z0-9]+$/.test(t.id || '')) bad.push(`${n}: id는 영문 소문자와 숫자만 씁니다.`);
  if (ids.has(t.id)) bad.push(`${n}: id '${t.id}'가 중복됩니다.`);
  ids.add(t.id);
  if (!st.has(t.stage)) bad.push(`${n}: stage '${t.stage}'가 없습니다.`);
  for (const k of ['name', 'en', 'definition', 'analogy', 'detail']) if (typeof t[k] !== 'string' || !t[k].trim()) bad.push(`${n}: ${k}가 비어 있습니다.`);
  if (!Array.isArray(t.related)) bad.push(`${n}: related는 목록이어야 합니다.`);
  if (t.source && !/^https:\/\//.test(t.source.url)) bad.push(`${n}: source.url은 https:// 로 시작해야 합니다.`);
}
for (const t of terms) for (const r of t.related || []) if (!ids.has(r) || r === t.id) bad.push(`${t.name}: related '${r}'를 확인하세요.`);
// 공개 저장소이므로 사내 검토 표기가 섞이면 막는다
for (const w of ['[안', '[결정', '[사실', '당사 쓰임새', '⚠']) if (JSON.stringify(terms).includes(w)) bad.push(`사내용 표기 '${w}'가 들어 있습니다. 공개판에서 빼 주세요.`);
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`정상: 용어 ${terms.length}개, 단계 ${stages.length}개`);

import fs from 'fs';
import path from 'path';

const base = 'https://portal.pratyakshayurveda.in/api/';
const outDir = 'temp_discovery/full_papers';
fs.mkdirSync(outDir, { recursive: true });

async function harvestPapers() {
  console.log('=== HARVESTING ALL TEST PAPERS & REAL QUESTIONS ===');
  const seriesData = JSON.parse(fs.readFileSync('temp_discovery/api_data/test-series.json', 'utf8')).data || [];
  console.log(`Found ${seriesData.length} test series.`);

  // Collect unique paper IDs
  const uniquePapers = new Map();
  for (const s of seriesData) {
    if (Array.isArray(s.paperID)) {
      for (const p of s.paperID) {
        if (p && p._id && !uniquePapers.has(p._id)) {
          uniquePapers.set(p._id, {
            ...p,
            seriesID: s._id,
            seriesName: s.name
          });
        }
      }
    }
  }

  console.log(`Total unique paper IDs to fetch: ${uniquePapers.size}`);

  let successCount = 0;
  let failCount = 0;
  let totalQuestionsHarvested = 0;
  const paperEntries = [];
  const allQuestionsMap = new Map();

  // Save manifest
  const paperList = Array.from(uniquePapers.values());
  fs.writeFileSync(path.join(outDir, 'papers_manifest.json'), JSON.stringify(paperList, null, 2));

  // Fetch with controlled concurrency (5 at a time)
  const pKeys = Array.from(uniquePapers.keys());
  const BATCH_SIZE = 5;

  for (let i = 0; i < pKeys.length; i += BATCH_SIZE) {
    const chunk = pKeys.slice(i, i + BATCH_SIZE);
    await Promise.all(chunk.map(async (pId) => {
      const meta = uniquePapers.get(pId);
      const outPath = path.join(outDir, `paper_${pId}.json`);

      // If already downloaded and valid, skip
      if (fs.existsSync(outPath)) {
        try {
          const cached = JSON.parse(fs.readFileSync(outPath, 'utf8'));
          if (cached.data?.questionList?.length > 0) {
            successCount++;
            const qCount = cached.data.questionList.length;
            totalQuestionsHarvested += qCount;
            paperEntries.push({ id: pId, title: meta.title, questionCount: qCount });
            cached.data.questionList.forEach(q => {
              if (q && q._id) allQuestionsMap.set(q._id, { ...q, paperID: pId });
            });
            return;
          }
        } catch {}
      }

      try {
        const res = await fetch(`${base}test-paper/student/${pId}`);
        if (!res.ok) {
          failCount++;
          return;
        }
        const json = await res.json();
        if (json.status && json.data) {
          fs.writeFileSync(outPath, JSON.stringify(json, null, 2));
          successCount++;
          const qCount = json.data.questionList?.length || 0;
          totalQuestionsHarvested += qCount;
          paperEntries.push({ id: pId, title: meta.title, questionCount: qCount });
          if (Array.isArray(json.data.questionList)) {
            json.data.questionList.forEach(q => {
              if (q && q._id) allQuestionsMap.set(q._id, { ...q, paperID: pId });
            });
          }
        } else {
          failCount++;
        }
      } catch (err) {
        failCount++;
      }
    }));

    if ((i + BATCH_SIZE) % 25 === 0 || i + BATCH_SIZE >= pKeys.length) {
      console.log(`Progress: ${Math.min(i + BATCH_SIZE, pKeys.length)} / ${pKeys.length} papers processed. (Harvested ${allQuestionsMap.size} unique questions so far)`);
    }
  }

  console.log('\n=== PAPERS HARVEST COMPLETE ===');
  console.log(`Successfully fetched papers: ${successCount}`);
  console.log(`Failed/Unavailable papers: ${failCount}`);
  console.log(`Total unique authentic questions harvested: ${allQuestionsMap.size}`);

  // Save index of all questions
  const allQuestionsList = Array.from(allQuestionsMap.values());
  fs.writeFileSync(path.join(outDir, 'all_questions_consolidated.json'), JSON.stringify(allQuestionsList, null, 2));
  fs.writeFileSync(path.join(outDir, 'papers_summary.json'), JSON.stringify(paperEntries, null, 2));
}

harvestPapers();


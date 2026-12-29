/* ResumePulse AI — Client-side ATS Analyzer + Optional Gemini AI Deep Review */

const STORAGE_KEY_API = 'resumepulse_gemini_key';
const STORAGE_KEY_MODEL = 'resumepulse_gemini_model';
const STORAGE_KEY_HISTORY = 'resumepulse_history';

const SKILL_BANK = [
  'python', 'javascript', 'typescript', 'java', 'c++', 'c#', 'go', 'rust', 'php', 'ruby',
  'html', 'css', 'react', 'next.js', 'angular', 'vue', 'node.js', 'express', 'django', 'flask',
  'fastapi', 'streamlit', 'spring boot', 'graphql', 'rest api', 'apis', 'microservices',
  'sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'firebase', 'supabase', 'sqlite',
  'excel', 'power bi', 'tableau', 'looker', 'pandas', 'numpy', 'scikit-learn', 'tensorflow',
  'pytorch', 'keras', 'machine learning', 'deep learning', 'nlp', 'llm', 'generative ai',
  'prompt engineering', 'rag', 'langchain', 'data analysis', 'data visualization', 'statistics',
  'etl', 'airflow', 'spark', 'bigquery', 'snowflake', 'a/b testing', 'forecasting',
  'git', 'github', 'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'ci/cd', 'terraform',
  'linux', 'vercel', 'netlify', 'nginx', 'jenkins', 'github actions', 'monitoring',
  'hr operations', 'recruitment', 'talent acquisition', 'onboarding', 'employee relations',
  'payroll', 'compliance', 'performance management', 'ats', 'linkedin recruiter', 'sourcing',
  'interviewing', 'manpower planning', 'staffing', 'stakeholder management', 'project management',
  'agile', 'scrum', 'jira', 'confluence', 'notion', 'crm', 'salesforce', 'hubspot',
  'seo', 'content strategy', 'copywriting', 'market research', 'financial modeling', 'budgeting',
  'figma', 'ui/ux', 'wireframing', 'prototyping', 'communication', 'leadership',
  'problem solving', 'analytical thinking', 'collaboration', 'team management',
  'time management', 'presentation', 'negotiation', 'mentoring', 'critical thinking'
];

const SKILL_ALIASES = {
  'js': 'javascript',
  'ts': 'typescript',
  'py': 'python',
  'postgres': 'postgresql',
  'powerbi': 'power bi',
  'ml': 'machine learning',
  'dl': 'deep learning',
  'genai': 'generative ai',
  'gen ai': 'generative ai',
  'reactjs': 'react',
  'nextjs': 'next.js',
  'nodejs': 'node.js',
  'rest apis': 'rest api',
  'restful api': 'rest api',
  'restful apis': 'rest api',
  'cicd': 'ci/cd',
  'google cloud': 'gcp',
  'amazon web services': 'aws',
  'microsoft excel': 'excel',
  'data analytics': 'data analysis',
  'natural language processing': 'nlp',
  'large language models': 'llm',
  'human resources': 'hr operations'
};

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'have', 'will', 'your', 'are', 'you',
  'our', 'their', 'about', 'into', 'more', 'than', 'also', 'able', 'well', 'such', 'both',
  'work', 'working', 'experience', 'years', 'year', 'role', 'team', 'company', 'strong',
  'good', 'skills', 'skill', 'knowledge', 'ability', 'required', 'preferred', 'plus',
  'responsibilities', 'requirements', 'qualifications', 'description', 'job', 'must', 'should',
  'looking', 'seeking', 'candidate', 'ideal', 'build', 'using', 'used', 'including', 'across',
  'within', 'new', 'high', 'based', 'ensure', 'support', 'help', 'day', 'time', 'related',
  'degree', 'bachelor', 'master', 'education', 'equivalent', 'equal', 'opportunity', 'all',
  'other', 'various', 'multiple', 'effectively', 'efficiently', 'excellent', 'proven', 'track',
  'record', 'demonstrated', 'understanding', 'familiarity', 'proficiency', 'proficient',
  'hands', 'minimum', 'least', 'great', 'join', 'who', 'what', 'when', 'where', 'how', 'can',
  'may', 'would', 'could', 'been', 'being', 'were', 'was', 'has', 'had', 'not', 'but', 'per'
]);

const STRONG_VERBS = [
  'built', 'developed', 'designed', 'engineered', 'implemented', 'launched', 'led', 'managed',
  'created', 'automated', 'optimized', 'reduced', 'increased', 'improved', 'delivered',
  'streamlined', 'analyzed', 'accelerated', 'spearheaded', 'architected', 'scaled', 'resolved',
  'transformed', 'negotiated', 'recruited', 'mentored', 'trained', 'standardized', 'deployed',
  'integrated', 'orchestrated', 'generated', 'achieved', 'exceeded', 'saved', 'drove', 'owned'
];

const WEAK_PHRASES = [
  'responsible for', 'worked on', 'helped with', 'assisted in', 'duties included',
  'tasked with', 'involved in', 'familiar with', 'participated in', 'tried to'
];

const SECTIONS = [
  { id: 'summary', label: 'Summary / Objective', patterns: [/\bsummary\b/i, /\bobjective\b/i, /\bprofile\b/i, /\babout me\b/i] },
  { id: 'experience', label: 'Work Experience', patterns: [/\bexperience\b/i, /\bemployment\b/i, /\bwork history\b/i, /\binternship/i] },
  { id: 'skills', label: 'Skills', patterns: [/\bskills\b/i, /\btechnical skills\b/i, /\bcore competencies\b/i, /\btechnologies\b/i] },
  { id: 'education', label: 'Education', patterns: [/\beducation\b/i, /\bacademic\b/i, /\bb\.?tech\b/i, /\bb\.?e\b/i, /\bm\.?sc\b/i, /\bbachelor/i, /\bmaster/i, /\bmba\b/i] },
  { id: 'projects', label: 'Projects', patterns: [/\bprojects?\b/i, /\bportfolio\b/i] },
  { id: 'certs', label: 'Certifications / Achievements', patterns: [/\bcertifications?\b/i, /\bachievements?\b/i, /\bawards?\b/i, /\blicenses?\b/i] }
];

const SAMPLE_RESUME = `PRIYA SHARMA
Chennai, India | priya.sharma@email.com | +91 98765 43210
linkedin.com/in/priyasharma-dev | github.com/priyasharma

SUMMARY
Detail-oriented Data Analyst & Python Developer with 2+ years of experience building automated reporting pipelines, SQL dashboards, and generative AI tools. Passionate about turning raw business data into clear decisions.

SKILLS
Python, SQL, Excel, Power BI, Pandas, NumPy, Data Visualization, Git, GitHub, Streamlit, Prompt Engineering, Communication, Problem Solving

EXPERIENCE
Data Analyst — NovaTech Solutions (2024 – Present)
• Built automated Python & SQL ETL scripts that reduced weekly reporting time by 60% across 4 business teams.
• Designed interactive Power BI dashboards tracking KPI conversion rates, helping leadership improve retention by 14%.
• Responsible for cleaning 500k+ monthly customer records in Excel and PostgreSQL.
• Worked on stakeholder presentations for monthly business reviews.

Junior Analyst Intern — FinEdge Labs (2023 – 2024)
• Analyzed sales funnel datasets with Pandas and identified 3 drop-off stages worth $45,000/quarter.
• Assisted in creating automated email summary templates for the recruitment & operations team.

PROJECTS
AI Resume Screener | Python, Streamlit, NLP
• Developed an ATS keyword matcher and PDF parser used by 120+ student peers during placement season.

EDUCATION
B.E. in Computer Science — Anna University (2023) | CGPA: 8.6 / 10

CERTIFICATIONS
Google Data Analytics Professional Certificate (2024)`;

const SAMPLE_JD = `Role: Senior Data & AI Analyst
Location: Bengaluru / Hybrid

Responsibilities:
- Design and maintain scalable SQL queries, ETL pipelines, and executive dashboards in Power BI or Tableau.
- Partner with HR operations and product teams to analyze recruitment funnels, retention metrics, and forecasting models.
- Build Python scripts and LLM / generative AI workflows to automate reporting and document analysis.
- Present clear data visualization insights and A/B testing results to senior stakeholders.

Requirements:
- 2+ years of experience in data analysis using Python, SQL, PostgreSQL, and Excel.
- Hands-on experience with Power BI, Tableau, Pandas, NumPy, and statistics.
- Familiarity with cloud tools (AWS or GCP), Docker, Git, and CI/CD pipelines.
- Strong stakeholder management, communication, and analytical thinking skills.`;

let lastAnalysis = null;
const $ = (id) => document.getElementById(id);

function init() {
  if (window.pdfjsLib) {
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  }
  bindEvents();
  updateAiStatusUI();
  updateHistoryBadge();
  updateWordCounts();
}

function bindEvents() {
  $('resumeText').addEventListener('input', updateWordCounts);
  $('jdText').addEventListener('input', updateWordCounts);

  $('clearResumeBtn').addEventListener('click', () => {
    $('resumeText').value = '';
    $('resumeFile').value = '';
    $('dropzoneTitle').innerHTML = 'Drop your resume here or <span>browse</span>';
    $('dropzoneMeta').textContent = 'Supports PDF, DOCX, TXT • Private, stays on your device';
    $('parseBadge').classList.add('hidden');
    updateWordCounts();
  });

  $('clearJdBtn').addEventListener('click', () => {
    $('jdText').value = '';
    $('roleTitle').value = '';
    updateWordCounts();
  });

  const dz = $('dropzone');
  const fileInput = $('resumeFile');
  fileInput.addEventListener('change', (e) => {
    if (e.target.files?.[0]) handleFileUpload(e.target.files[0]);
  });

  ['dragenter', 'dragover'].forEach((evt) => {
    dz.addEventListener(evt, (e) => {
      e.preventDefault();
      dz.classList.add('dragover');
    });
  });

  ['dragleave', 'drop'].forEach((evt) => {
    dz.addEventListener(evt, (e) => {
      e.preventDefault();
      dz.classList.remove('dragover');
    });
  });

  dz.addEventListener('drop', (e) => {
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFileUpload(file);
  });

  $('sampleBtn').addEventListener('click', () => {
    $('resumeText').value = SAMPLE_RESUME;
    $('jdText').value = SAMPLE_JD;
    $('roleTitle').value = 'Senior Data & AI Analyst';
    $('parseBadge').textContent = 'Sample loaded';
    $('parseBadge').classList.remove('hidden');
    updateWordCounts();
    runAnalysis();
    showToast('Sample resume & JD loaded and analyzed!', 'success');
  });

  $('analyzeBtn').addEventListener('click', runAnalysis);
  $('aiDeepBtn').addEventListener('click', triggerAiReview);
  $('exportMdBtn').addEventListener('click', exportMarkdown);
  $('printBtn').addEventListener('click', () => window.print());

  document.querySelectorAll('.tab').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  $('aiSettingsBtn').addEventListener('click', openAiModal);
  $('openKeyFromTabBtn').addEventListener('click', openAiModal);
  $('saveKeyBtn').addEventListener('click', saveAiKey);
  $('removeKeyBtn').addEventListener('click', removeAiKey);
  $('historyBtn').addEventListener('click', openHistoryModal);
  $('clearHistoryBtn').addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY_HISTORY);
    renderHistory();
    updateHistoryBadge();
    showToast('Scan history cleared.', 'success');
  });

  document.querySelectorAll('[data-close]').forEach((el) => {
    el.addEventListener('click', () => {
      $(el.dataset.close).classList.add('hidden');
    });
  });
}

function showToast(msg, type = '') {
  const t = $('toast');
  t.textContent = msg;
  t.className = 'toast' + (type ? ' ' + type : '');
  t.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.add('hidden'), 3800);
}

function countWords(text) {
  const trimmed = (text || '').trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function updateWordCounts() {
  $('resumeStats').textContent = `${countWords($('resumeText').value)} words`;
  $('jdStats').textContent = `${countWords($('jdText').value)} words`;
}

async function handleFileUpload(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  $('dropzoneTitle').textContent = file.name;
  $('dropzoneMeta').textContent = 'Parsing file locally...';

  try {
    let text = '';
    if (ext === 'txt' || ext === 'md') {
      text = await file.text();
    } else if (ext === 'pdf') {
      if (!window.pdfjsLib) throw new Error('PDF parser is still loading. Try again in a moment.');
      const buf = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
      const pages = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        pages.push(content.items.map((item) => item.str).join(' '));
      }
      text = pages.join('\n\n');
    } else if (ext === 'docx') {
      if (!window.mammoth) throw new Error('DOCX parser is still loading. Try again in a moment.');
      const buf = await file.arrayBuffer();
      const res = await mammoth.extractRawText({ arrayBuffer: buf });
      text = res.value;
    } else {
      throw new Error('Unsupported format. Please upload PDF, DOCX, TXT, or MD.');
    }

    text = text.trim();
    if (!text) {
      throw new Error('No readable text found. If it is a scanned image PDF, paste the text manually.');
    }

    $('resumeText').value = text;
    $('dropzoneMeta').textContent = `Loaded ${(file.size / 1024).toFixed(1)} KB • ${countWords(text)} words`;
    $('parseBadge').textContent = `Parsed ${ext.toUpperCase()}`;
    $('parseBadge').classList.remove('hidden');
    updateWordCounts();
    showToast(`Parsed ${file.name} successfully!`, 'success');
  } catch (err) {
    $('dropzoneMeta').textContent = 'Upload failed — try pasting text instead.';
    showToast(err.message || 'Could not parse file.', 'error');
  }
}

function normalizeText(raw) {
  let s = (raw || '').toLowerCase();
  for (const [alias, canonical] of Object.entries(SKILL_ALIASES)) {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    s = s.replace(new RegExp(`\\b${escaped}\\b`, 'g'), canonical);
  }
  return s;
}

function hasSkill(normalizedText, skill) {
  const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const boundaryLeft = /^[a-z0-9]/.test(skill) ? '\\b' : '(?:^|\\s|[,;|(\\[])';
  const boundaryRight = /[a-z0-9]$/.test(skill) ? '\\b' : '(?:$|\\s|[,;|)\\].])';
  return new RegExp(`${boundaryLeft}${escaped}${boundaryRight}`, 'i').test(normalizedText);
}

function extractImportantTerms(jdRaw) {
  const norm = normalizeText(jdRaw);
  const foundSkills = SKILL_BANK.filter((s) => hasSkill(norm, s));

  const tokens = norm
    .replace(/[^a-z0-9+#./-\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));

  const freq = {};
  for (const t of tokens) {
    freq[t] = (freq[t] || 0) + 1;
  }

  const extraTerms = Object.entries(freq)
    .filter(([w, c]) => c >= 2 && !foundSkills.some((sk) => sk.includes(w)))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([w]) => w);

  return [...new Set([...foundSkills, ...extraTerms])];
}

function analyzeResume(resumeRaw, jdRaw, roleTitle) {
  const normResume = normalizeText(resumeRaw);
  const hasJd = countWords(jdRaw) >= 12;

  const detectedSkills = SKILL_BANK.filter((s) => hasSkill(normResume, s));
  const targetKeywords = hasJd ? extractImportantTerms(jdRaw) : [];

  const matchedKeywords = hasJd ? targetKeywords.filter((k) => hasSkill(normResume, k)) : [];
  const missingKeywords = hasJd ? targetKeywords.filter((k) => !hasSkill(normResume, k)) : [];

  const contacts = [
    { label: 'Email address', ok: /[\w.+-]+@[\w-]+\.[\w.-]+/.test(resumeRaw), note: 'Required' },
    { label: 'Phone number', ok: /(?:\+?\d[\d\s\-().]{7,}\d)/.test(resumeRaw), note: 'Required' },
    { label: 'LinkedIn profile', ok: /linkedin\.com\/in\//i.test(resumeRaw), note: 'Recommended' },
    { label: 'GitHub / Portfolio', ok: /(github\.com|gitlab\.com|behance\.net|dribbble\.com|portfolio)/i.test(resumeRaw), note: 'Nice to have' }
  ];

  const sectionResults = SECTIONS.map((sec) => ({
    label: sec.label,
    ok: sec.patterns.some((p) => p.test(resumeRaw))
  }));

  const foundStrong = STRONG_VERBS.filter((v) => new RegExp(`\\b${v}\\b`, 'i').test(resumeRaw));
  const foundWeak = WEAK_PHRASES.filter((p) => normResume.includes(p));

  const metricMatches = resumeRaw.match(/\b\d+(?:\.\d+)?%|\$\s?\d[\d,.]*k?|\b₹\s?\d[\d,.]*|\b\d+\+\s?(?:years?|projects?|clients?|users?|teams?|records?|students?|candidates?)|\b\d+x\b/gi) || [];
  const bulletCount = (resumeRaw.match(/(?:^|\n)\s*[•\-*▪]\s+/g) || []).length;
  const wordCount = countWords(resumeRaw);

  let keywordScore = 0;
  const keywordMax = 40;
  if (hasJd && targetKeywords.length > 0) {
    keywordScore = Math.round((matchedKeywords.length / targetKeywords.length) * keywordMax);
  } else {
    keywordScore = Math.min(keywordMax, Math.round((detectedSkills.length / 10) * keywordMax));
  }

  const sectionHits = sectionResults.filter((s) => s.ok).length;
  const sectionScore = Math.round((sectionHits / sectionResults.length) * 20);
  const verbScore = Math.max(0, Math.min(15, foundStrong.length * 3 - foundWeak.length * 2));
  const impactScore = Math.min(15, metricMatches.length * 3 + (bulletCount >= 4 ? 3 : 0));
  const contactHits = contacts.slice(0, 3).filter((c) => c.ok).length;
  const lengthOk = wordCount >= 220 && wordCount <= 950;
  const formatScore = Math.min(10, contactHits * 2.5 + (lengthOk ? 2.5 : 1));
  const totalScore = Math.min(100, Math.round(keywordScore + sectionScore + verbScore + impactScore + formatScore));

  const recs = [];
  if (!hasJd) {
    recs.push({
      priority: 'med',
      title: 'Paste a target Job Description',
      detail: 'Adding a real JD unlocks exact missing-keyword matching tailored to the role you are applying for.'
    });
  } else if (missingKeywords.length > 0) {
    recs.push({
      priority: missingKeywords.length >= 5 ? 'high' : 'med',
      title: `Close ${missingKeywords.length} keyword gap${missingKeywords.length > 1 ? 's' : ''}`,
      detail: `Weave relevant missing terms like ${missingKeywords.slice(0, 6).join(', ')} naturally into your Skills or Experience bullets.`
    });
  }

  if (foundWeak.length > 0) {
    recs.push({
      priority: 'high',
      title: 'Replace passive phrasing with action verbs',
      detail: `Found weak phrases (${foundWeak.map((w) => `"${w}"`).join(', ')}). Swap them with stronger verbs like "Built", "Automated", "Reduced", or "Led".`
    });
  }

  if (metricMatches.length < 3) {
    recs.push({
      priority: 'high',
      title: 'Quantify your achievements',
      detail: `Only ${metricMatches.length} measurable result(s) detected. Aim for numbers, percentages (%), time saved, or revenue/team scale in at least 3–5 bullets.`
    });
  }

  const missingSections = sectionResults.filter((s) => !s.ok).map((s) => s.label);
  if (missingSections.length > 0) {
    recs.push({
      priority: missingSections.length >= 2 ? 'med' : 'low',
      title: 'Complete missing resume sections',
      detail: `Consider adding clear headings for: ${missingSections.join(', ')}. ATS parsers rely on standard labels.`
    });
  }

  if (!contacts[2].ok) {
    recs.push({
      priority: 'low',
      title: 'Add your LinkedIn profile URL',
      detail: 'Recruiters frequently check LinkedIn right after scanning a resume. Include a clean custom link in the header.'
    });
  }

  if (!lengthOk) {
    recs.push({
      priority: 'med',
      title: wordCount < 220 ? 'Expand thin experience details' : 'Tighten resume length',
      detail: wordCount < 220
        ? `Your resume is only ${wordCount} words. Add specific project outcomes, tools used, and impact.`
        : `Your resume is ${wordCount} words. Trim older or low-signal bullets to keep it crisp (1–2 pages).`
    });
  }

  if (recs.length === 0) {
    recs.push({
      priority: 'low',
      title: 'Strong resume foundation!',
      detail: 'Your structure, metrics, and keyword match look solid. Try Gemini AI Deep Review for final bullet polish and mock interview questions.'
    });
  }

  const matchRate = hasJd && targetKeywords.length
    ? Math.round((matchedKeywords.length / targetKeywords.length) * 100)
    : null;

  return {
    timestamp: new Date().toISOString(),
    roleTitle: roleTitle.trim() || (hasJd ? 'Target Role' : 'General ATS Audit'),
    hasJd,
    totalScore,
    matchRate,
    breakdown: [
      { label: hasJd ? 'JD Keyword Match' : 'Skill Coverage', score: keywordScore, max: 40 },
      { label: 'Section Completeness', score: sectionScore, max: 20 },
      { label: 'Action Verbs & Tone', score: verbScore, max: 15 },
      { label: 'Quantified Impact', score: impactScore, max: 15 },
      { label: 'Contact & Formatting', score: Math.round(formatScore), max: 10 }
    ],
    wordCount,
    bulletCount,
    metricCount: metricMatches.length,
    detectedSkills,
    matchedKeywords,
    missingKeywords,
    contacts,
    sectionResults,
    foundStrong,
    foundWeak,
    recs
  };
}

function runAnalysis() {
  const resumeRaw = $('resumeText').value.trim();
  const jdRaw = $('jdText').value.trim();
  const roleTitle = $('roleTitle').value;

  if (countWords(resumeRaw) < 20) {
    showToast('Please upload a resume file or paste at least 20 words of resume text.', 'error');
    return;
  }

  const analysis = analyzeResume(resumeRaw, jdRaw, roleTitle);
  lastAnalysis = analysis;
  saveHistory(analysis);
  renderAnalysis(analysis);

  $('resultsSection').classList.remove('hidden');
  $('resultsSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderAnalysis(a) {
  $('resultsTitle').textContent = a.roleTitle;
  $('resultsMeta').textContent = `${a.hasJd ? 'Matched against job description' : 'General ATS audit (no JD provided)'} • ${a.wordCount} words scanned`;

  const circumference = 2 * Math.PI * 76;
  const offset = circumference * (1 - a.totalScore / 100);
  const progressEl = $('gaugeProgress');
  progressEl.style.strokeDashoffset = offset;

  let color = '#ef4444';
  let verdictClass = 'low';
  let verdictText = 'Needs Work';
  let summary = 'Major gaps found — apply the high-impact fixes first before sending this out.';

  if (a.totalScore >= 80) {
    color = '#22c55e';
    verdictClass = 'good';
    verdictText = 'Strong Match';
    summary = 'Great alignment! A few quick tweaks can make this resume interview-ready.';
  } else if (a.totalScore >= 60) {
    color = '#f59e0b';
    verdictClass = 'mid';
    verdictText = 'Good Potential';
    summary = 'Solid base — adding missing keywords and measurable outcomes will boost your score.';
  }

  progressEl.style.stroke = color;
  animateNumber($('overallScore'), a.totalScore);
  const pill = $('verdictPill');
  pill.className = `verdict-pill ${verdictClass}`;
  pill.textContent = verdictText;
  $('verdictSummary').textContent = summary;

  $('breakdownList').innerHTML = a.breakdown.map((b) => {
    const pct = Math.round((b.score / b.max) * 100);
    const barColor = pct >= 75 ? '#22c55e' : pct >= 50 ? '#f59e0b' : '#ef4444';
    return `
      <div>
        <div class="breakdown-row-head">
          <span>${escapeHtml(b.label)}</span>
          <span>${b.score} / ${b.max}</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width:${pct}%;background:${barColor}"></div>
        </div>
      </div>`;
  }).join('');

  $('quickStats').innerHTML = `
    <div class="stat-box"><span class="stat-num">${a.matchRate !== null ? a.matchRate + '%' : '—'}</span><span class="stat-lbl">JD Match</span></div>
    <div class="stat-box"><span class="stat-num">${a.detectedSkills.length}</span><span class="stat-lbl">Skills Found</span></div>
    <div class="stat-box"><span class="stat-num">${a.metricCount}</span><span class="stat-lbl">Metrics Used</span></div>
    <div class="stat-box"><span class="stat-num">${a.foundStrong.length}</span><span class="stat-lbl">Action Verbs</span></div>
  `;

  $('matchedCount').textContent = a.matchedKeywords.length;
  $('missingCount').textContent = a.missingKeywords.length;
  $('detectedCount').textContent = a.detectedSkills.length;

  $('matchedChips').innerHTML = a.matchedKeywords.length
    ? a.matchedKeywords.map((k) => `<span class="chip match">&#10003; ${escapeHtml(k)}</span>`).join('')
    : `<p class="card-hint">${a.hasJd ? 'No exact keyword matches found yet.' : 'Add a job description above to see matched terms.'}</p>`;

  $('missingChips').innerHTML = a.missingKeywords.length
    ? a.missingKeywords.map((k) => `<span class="chip miss">+ ${escapeHtml(k)}</span>`).join('')
    : `<p class="card-hint">${a.hasJd ? 'Awesome — no major keyword gaps detected!' : 'Add a job description above to detect missing skills.'}</p>`;

  $('detectedChips').innerHTML = a.detectedSkills.length
    ? a.detectedSkills.map((k) => `<span class="chip detected">${escapeHtml(k)}</span>`).join('')
    : `<p class="card-hint">No standard skills detected yet. Try adding a dedicated Skills section.</p>`;

  $('contactList').innerHTML = a.contacts.map((c) => `
    <li class="check-item">
      <span class="check-left"><span class="check-mark ${c.ok ? 'pass' : 'fail'}">${c.ok ? '✓' : '!'}</span>${escapeHtml(c.label)}</span>
      <span class="check-val">${c.ok ? 'Found' : c.note}</span>
    </li>`).join('');

  $('sectionList').innerHTML = a.sectionResults.map((s) => `
    <li class="check-item">
      <span class="check-left"><span class="check-mark ${s.ok ? 'pass' : 'fail'}">${s.ok ? '✓' : '×'}</span>${escapeHtml(s.label)}</span>
      <span class="check-val">${s.ok ? 'Detected' : 'Missing'}</span>
    </li>`).join('');

  $('verbAudit').innerHTML = `
    <p class="card-hint">Strong verbs detected (${a.foundStrong.length}):</p>
    <div class="chip-grid">${a.foundStrong.length ? a.foundStrong.map((v) => `<span class="chip match">${escapeHtml(v)}</span>`).join('') : '<span class="card-hint">None found — try starting bullets with Built, Led, Reduced, or Automated.</span>'}</div>
    <p class="card-hint mt-16">Weak phrases to replace (${a.foundWeak.length}):</p>
    <div class="chip-grid">${a.foundWeak.length ? a.foundWeak.map((v) => `<span class="chip weak">${escapeHtml(v)}</span>`).join('') : '<span class="chip match">No passive clichés found!</span>'}</div>
  `;

  $('impactList').innerHTML = `
    <li class="check-item">
      <span class="check-left"><span class="check-mark ${a.metricCount >= 3 ? 'pass' : 'info'}">${a.metricCount >= 3 ? '✓' : '!'}</span>Measurable results (%, $, counts)</span>
      <span class="check-val">${a.metricCount} found</span>
    </li>
    <li class="check-item">
      <span class="check-left"><span class="check-mark ${a.bulletCount >= 4 ? 'pass' : 'info'}">${a.bulletCount >= 4 ? '✓' : '!'}</span>Scannable bullet points</span>
      <span class="check-val">${a.bulletCount} bullets</span>
    </li>
    <li class="check-item">
      <span class="check-left"><span class="check-mark ${a.wordCount >= 220 && a.wordCount <= 950 ? 'pass' : 'info'}">${a.wordCount >= 220 && a.wordCount <= 950 ? '✓' : '!'}</span>Ideal length (220–950 words)</span>
      <span class="check-val">${a.wordCount} words</span>
    </li>
  `;

  $('recommendationsList').innerHTML = a.recs.map((r) => `
    <div class="rec-item">
      <div class="rec-top">
        <span class="prio ${r.priority}">${r.priority === 'high' ? 'High Impact' : r.priority === 'med' ? 'Medium' : 'Polish'}</span>
        <strong>${escapeHtml(r.title)}</strong>
      </div>
      <p>${escapeHtml(r.detail)}</p>
    </div>`).join('');
}

function animateNumber(el, target) {
  let current = 0;
  const step = Math.max(1, Math.ceil(target / 26));
  const timer = setInterval(() => {
    current = Math.min(target, current + step);
    el.textContent = current;
    if (current >= target) clearInterval(timer);
  }, 18);
}

function switchTab(tabId) {
  document.querySelectorAll('.tab').forEach((t) => {
    const active = t.dataset.tab === tabId;
    t.classList.toggle('active', active);
    t.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('.tab-panel').forEach((p) => {
    p.classList.toggle('active', p.id === `tab-${tabId}`);
  });
}

function getSavedApiKey() {
  return (localStorage.getItem(STORAGE_KEY_API) || '').trim();
}

function getSavedModel() {
  return localStorage.getItem(STORAGE_KEY_MODEL) || 'gemini-2.5-flash';
}

function updateAiStatusUI() {
  const key = getSavedApiKey();
  $('aiStatusDot').classList.toggle('online', Boolean(key));
  $('aiStatusLabel').textContent = key ? 'Gemini Ready' : 'Gemini AI';
}

function openAiModal() {
  $('geminiKeyInput').value = getSavedApiKey();
  $('geminiModelSelect').value = getSavedModel();
  $('aiModal').classList.remove('hidden');
}

function saveAiKey() {
  const key = $('geminiKeyInput').value.trim();
  const model = $('geminiModelSelect').value;
  if (!key) {
    showToast('Enter a valid Gemini API key first.', 'error');
    return;
  }
  localStorage.setItem(STORAGE_KEY_API, key);
  localStorage.setItem(STORAGE_KEY_MODEL, model);
  updateAiStatusUI();
  $('aiModal').classList.add('hidden');
  showToast('Gemini API key saved locally in your browser!', 'success');
}

function removeAiKey() {
  localStorage.removeItem(STORAGE_KEY_API);
  updateAiStatusUI();
  $('aiModal').classList.add('hidden');
  showToast('Gemini API key removed.', 'success');
}

async function triggerAiReview() {
  const resumeRaw = $('resumeText').value.trim();
  const jdRaw = $('jdText').value.trim();
  if (countWords(resumeRaw) < 20) {
    showToast('Upload or paste your resume first!', 'error');
    return;
  }

  runAnalysis();
  switchTab('ai');

  const key = getSavedApiKey();
  if (!key) {
    $('aiPlaceholder').classList.remove('hidden');
    $('aiLoading').classList.add('hidden');
    $('aiOutput').classList.add('hidden');
    openAiModal();
    showToast('Add your free Gemini API key to unlock AI Deep Review.');
    return;
  }

  $('aiPlaceholder').classList.add('hidden');
  $('aiOutput').classList.add('hidden');
  $('aiLoading').classList.remove('hidden');

  const model = getSavedModel();
  const prompt = `You are a sharp, practical senior recruiter and ATS optimization expert.
Analyze this resume${jdRaw ? ' against the target job description' : ''} and give concise, honest, actionable feedback in Markdown with these exact sections:
### 1. Recruiter First Impression (2-3 sentences)
### 2. Top 3 Strengths
### 3. Top 3 Gaps / Red Flags
### 4. Upgraded Bullet Point Rewrites (show Before -> After for 3 bullets, keeping all facts truthful)
### 5. Tailored Summary Draft (2-3 punchy lines ready to paste)
### 6. 5 Likely Interview Questions

RESUME:
${resumeRaw.slice(0, 9000)}

${jdRaw ? `TARGET JOB DESCRIPTION:\n${jdRaw.slice(0, 5000)}` : 'TARGET JOB DESCRIPTION: Not provided (general critique).'}`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.5 }
        })
      }
    );

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || `Gemini API error (${res.status})`);
    }

    const md = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No response returned.';
    $('aiOutput').innerHTML = renderSimpleMarkdown(md);
    $('aiLoading').classList.add('hidden');
    $('aiOutput').classList.remove('hidden');
    showToast('Gemini AI review complete!', 'success');
  } catch (err) {
    $('aiLoading').classList.add('hidden');
    $('aiPlaceholder').classList.remove('hidden');
    showToast(err.message || 'AI review failed. Check your API key & model.', 'error');
  }
}

function renderSimpleMarkdown(md) {
  const safe = escapeHtml(md);
  const lines = safe.split('\n');
  let html = '';
  let inList = false;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      if (inList) { html += '</ul>'; inList = false; }
      continue;
    }
    if (line.startsWith('### ')) {
      if (inList) { html += '</ul>'; inList = false; }
      html += `<h3>${formatInline(line.slice(4))}</h3>`;
    } else if (line.startsWith('## ')) {
      if (inList) { html += '</ul>'; inList = false; }
      html += `<h3>${formatInline(line.slice(3))}</h3>`;
    } else if (line.startsWith('# ')) {
      if (inList) { html += '</ul>'; inList = false; }
      html += `<h3>${formatInline(line.slice(2))}</h3>`;
    } else if (/^[-*•]\s+/.test(line) || /^\d+\.\s+/.test(line)) {
      if (!inList) { html += '<ul>'; inList = true; }
      html += `<li>${formatInline(line.replace(/^([-*•]|\d+\.)\s+/, ''))}</li>`;
    } else {
      if (inList) { html += '</ul>'; inList = false; }
      html += `<p>${formatInline(line)}</p>`;
    }
  }
  if (inList) html += '</ul>';
  return html;
}

function formatInline(s) {
  return s
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY_HISTORY) || '[]');
  } catch {
    return [];
  }
}

function saveHistory(a) {
  const list = loadHistory();
  list.unshift({
    id: Date.now(),
    roleTitle: a.roleTitle,
    totalScore: a.totalScore,
    matchRate: a.matchRate,
    timestamp: a.timestamp,
    snapshot: a
  });
  localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(list.slice(0, 10)));
  updateHistoryBadge();
}

function updateHistoryBadge() {
  const len = loadHistory().length;
  const badge = $('historyCount');
  badge.textContent = len;
  badge.classList.toggle('hidden', len === 0);
}

function openHistoryModal() {
  renderHistory();
  $('historyModal').classList.remove('hidden');
}

function renderHistory() {
  const list = loadHistory();
  if (!list.length) {
    $('historyList').innerHTML = '<p class="card-hint">No scans saved yet. Run an analysis to track versions here.</p>';
    return;
  }
  $('historyList').innerHTML = list.map((item) => `
    <div class="history-item" data-history-id="${item.id}">
      <div>
        <strong>${escapeHtml(item.roleTitle)}</strong>
        <div class="card-hint">${new Date(item.timestamp).toLocaleString()}</div>
      </div>
      <span class="history-score">${item.totalScore}</span>
    </div>`).join('');

  $('historyList').querySelectorAll('.history-item').forEach((el) => {
    el.addEventListener('click', () => {
      const id = Number(el.dataset.historyId);
      const found = loadHistory().find((i) => i.id === id);
      if (found?.snapshot) {
        lastAnalysis = found.snapshot;
        renderAnalysis(found.snapshot);
        $('resultsSection').classList.remove('hidden');
        $('historyModal').classList.add('hidden');
        $('resultsSection').scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

function exportMarkdown() {
  if (!lastAnalysis) return;
  const a = lastAnalysis;
  const md = [
    `# ResumePulse AI Audit — ${a.roleTitle}`,
    `- **Date:** ${new Date(a.timestamp).toLocaleString()}`,
    `- **Overall ATS Score:** ${a.totalScore} / 100`,
    a.matchRate !== null ? `- **JD Keyword Match:** ${a.matchRate}%` : '',
    '',
    '## Score Breakdown',
    ...a.breakdown.map((b) => `- ${b.label}: **${b.score} / ${b.max}**`),
    '',
    `## Matched Keywords (${a.matchedKeywords.length})`,
    a.matchedKeywords.length ? a.matchedKeywords.join(', ') : '_None_',
    '',
    `## Missing Keywords (${a.missingKeywords.length})`,
    a.missingKeywords.length ? a.missingKeywords.join(', ') : '_None_',
    '',
    '## Action Plan',
    ...a.recs.map((r) => `- **[${r.priority.toUpperCase()}] ${r.title}:** ${r.detail}`),
    ''
  ].filter((l) => l !== null).join('\n');

  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `resume-audit-${a.totalScore}.md`;
  link.click();
  URL.revokeObjectURL(url);
  showToast('Report exported as Markdown!', 'success');
}

document.addEventListener('DOMContentLoaded', init);

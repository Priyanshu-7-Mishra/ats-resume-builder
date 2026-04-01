import React, { useState, useRef, useCallback } from 'react';

// ── Job Role Templates ─────────────────────────────────────────────────────────
const JOB_TEMPLATES = {
  software_engineer: {
    label: 'Software Engineer',
    icon: '💻',
    keywords: ['Python', 'JavaScript', 'React', 'Node.js', 'AWS', 'Docker', 'Kubernetes', 'CI/CD', 'REST API', 'Git', 'Agile', 'Microservices', 'PostgreSQL', 'MongoDB'],
    summaryHint: 'Results-driven Software Engineer with X years of experience building scalable web applications...',
    skillSections: ['Languages', 'Frameworks', 'Cloud & DevOps', 'Databases', 'Tools'],
  },
  data_scientist: {
    label: 'Data Scientist',
    icon: '📊',
    keywords: ['Python', 'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'pandas', 'NumPy', 'SQL', 'Data Visualization', 'Statistics', 'NLP', 'scikit-learn', 'Jupyter', 'A/B Testing'],
    summaryHint: 'Data Scientist with expertise in machine learning and statistical analysis...',
    skillSections: ['Languages', 'ML/AI Frameworks', 'Data Tools', 'Visualization', 'Databases'],
  },
  product_manager: {
    label: 'Product Manager',
    icon: '🎯',
    keywords: ['Product Strategy', 'Roadmap', 'Agile', 'Scrum', 'Stakeholder Management', 'A/B Testing', 'User Research', 'KPIs', 'JIRA', 'Data Analysis', 'Go-to-Market', 'OKRs', 'Figma'],
    summaryHint: 'Strategic Product Manager with a track record of launching successful products...',
    skillSections: ['Product Skills', 'Methodologies', 'Analytics', 'Tools'],
  },
  ux_designer: {
    label: 'UX Designer',
    icon: '🎨',
    keywords: ['Figma', 'User Research', 'Wireframing', 'Prototyping', 'Usability Testing', 'Design Systems', 'Adobe XD', 'Sketch', 'Information Architecture', 'Accessibility', 'CSS', 'HTML'],
    summaryHint: 'Creative UX Designer passionate about crafting intuitive user experiences...',
    skillSections: ['Design Tools', 'Research Methods', 'Technical Skills'],
  },
  devops_engineer: {
    label: 'DevOps Engineer',
    icon: '⚙️',
    keywords: ['Docker', 'Kubernetes', 'AWS', 'Terraform', 'Jenkins', 'GitHub Actions', 'Linux', 'Python', 'Bash', 'CI/CD', 'Monitoring', 'Ansible', 'Helm', 'Prometheus', 'Grafana'],
    summaryHint: 'DevOps Engineer specializing in cloud infrastructure and automation...',
    skillSections: ['Cloud Platforms', 'Container & Orchestration', 'CI/CD', 'Monitoring', 'Scripting'],
  },
  marketing_manager: {
    label: 'Marketing Manager',
    icon: '📣',
    keywords: ['SEO', 'SEM', 'Google Analytics', 'Content Marketing', 'Social Media', 'Email Marketing', 'CRM', 'HubSpot', 'Brand Strategy', 'Campaign Management', 'Copywriting', 'Lead Generation'],
    summaryHint: 'Results-oriented Marketing Manager with expertise in digital campaigns...',
    skillSections: ['Digital Marketing', 'Analytics & Tools', 'Content', 'Platforms'],
  },
  finance_analyst: {
    label: 'Finance Analyst',
    icon: '💹',
    keywords: ['Financial Modeling', 'Excel', 'SQL', 'Python', 'Tableau', 'Power BI', 'Bloomberg', 'Valuation', 'DCF', 'Forecasting', 'Risk Analysis', 'Financial Reporting', 'SAP'],
    summaryHint: 'Detail-oriented Financial Analyst with strong modeling and analytical skills...',
    skillSections: ['Financial Skills', 'Technical Tools', 'Software', 'Certifications'],
  },
  custom: {
    label: 'Custom Role',
    icon: '✨',
    keywords: [],
    summaryHint: 'Experienced professional with a proven track record of delivering results...',
    skillSections: ['Technical Skills', 'Soft Skills', 'Tools', 'Certifications'],
  },
};

// ── ATS Score Calculator ───────────────────────────────────────────────────────
function calcATSScore(data, template) {
  let score = 0;
  const issues = [];
  const tips = [];

  const fullText = [
    data.summary,
    ...data.experience.map(e => `${e.title} ${e.company} ${e.bullets.join(' ')}`),
    ...data.skills.map(s => s.items),
    ...data.education.map(e => `${e.degree} ${e.school}`),
  ].join(' ').toLowerCase();

  // Contact info (10pts)
  if (data.contact.email) score += 3;
  if (data.contact.phone) score += 2;
  if (data.contact.linkedin) score += 3;
  if (data.contact.location) score += 2;
  else issues.push({ p: 'medium', msg: 'Add your city/location — many ATS filters by location.' });

  // Summary (15pts)
  if (data.summary.length > 100) { score += 10; }
  else if (data.summary.length > 30) { score += 5; issues.push({ p: 'high', msg: 'Expand your summary to 2–3 sentences (100+ words) with role-specific keywords.' }); }
  else { issues.push({ p: 'high', msg: 'Add a professional summary — it is the first thing ATS systems parse.' }); }
  if (data.summary.length > 200) score += 5;

  // Keyword coverage (25pts)
  const kws = template.keywords;
  if (kws.length > 0) {
    const matched = kws.filter(k => fullText.includes(k.toLowerCase()));
    const pct = matched.length / kws.length;
    score += Math.round(pct * 25);
    if (pct < 0.4) issues.push({ p: 'high', msg: `Only ${matched.length}/${kws.length} role keywords found. Add: ${kws.filter(k => !fullText.includes(k.toLowerCase())).slice(0,4).join(', ')}.` });
    else if (pct < 0.7) tips.push({ p: 'medium', msg: `Add more keywords: ${kws.filter(k => !fullText.includes(k.toLowerCase())).slice(0,3).join(', ')}.` });
  } else { score += 12; }

  // Experience (25pts)
  if (data.experience.length === 0) {
    issues.push({ p: 'high', msg: 'Add at least one work experience entry.' });
  } else {
    score += Math.min(data.experience.length * 5, 15);
    const hasBullets = data.experience.every(e => e.bullets.filter(b => b.trim()).length >= 2);
    if (hasBullets) score += 5; else issues.push({ p: 'high', msg: 'Add at least 2 bullet points per role with action verbs and metrics.' });
    const hasMetrics = data.experience.some(e => e.bullets.some(b => /\d+%|\$[\d,]+|\d+x|\d+ (users|clients|team|engineers|projects)/i.test(b)));
    if (hasMetrics) score += 5; else issues.push({ p: 'high', msg: 'Add quantified achievements (e.g., "Reduced load time by 40%", "Led team of 8").' });
  }

  // Skills (15pts)
  const totalSkills = data.skills.reduce((a, s) => a + s.items.split(',').filter(i => i.trim()).length, 0);
  if (totalSkills >= 10) score += 15;
  else if (totalSkills >= 5) { score += 8; tips.push({ p: 'medium', msg: `You have ${totalSkills} skills listed. Aim for 10+ for better ATS matching.` }); }
  else issues.push({ p: 'high', msg: 'Add more skills — ATS systems heavily weight the Skills section.' });

  // Education (10pts)
  if (data.education.length > 0) {
    score += 7;
    if (data.education[0].gpa) score += 3;
  } else { tips.push({ p: 'low', msg: 'Add your education even if it\'s older — ATS systems require it.' }); }

  score = Math.min(100, Math.max(0, score));
  return { score, issues: [...issues, ...tips] };
}

// ── Strong action verbs ────────────────────────────────────────────────────────
const ACTION_VERBS = ['Achieved','Architected','Automated','Built','Collaborated','Created','Delivered','Deployed','Designed','Developed','Drove','Engineered','Executed','Grew','Implemented','Improved','Launched','Led','Managed','Migrated','Optimized','Orchestrated','Reduced','Refactored','Scaled','Shipped','Spearheaded','Streamlined','Transformed'];

// ── Reusable UI ────────────────────────────────────────────────────────────────
const inp = {
  width: '100%', padding: '8px 10px', border: '1px solid #e2e8f0',
  borderRadius: 7, fontFamily: 'inherit', fontSize: 13,
  color: '#1e293b', background: '#fff', outline: 'none',
  transition: 'border-color .15s',
};
const btn = (variant = 'primary') => ({
  padding: '8px 18px', border: 'none', borderRadius: 8, cursor: 'pointer',
  fontFamily: 'inherit', fontSize: 13, fontWeight: 600, transition: 'all .15s',
  ...(variant === 'primary' ? { background: '#0f172a', color: '#fff' } :
      variant === 'ghost'   ? { background: 'transparent', color: '#64748b', border: '1px solid #e2e8f0' } :
      variant === 'danger'  ? { background: '#fee2e2', color: '#991b1b', border: '1px solid #fecaca' } :
                              { background: '#f1f5f9', color: '#475569' }),
});

function Label({ children }) {
  return <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 5 }}>{children}</div>;
}

function Field({ label, value, onChange, placeholder, multiline, rows = 3 }) {
  const style = { ...inp };
  return (
    <div style={{ marginBottom: 12 }}>
      {label && <Label>{label}</Label>}
      {multiline
        ? <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
            rows={rows} style={{ ...style, resize: 'vertical', lineHeight: 1.6 }}
            onFocus={e => e.target.style.borderColor = '#6366f1'}
            onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
        : <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
            style={style}
            onFocus={e => e.target.style.borderColor = '#6366f1'}
            onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
      }
    </div>
  );
}

// ── Score Ring ─────────────────────────────────────────────────────────────────
function ScoreRing({ score }) {
  const c = score >= 75 ? '#16a34a' : score >= 55 ? '#d97706' : score >= 35 ? '#ea580c' : '#dc2626';
  const label = score >= 75 ? 'Excellent' : score >= 55 ? 'Good' : score >= 35 ? 'Fair' : 'Low';
  const R = 30, circ = 2 * Math.PI * R;
  const dash = (score / 100) * circ;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <svg width="76" height="76" viewBox="0 0 76 76">
        <circle cx="38" cy="38" r={R} fill="none" stroke="#e2e8f0" strokeWidth="7" />
        <circle cx="38" cy="38" r={R} fill="none" stroke={c} strokeWidth="7"
          strokeLinecap="round" strokeDasharray={`${dash} ${circ}`}
          strokeDashoffset={circ * 0.25} style={{ transition: 'stroke-dasharray .8s ease' }} />
        <text x="38" y="43" textAnchor="middle" style={{ fontSize: 16, fontWeight: 700, fill: c, fontFamily: 'inherit' }}>{score}</text>
      </svg>
      <div>
        <div style={{ fontSize: 18, fontWeight: 800, color: c }}>{label}</div>
        <div style={{ fontSize: 11, color: '#94a3b8' }}>ATS Score</div>
      </div>
    </div>
  );
}

// ── Resume Preview (clean ATS-friendly layout) ────────────────────────────────
function ResumePreview({ data }) {
  const { contact, summary, experience, education, skills, certifications, projects } = data;
  const sectionTitle = (title) => (
    <div style={{ borderBottom: '1.5px solid #1e293b', paddingBottom: 3, marginBottom: 8, marginTop: 18 }}>
      <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#1e293b' }}>{title}</span>
    </div>
  );
  const p = { fontSize: 10.5, lineHeight: 1.55, color: '#334155', margin: 0 };

  return (
    <div id="resume-preview" style={{
      width: '100%', background: '#fff', padding: '28px 30px',
      fontFamily: "'Georgia', serif", color: '#1e293b',
      boxSizing: 'border-box', minHeight: 800,
    }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 10 }}>
        <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 4, fontFamily: 'inherit' }}>
          {contact.name || 'Your Name'}
        </div>
        <div style={{ fontSize: 10, color: '#64748b', display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 12px' }}>
          {contact.email && <span>{contact.email}</span>}
          {contact.phone && <span>{contact.phone}</span>}
          {contact.location && <span>{contact.location}</span>}
          {contact.linkedin && <span>{contact.linkedin}</span>}
          {contact.github && <span>{contact.github}</span>}
          {contact.portfolio && <span>{contact.portfolio}</span>}
        </div>
      </div>

      {/* Summary */}
      {summary && (
        <>
          {sectionTitle('Professional Summary')}
          <p style={p}>{summary}</p>
        </>
      )}

      {/* Experience */}
      {experience.filter(e => e.company || e.title).length > 0 && (
        <>
          {sectionTitle('Work Experience')}
          {experience.filter(e => e.company || e.title).map((exp, i) => (
            <div key={i} style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontSize: 11.5, fontWeight: 700, color: '#1e293b' }}>{exp.title || 'Job Title'}</span>
                <span style={{ fontSize: 10, color: '#64748b' }}>{exp.startDate}{exp.endDate ? ` – ${exp.endDate}` : exp.startDate ? ' – Present' : ''}</span>
              </div>
              <div style={{ fontSize: 10.5, color: '#475569', fontStyle: 'italic', marginBottom: 4 }}>
                {exp.company}{exp.location ? `, ${exp.location}` : ''}
              </div>
              {exp.bullets.filter(b => b.trim()).map((b, j) => (
                <div key={j} style={{ display: 'flex', gap: 6, marginBottom: 2 }}>
                  <span style={{ ...p, flexShrink: 0, marginTop: 1 }}>•</span>
                  <p style={p}>{b}</p>
                </div>
              ))}
            </div>
          ))}
        </>
      )}

      {/* Skills */}
      {skills.filter(s => s.items.trim()).length > 0 && (
        <>
          {sectionTitle('Skills')}
          {skills.filter(s => s.items.trim()).map((s, i) => (
            <div key={i} style={{ display: 'flex', gap: 6, marginBottom: 3 }}>
              {s.category && <span style={{ ...p, fontWeight: 700, flexShrink: 0, minWidth: 90 }}>{s.category}:</span>}
              <p style={p}>{s.items}</p>
            </div>
          ))}
        </>
      )}

      {/* Education */}
      {education.filter(e => e.school || e.degree).length > 0 && (
        <>
          {sectionTitle('Education')}
          {education.filter(e => e.school || e.degree).map((edu, i) => (
            <div key={i} style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 11.5, fontWeight: 700 }}>{edu.degree || 'Degree'}</span>
                <span style={{ fontSize: 10, color: '#64748b' }}>{edu.year}</span>
              </div>
              <div style={{ fontSize: 10.5, color: '#475569', fontStyle: 'italic' }}>
                {edu.school}{edu.gpa ? ` · GPA: ${edu.gpa}` : ''}
              </div>
            </div>
          ))}
        </>
      )}

      {/* Projects */}
      {projects.filter(p => p.name).length > 0 && (
        <>
          {sectionTitle('Projects')}
          {projects.filter(p => p.name).map((proj, i) => (
            <div key={i} style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 11.5, fontWeight: 700 }}>{proj.name}</span>
                {proj.link && <span style={{ fontSize: 10, color: '#6366f1' }}>{proj.link}</span>}
              </div>
              {proj.tech && <div style={{ fontSize: 10, color: '#64748b', marginBottom: 2 }}>Tech: {proj.tech}</div>}
              <p style={p}>{proj.description}</p>
            </div>
          ))}
        </>
      )}

      {/* Certifications */}
      {certifications.filter(c => c.name).length > 0 && (
        <>
          {sectionTitle('Certifications')}
          {certifications.filter(c => c.name).map((cert, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
              <span style={{ ...p, fontWeight: 600 }}>{cert.name}</span>
              <span style={{ fontSize: 10, color: '#64748b' }}>{cert.issuer} {cert.year}</span>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

// ── Default Data ───────────────────────────────────────────────────────────────
const defaultData = () => ({
  contact: { name: '', email: '', phone: '', location: '', linkedin: '', github: '', portfolio: '' },
  summary: '',
  experience: [{ title: '', company: '', location: '', startDate: '', endDate: '', bullets: ['', '', ''] }],
  education: [{ degree: '', school: '', year: '', gpa: '' }],
  skills: [{ category: '', items: '' }],
  projects: [{ name: '', tech: '', description: '', link: '' }],
  certifications: [{ name: '', issuer: '', year: '' }],
});

// ── MAIN APP ───────────────────────────────────────────────────────────────────
export default function ResumeBuilder() {
  const [step, setStep] = useState('role');   // role | build | preview
  const [role, setRole] = useState(null);
  const [customRole, setCustomRole] = useState('');
  const [data, setData] = useState(defaultData());
  const [activeSection, setActiveSection] = useState('contact');
  const [verbMenu, setVerbMenu] = useState(null);
  const printRef = useRef();

  const template = role ? JOB_TEMPLATES[role] : JOB_TEMPLATES.custom;
  const { score, issues } = calcATSScore(data, template);

  // Helpers
  const set = (path, val) => {
    setData(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      const keys = path.split('.');
      let obj = next;
      for (let i = 0; i < keys.length - 1; i++) obj = obj[keys[i]];
      obj[keys[keys.length - 1]] = val;
      return next;
    });
  };

  const addItem = (section, template) => setData(prev => ({ ...prev, [section]: [...prev[section], template] }));
  const removeItem = (section, idx) => setData(prev => ({ ...prev, [section]: prev[section].filter((_, i) => i !== idx) }));
  const setArr = (section, idx, field, val) => {
    setData(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      next[section][idx][field] = val;
      return next;
    });
  };
  const setBullet = (expIdx, bIdx, val) => {
    setData(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      next.experience[expIdx].bullets[bIdx] = val;
      return next;
    });
  };

  const handlePrint = () => {
    const content = document.getElementById('resume-preview');
    const win = window.open('', '_blank');
    win.document.write(`<html><head><title>Resume</title><style>
      body { margin: 0; font-family: Georgia, serif; }
      @page { size: A4; margin: 0; }
      @media print { body { -webkit-print-color-adjust: exact; } }
    </style></head><body>${content.outerHTML}</body></html>`);
    win.document.close();
    win.print();
  };

  // ── Step 1: Role Selection ──────────────────────────────────────────────────
  if (step === 'role') {
    return (
      <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '48px 20px', fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
        <div style={{ maxWidth: 680, width: '100%' }}>
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#0f172a', color: '#fff', padding: '6px 16px', borderRadius: 999, fontSize: 12, fontWeight: 600, marginBottom: 20 }}>
              ATS Resume Builder
            </div>
            <h1 style={{ fontSize: 36, fontWeight: 800, color: '#0f172a', lineHeight: 1.15, margin: '0 0 12px' }}>
              Build your ATS-perfect resume
            </h1>
            <p style={{ color: '#64748b', fontSize: 15, maxWidth: 440, margin: '0 auto' }}>
              Choose your target role and we'll pre-load the right keywords, templates, and ATS tips.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12, marginBottom: 24 }}>
            {Object.entries(JOB_TEMPLATES).map(([key, t]) => (
              <button key={key} onClick={() => { setRole(key); if (key !== 'custom') { setData(prev => ({ ...prev, skills: t.skillSections.map(s => ({ category: s, items: '' })) })); } }}
                style={{
                  padding: '18px 16px', border: `2px solid ${role === key ? '#6366f1' : '#e2e8f0'}`,
                  borderRadius: 14, background: role === key ? '#eef2ff' : '#fff',
                  cursor: 'pointer', textAlign: 'center', transition: 'all .15s', fontFamily: 'inherit',
                }}>
                <div style={{ fontSize: 24, marginBottom: 6 }}>{t.icon}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: role === key ? '#4f46e5' : '#1e293b' }}>{t.label}</div>
              </button>
            ))}
          </div>

          {role === 'custom' && (
            <div style={{ marginBottom: 20 }}>
              <Field label="Your target job title" value={customRole} onChange={setCustomRole} placeholder="e.g. Machine Learning Engineer, Sales Manager…" />
            </div>
          )}

          {role && (
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 12, padding: '14px 18px', marginBottom: 24 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#166534', marginBottom: 6 }}>
                ✓ Keywords pre-loaded for {template.label}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {template.keywords.slice(0, 10).map(k => (
                  <span key={k} style={{ padding: '2px 8px', borderRadius: 999, background: '#dcfce7', color: '#166534', fontSize: 11, fontWeight: 500 }}>{k}</span>
                ))}
                {template.keywords.length > 10 && <span style={{ fontSize: 11, color: '#16a34a' }}>+{template.keywords.length - 10} more</span>}
              </div>
            </div>
          )}

          <div style={{ textAlign: 'center' }}>
            <button onClick={() => role && setStep('build')} style={{
              ...btn('primary'), padding: '14px 48px', fontSize: 15, borderRadius: 12,
              opacity: role ? 1 : 0.4, cursor: role ? 'pointer' : 'not-allowed',
              boxShadow: role ? '0 4px 14px rgba(15,23,42,.25)' : 'none',
            }}>
              Start Building →
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Step 3: Preview & Download ──────────────────────────────────────────────
  if (step === 'preview') {
    return (
      <div style={{ minHeight: '100vh', background: '#f1f5f9', fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
        <header style={{ background: '#0f172a', padding: '0 24px', height: 52, display: 'flex', alignItems: 'center', gap: 16 }}>
          <button onClick={() => setStep('build')} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: 13, fontFamily: 'inherit' }}>← Back to Editor</button>
          <div style={{ flex: 1 }} />
          <ScoreRing score={score} />
          <button onClick={handlePrint} style={{ ...btn('primary'), background: '#6366f1', padding: '7px 18px' }}>
            🖨 Print / Save PDF
          </button>
        </header>
        <div style={{ maxWidth: 760, margin: '0 auto', padding: 32 }}>
          <ResumePreview data={data} />
        </div>
      </div>
    );
  }

  // ── Step 2: Builder ─────────────────────────────────────────────────────────
  const sections = [
    { id: 'contact', label: 'Contact', icon: '👤' },
    { id: 'summary', label: 'Summary', icon: '📝' },
    { id: 'experience', label: 'Experience', icon: '💼' },
    { id: 'skills', label: 'Skills', icon: '🛠' },
    { id: 'education', label: 'Education', icon: '🎓' },
    { id: 'projects', label: 'Projects', icon: '🚀' },
    { id: 'certifications', label: 'Certs', icon: '🏆' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', fontFamily: "'Segoe UI', system-ui, sans-serif" }}>

      {/* Top Bar */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: '#0f172a', padding: '0 20px',
        height: 52, display: 'flex', alignItems: 'center', gap: 16,
      }}>
        <button onClick={() => setStep('role')} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: 13, fontFamily: 'inherit' }}>← Change Role</button>
        <div style={{ color: '#fff', fontWeight: 700, fontSize: 15 }}>
          {template.icon} {role === 'custom' && customRole ? customRole : template.label} Resume
        </div>
        <div style={{ flex: 1 }} />
        <ScoreRing score={score} />
        <button onClick={() => setStep('preview')} style={{ ...btn('primary'), background: '#6366f1', padding: '7px 18px' }}>
          Preview & Download →
        </button>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr 1fr', gap: 0, maxWidth: 1400, margin: '0 auto' }}>

        {/* Sidebar nav */}
        <div style={{ padding: '20px 12px', borderRight: '1px solid #e2e8f0', background: '#fff', minHeight: 'calc(100vh - 52px)', position: 'sticky', top: 52 }}>
          {sections.map(s => (
            <button key={s.id} onClick={() => setActiveSection(s.id)} style={{
              width: '100%', padding: '10px 12px', borderRadius: 9,
              border: 'none', textAlign: 'left', cursor: 'pointer',
              background: activeSection === s.id ? '#eef2ff' : 'transparent',
              color: activeSection === s.id ? '#4f46e5' : '#475569',
              fontWeight: activeSection === s.id ? 700 : 400,
              fontSize: 13, marginBottom: 2, fontFamily: 'inherit',
              display: 'flex', alignItems: 'center', gap: 8,
            }}>
              <span style={{ fontSize: 14 }}>{s.icon}</span> {s.label}
            </button>
          ))}

          {/* ATS Issues */}
          <div style={{ marginTop: 24, padding: '0 4px' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>
              ATS Issues
            </div>
            {issues.length === 0 && (
              <div style={{ fontSize: 12, color: '#16a34a', fontWeight: 600 }}>✓ Looking great!</div>
            )}
            {issues.slice(0, 5).map((iss, i) => (
              <div key={i} style={{
                padding: '6px 8px', borderRadius: 6, marginBottom: 5,
                background: iss.p === 'high' ? '#fee2e2' : iss.p === 'medium' ? '#fef3c7' : '#f0fdf4',
                borderLeft: `3px solid ${iss.p === 'high' ? '#dc2626' : iss.p === 'medium' ? '#d97706' : '#16a34a'}`,
                fontSize: 11, color: iss.p === 'high' ? '#991b1b' : iss.p === 'medium' ? '#92400e' : '#166534',
                lineHeight: 1.5,
              }}>
                {iss.msg}
              </div>
            ))}
          </div>

          {/* Keyword checker */}
          {template.keywords.length > 0 && (
            <div style={{ marginTop: 16, padding: '0 4px' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>
                Keywords
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                {template.keywords.map(k => {
                  const fullText = [data.summary, ...data.experience.map(e => e.bullets.join(' ')), ...data.skills.map(s => s.items)].join(' ').toLowerCase();
                  const found = fullText.includes(k.toLowerCase());
                  return (
                    <span key={k} style={{
                      padding: '1px 6px', borderRadius: 999, fontSize: 10, fontWeight: 500,
                      background: found ? '#dcfce7' : '#fee2e2',
                      color: found ? '#166534' : '#991b1b',
                    }}>{k}</span>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Editor */}
        <div style={{ padding: 24, background: '#f8fafc', overflowY: 'auto', maxHeight: 'calc(100vh - 52px)' }}>

          {/* Contact */}
          {activeSection === 'contact' && (
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 20 }}>Contact Information</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <Field label="Full name" value={data.contact.name} onChange={v => set('contact.name', v)} placeholder="Jane Smith" />
                <Field label="Email" value={data.contact.email} onChange={v => set('contact.email', v)} placeholder="jane@email.com" />
                <Field label="Phone" value={data.contact.phone} onChange={v => set('contact.phone', v)} placeholder="+1 (555) 123-4567" />
                <Field label="Location" value={data.contact.location} onChange={v => set('contact.location', v)} placeholder="New York, NY" />
                <Field label="LinkedIn" value={data.contact.linkedin} onChange={v => set('contact.linkedin', v)} placeholder="linkedin.com/in/janesmith" />
                <Field label="GitHub / Portfolio" value={data.contact.github} onChange={v => set('contact.github', v)} placeholder="github.com/janesmith" />
              </div>
            </div>
          )}

          {/* Summary */}
          {activeSection === 'summary' && (
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 6 }}>Professional Summary</h2>
              <p style={{ fontSize: 12, color: '#64748b', marginBottom: 16 }}>2–4 sentences packed with role-specific keywords. ATS systems weight this section heavily.</p>
              <Field multiline rows={5} value={data.summary} onChange={v => set('summary', v)} placeholder={template.summaryHint} />
              <div style={{ fontSize: 12, color: '#94a3b8', textAlign: 'right' }}>{data.summary.split(/\s+/).filter(Boolean).length} words</div>

              {/* keyword suggestions */}
              <div style={{ marginTop: 16, padding: 14, background: '#eef2ff', borderRadius: 10 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#4f46e5', marginBottom: 8 }}>
                  💡 Suggested keywords to include in summary
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {template.keywords.slice(0, 8).map(k => (
                    <button key={k} onClick={() => set('summary', data.summary + (data.summary ? ', ' : '') + k)}
                      style={{ padding: '3px 10px', borderRadius: 999, background: '#c7d2fe', color: '#3730a3', border: 'none', cursor: 'pointer', fontSize: 11, fontWeight: 600, fontFamily: 'inherit' }}>
                      + {k}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Experience */}
          {activeSection === 'experience' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h2 style={{ fontSize: 18, fontWeight: 800, margin: 0 }}>Work Experience</h2>
                <button onClick={() => addItem('experience', { title: '', company: '', location: '', startDate: '', endDate: '', bullets: ['', '', ''] })}
                  style={btn()}>+ Add Role</button>
              </div>

              {data.experience.map((exp, i) => (
                <div key={i} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 18, marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>Role {i + 1}</div>
                    {data.experience.length > 1 && (
                      <button onClick={() => removeItem('experience', i)} style={btn('danger')}>Remove</button>
                    )}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
                    <Field label="Job title" value={exp.title} onChange={v => setArr('experience', i, 'title', v)} placeholder="Senior Software Engineer" />
                    <Field label="Company" value={exp.company} onChange={v => setArr('experience', i, 'company', v)} placeholder="Google LLC" />
                    <Field label="Location" value={exp.location} onChange={v => setArr('experience', i, 'location', v)} placeholder="New York, NY" />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <Field label="Start" value={exp.startDate} onChange={v => setArr('experience', i, 'startDate', v)} placeholder="Jan 2022" />
                      <Field label="End" value={exp.endDate} onChange={v => setArr('experience', i, 'endDate', v)} placeholder="Present" />
                    </div>
                  </div>

                  <Label>Bullet Points (use action verbs + metrics)</Label>
                  {exp.bullets.map((b, j) => (
                    <div key={j} style={{ display: 'flex', gap: 6, marginBottom: 6, alignItems: 'flex-start' }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#6366f1', flexShrink: 0, marginTop: 12 }} />
                      <div style={{ flex: 1, position: 'relative' }}>
                        <input value={b} onChange={e => setBullet(i, j, e.target.value)}
                          placeholder={`Achievement ${j + 1} — start with a verb, include numbers`}
                          style={{ ...inp }}
                          onFocus={e => { e.target.style.borderColor = '#6366f1'; setVerbMenu(`${i}-${j}`); }}
                          onBlur={e => { e.target.style.borderColor = '#e2e8f0'; setTimeout(() => setVerbMenu(null), 200); }}
                        />
                        {verbMenu === `${i}-${j}` && !b && (
                          <div style={{ position: 'absolute', top: '100%', left: 0, zIndex: 50, background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: 8, boxShadow: '0 4px 16px rgba(0,0,0,.1)', display: 'flex', flexWrap: 'wrap', gap: 4, width: 320 }}>
                            <div style={{ width: '100%', fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 4 }}>Action verbs</div>
                            {ACTION_VERBS.map(v => (
                              <button key={v} onMouseDown={() => setBullet(i, j, v + ' ')}
                                style={{ padding: '2px 8px', borderRadius: 999, background: '#eef2ff', color: '#4f46e5', border: 'none', cursor: 'pointer', fontSize: 11, fontWeight: 500, fontFamily: 'inherit' }}>
                                {v}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      {exp.bullets.length > 1 && (
                        <button onClick={() => { const next = JSON.parse(JSON.stringify(data)); next.experience[i].bullets.splice(j, 1); setData(next); }}
                          style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: 16, paddingTop: 6 }}>×</button>
                      )}
                    </div>
                  ))}
                  <button onClick={() => { const next = JSON.parse(JSON.stringify(data)); next.experience[i].bullets.push(''); setData(next); }}
                    style={{ ...btn('ghost'), fontSize: 12, marginTop: 4 }}>+ Add bullet</button>
                </div>
              ))}
            </div>
          )}

          {/* Skills */}
          {activeSection === 'skills' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h2 style={{ fontSize: 18, fontWeight: 800, margin: 0 }}>Skills</h2>
                <button onClick={() => addItem('skills', { category: '', items: '' })} style={btn()}>+ Add Category</button>
              </div>
              <p style={{ fontSize: 12, color: '#64748b', marginBottom: 16 }}>Separate skills with commas. Group by category for better ATS parsing.</p>

              {data.skills.map((s, i) => (
                <div key={i} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, padding: 14, marginBottom: 10 }}>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
                    <div style={{ flex: '0 0 140px' }}>
                      <Field label="Category" value={s.category} onChange={v => setArr('skills', i, 'category', v)} placeholder="Languages" />
                    </div>
                    <div style={{ flex: 1 }}>
                      <Field label="Skills (comma-separated)" value={s.items} onChange={v => setArr('skills', i, 'items', v)} placeholder="Python, JavaScript, TypeScript" />
                    </div>
                    {data.skills.length > 1 && (
                      <button onClick={() => removeItem('skills', i)} style={{ ...btn('danger'), marginBottom: 12 }}>×</button>
                    )}
                  </div>
                  {/* Quick-add keywords */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {template.keywords.slice(0, 12).map(k => {
                      const already = s.items.toLowerCase().includes(k.toLowerCase());
                      return !already ? (
                        <button key={k} onClick={() => setArr('skills', i, 'items', s.items + (s.items ? ', ' : '') + k)}
                          style={{ padding: '2px 7px', borderRadius: 999, background: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0', cursor: 'pointer', fontSize: 10, fontFamily: 'inherit' }}>
                          + {k}
                        </button>
                      ) : null;
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Education */}
          {activeSection === 'education' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h2 style={{ fontSize: 18, fontWeight: 800, margin: 0 }}>Education</h2>
                <button onClick={() => addItem('education', { degree: '', school: '', year: '', gpa: '' })} style={btn()}>+ Add</button>
              </div>
              {data.education.map((edu, i) => (
                <div key={i} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, padding: 14, marginBottom: 10 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <Field label="Degree / Qualification" value={edu.degree} onChange={v => setArr('education', i, 'degree', v)} placeholder="B.S. Computer Science" />
                    <Field label="School / University" value={edu.school} onChange={v => setArr('education', i, 'school', v)} placeholder="MIT" />
                    <Field label="Year" value={edu.year} onChange={v => setArr('education', i, 'year', v)} placeholder="2020" />
                    <Field label="GPA (optional)" value={edu.gpa} onChange={v => setArr('education', i, 'gpa', v)} placeholder="3.8 / 4.0" />
                  </div>
                  {data.education.length > 1 && (
                    <button onClick={() => removeItem('education', i)} style={{ ...btn('danger'), marginTop: 8 }}>Remove</button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Projects */}
          {activeSection === 'projects' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h2 style={{ fontSize: 18, fontWeight: 800, margin: 0 }}>Projects</h2>
                <button onClick={() => addItem('projects', { name: '', tech: '', description: '', link: '' })} style={btn()}>+ Add Project</button>
              </div>
              {data.projects.map((proj, i) => (
                <div key={i} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, padding: 14, marginBottom: 10 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <Field label="Project name" value={proj.name} onChange={v => setArr('projects', i, 'name', v)} placeholder="ATS Resume Analyzer" />
                    <Field label="Tech stack" value={proj.tech} onChange={v => setArr('projects', i, 'tech', v)} placeholder="Python, React, FastAPI" />
                    <Field label="Link (optional)" value={proj.link} onChange={v => setArr('projects', i, 'link', v)} placeholder="github.com/you/project" />
                  </div>
                  <Field label="Description" multiline rows={2} value={proj.description} onChange={v => setArr('projects', i, 'description', v)} placeholder="Built a tool that... resulting in..." />
                  {data.projects.length > 1 && (
                    <button onClick={() => removeItem('projects', i)} style={btn('danger')}>Remove</button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Certifications */}
          {activeSection === 'certifications' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h2 style={{ fontSize: 18, fontWeight: 800, margin: 0 }}>Certifications</h2>
                <button onClick={() => addItem('certifications', { name: '', issuer: '', year: '' })} style={btn()}>+ Add</button>
              </div>
              {data.certifications.map((cert, i) => (
                <div key={i} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, padding: 14, marginBottom: 10 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 80px', gap: 10 }}>
                    <Field label="Certification" value={cert.name} onChange={v => setArr('certifications', i, 'name', v)} placeholder="AWS Solutions Architect" />
                    <Field label="Issuing org" value={cert.issuer} onChange={v => setArr('certifications', i, 'issuer', v)} placeholder="Amazon" />
                    <Field label="Year" value={cert.year} onChange={v => setArr('certifications', i, 'year', v)} placeholder="2024" />
                  </div>
                  {data.certifications.length > 1 && (
                    <button onClick={() => removeItem('certifications', i)} style={btn('danger')}>Remove</button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Live Preview */}
        <div style={{ padding: 20, background: '#e2e8f0', overflowY: 'auto', maxHeight: 'calc(100vh - 52px)' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10, textAlign: 'center' }}>
            Live Preview
          </div>
          <div style={{ background: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,.12)', borderRadius: 4, transform: 'scale(0.85)', transformOrigin: 'top center', marginBottom: -120 }}>
            <ResumePreview data={data} />
          </div>
        </div>
      </div>
    </div>
  );

}

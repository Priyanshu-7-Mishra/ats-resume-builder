import React, { useState, useEffect, useCallback } from 'react';

const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&family=Playfair+Display:ital,wght@0,700;1,500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #08080f; --bg2: #0f0f1a; --bg3: #16162a;
    --surface: #1c1c30; --surface2: #222238;
    --border: rgba(255,255,255,0.07); --border2: rgba(255,255,255,0.13);
    --accent: #7c6aff; --accent2: #a594ff; --accent3: #c4b5fd;
    --green: #4ade80; --red: #f87171; --amber: #fbbf24; --blue: #60a5fa;
    --text: #eeecff; --text2: #9d9bbf; --text3: #5f5d7a;
    --font: 'Sora', system-ui, sans-serif;
  }
  html, body { background: var(--bg); color: var(--text); font-family: var(--font); -webkit-font-smoothing: antialiased; }
  input, textarea, button, select { font-family: var(--font); }
  input, textarea {
    width: 100%; background: var(--bg3); border: 1px solid var(--border);
    border-radius: 12px; padding: 11px 13px; color: var(--text);
    font-size: 14px; outline: none; transition: border-color .2s, box-shadow .2s; resize: vertical;
  }
  input:focus, textarea:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(124,106,255,0.14); }
  input::placeholder, textarea::placeholder { color: var(--text3); }
  ::-webkit-scrollbar { width: 3px; } ::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 3px; }
  @keyframes slideUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:none; } }
  @keyframes fadeIn  { from { opacity:0; } to { opacity:1; } }
  @keyframes scaleIn { from { opacity:0; transform:scale(0.94); } to { opacity:1; transform:scale(1); } }
  @keyframes spin    { to { transform: rotate(360deg); } }
  .su  { animation: slideUp 0.38s cubic-bezier(0.16,1,0.3,1) both; }
  .fi  { animation: fadeIn  0.3s ease both; }
  .si  { animation: scaleIn 0.3s cubic-bezier(0.16,1,0.3,1) both; }
  .s1  { animation-delay:.04s; } .s2 { animation-delay:.08s; } .s3 { animation-delay:.12s; }
  .s4  { animation-delay:.16s; } .s5 { animation-delay:.20s; } .s6 { animation-delay:.24s; }
  .tap { transition: transform .13s, opacity .13s; }
  .tap:active { transform: scale(0.95); opacity: 0.8; }
  @media print {
    body { background:#fff !important; }
    #resume-doc { color:#000 !important; }
  }
`;

function InjectCSS() {
  useEffect(() => {
    const el = document.createElement('style');
    el.textContent = GLOBAL_CSS;
    document.head.appendChild(el);
    return () => document.head.removeChild(el);
  }, []);
  return null;
}

/* ── Templates ───────────────────────────────────────────────────── */
const TEMPLATES = {
  software:  { label:'Software Engineer', emoji:'💻', color:'#7c6aff', kw:['Python','JavaScript','React','Node.js','AWS','Docker','Kubernetes','CI/CD','REST API','Git','TypeScript','PostgreSQL','MongoDB','Agile'], skills:['Languages','Frameworks','Cloud & DevOps','Databases','Tools'] },
  data:      { label:'Data Scientist',    emoji:'📊', color:'#4ade80', kw:['Python','Machine Learning','Deep Learning','TensorFlow','PyTorch','pandas','NumPy','SQL','scikit-learn','NLP','Jupyter','A/B Testing','Statistics'], skills:['Languages','ML Frameworks','Data Tools','Visualization','Databases'] },
  product:   { label:'Product Manager',   emoji:'🎯', color:'#fbbf24', kw:['Product Strategy','Roadmap','Agile','Scrum','A/B Testing','User Research','KPIs','JIRA','OKRs','Go-to-Market','Stakeholder Management','Figma'], skills:['Product Skills','Methodologies','Analytics','Tools'] },
  ux:        { label:'UX Designer',       emoji:'🎨', color:'#f472b6', kw:['Figma','User Research','Wireframing','Prototyping','Usability Testing','Design Systems','Adobe XD','Accessibility','CSS','HTML'], skills:['Design Tools','Research Methods','Technical'] },
  devops:    { label:'DevOps Engineer',   emoji:'⚙️', color:'#38bdf8', kw:['Docker','Kubernetes','AWS','Terraform','Jenkins','GitHub Actions','Linux','Bash','CI/CD','Ansible','Helm','Prometheus','Grafana'], skills:['Cloud','Containers','CI/CD','Monitoring','Scripting'] },
  marketing: { label:'Marketing Manager', emoji:'📣', color:'#fb923c', kw:['SEO','SEM','Google Analytics','Content Marketing','Social Media','Email Marketing','CRM','HubSpot','Brand Strategy','Copywriting','Lead Generation'], skills:['Digital Marketing','Analytics','Content','Platforms'] },
  finance:   { label:'Finance Analyst',   emoji:'💹', color:'#34d399', kw:['Financial Modeling','Excel','SQL','Python','Tableau','Power BI','Valuation','DCF','Forecasting','Risk Analysis','Bloomberg','SAP'], skills:['Financial Skills','Technical Tools','Software'] },
  custom:    { label:'Custom Role',       emoji:'✨', color:'#a78bfa', kw:[], skills:['Technical Skills','Soft Skills','Tools'] },
};

const VERBS = ['Achieved','Architected','Automated','Built','Collaborated','Created','Delivered','Deployed','Designed','Developed','Drove','Engineered','Grew','Implemented','Improved','Launched','Led','Managed','Migrated','Optimized','Reduced','Scaled','Shipped','Spearheaded','Streamlined','Transformed'];

const NAV = [
  {id:'contact',        label:'Info',     icon:'👤'},
  {id:'summary',        label:'Summary',  icon:'📝'},
  {id:'experience',     label:'Work',     icon:'💼'},
  {id:'skills',         label:'Skills',   icon:'🛠'},
  {id:'education',      label:'Edu',      icon:'🎓'},
  {id:'projects',       label:'Projects', icon:'🚀'},
  {id:'certifications', label:'Certs',    icon:'🏆'},
];

/* ── ATS Score ───────────────────────────────────────────────────── */
function calcScore(d, tmpl) {
  let s = 0; const issues = [];
  const full = [d.summary, ...d.experience.map(e=>e.bullets.join(' ')), ...d.skills.map(x=>x.items)].join(' ').toLowerCase();
  if(d.contact.email) s+=3; if(d.contact.phone) s+=2;
  if(d.contact.linkedin) s+=3; if(d.contact.location) s+=2;
  else issues.push({p:'med', t:'Add your city/location'});
  const sw = d.summary.split(/\s+/).filter(Boolean).length;
  if(sw>150) s+=15; else if(sw>60){s+=8; issues.push({p:'high',t:'Expand summary to 150+ words'}); }
  else issues.push({p:'high',t:'Add a professional summary'});
  if(tmpl.kw.length>0){
    const m=tmpl.kw.filter(k=>full.includes(k.toLowerCase()));
    s+=Math.round((m.length/tmpl.kw.length)*25);
    const miss=tmpl.kw.filter(k=>!full.includes(k.toLowerCase()));
    if(miss.length>4) issues.push({p:'high',t:`Add keywords: ${miss.slice(0,3).join(', ')}`});
  } else s+=12;
  if(d.experience.length===0) issues.push({p:'high',t:'Add work experience'});
  else {
    s+=Math.min(d.experience.length*5,15);
    const hasM=d.experience.some(e=>e.bullets.some(b=>/\d+%|\$[\d,]+|\d+x|\d+ (users|team|engineers)/i.test(b)));
    if(hasM) s+=10; else issues.push({p:'high',t:'Add metrics: "Reduced X by 40%"'});
  }
  const ts=d.skills.reduce((a,x)=>a+x.items.split(',').filter(i=>i.trim()).length,0);
  if(ts>=12) s+=15; else if(ts>=6){s+=8; issues.push({p:'med',t:`Add more skills (${ts} → aim 12+)`});}
  else issues.push({p:'high',t:'Add 12+ skills'});
  if(d.education.length>0) s+=7; else issues.push({p:'low',t:'Add education'});
  return {score:Math.min(100,Math.max(0,s)), issues};
}

/* ── UI Atoms ────────────────────────────────────────────────────── */
function Lbl({children}) {
  return <div style={{fontSize:11,fontWeight:700,color:'var(--text3)',textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:6}}>{children}</div>;
}
function Fld({label,value,onChange,placeholder,multiline,rows=3,style={},type='text',inputMode,pattern,autoComplete}) {
  return (
    <div style={{marginBottom:13}}>
      {label && <Lbl>{label}</Lbl>}
      {multiline
        ? <textarea value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} rows={rows} style={style}/>
        : <input type={type} inputMode={inputMode} pattern={pattern} autoComplete={autoComplete}
            value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} style={style}/>}
    </div>
  );
}
function Card({children,style={}}) {
  return <div style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:18,padding:18,...style}}>{children}</div>;
}
function Btn({children,onClick,v='primary',style={},disabled=false,cls=''}) {
  const base={border:'none',borderRadius:13,cursor:disabled?'not-allowed':'pointer',fontFamily:'var(--font)',fontWeight:600,fontSize:13,padding:'10px 18px',transition:'all .18s',display:'inline-flex',alignItems:'center',gap:6,opacity:disabled?0.4:1};
  const vs={
    primary:{background:'linear-gradient(135deg,#7c6aff,#9b86ff)',color:'#fff',boxShadow:'0 4px 18px rgba(124,106,255,0.32)'},
    secondary:{background:'var(--surface2)',color:'var(--text)',border:'1px solid var(--border2)'},
    ghost:{background:'transparent',color:'var(--text2)',border:'1px solid var(--border)'},
    danger:{background:'rgba(248,113,113,0.1)',color:'var(--red)',border:'1px solid rgba(248,113,113,0.2)'},
  };
  return <button onClick={disabled?undefined:onClick} className={`tap ${cls}`} style={{...base,...vs[v],...style}}>{children}</button>;
}

/* ── Score Ring ──────────────────────────────────────────────────── */
function Ring({score,size=56}) {
  const c=score>=75?'#4ade80':score>=55?'#fbbf24':score>=35?'#fb923c':'#f87171';
  const lbl=score>=75?'Excellent':score>=55?'Good':score>=35?'Fair':'Low';
  const R=size/2-5, circ=2*Math.PI*R, dash=(score/100)*circ, cx=size/2;
  return (
    <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:3}}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{transform:'rotate(-90deg)'}}>
        <circle cx={cx} cy={cx} r={R} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="5"/>
        <circle cx={cx} cy={cx} r={R} fill="none" stroke={c} strokeWidth="5" strokeLinecap="round"
          strokeDasharray={`${dash} ${circ}`}
          style={{transition:'stroke-dasharray 0.9s cubic-bezier(.4,0,.2,1)',filter:`drop-shadow(0 0 5px ${c}99)`}}/>
        <text x={cx} y={cx} textAnchor="middle" dominantBaseline="central"
          style={{fontSize:size*0.26,fontWeight:800,fill:c,fontFamily:'Sora,sans-serif'}}
          transform={`rotate(90,${cx},${cx})`}>{score}</text>
      </svg>
      <span style={{fontSize:9,fontWeight:700,color:c,textTransform:'uppercase',letterSpacing:'0.08em'}}>{lbl}</span>
    </div>
  );
}

/* ── Resume Document ─────────────────────────────────────────────── */
function ResumeDoc({data:d}) {
  const Sec=({t})=>(
    <div style={{margin:'16px 0 8px',display:'flex',alignItems:'center',gap:8}}>
      <span style={{fontSize:9,fontWeight:900,letterSpacing:'0.15em',textTransform:'uppercase',color:'#1a3a6a'}}>{t}</span>
      <div style={{flex:1,height:1.5,background:'#1a3a6a'}}/>
    </div>
  );
  const link={color:'#1a3a6a',fontWeight:700,fontSize:9.5};
  const meta={fontSize:9.5,color:'#2d4270',fontWeight:700};
  return (
    <div id="resume-doc" style={{width:'100%',maxWidth:794,margin:'0 auto',boxSizing:'border-box',background:'#fff',fontFamily:"'Georgia','Times New Roman',serif",color:'#0f172a',padding:'28px 32px',lineHeight:1.55}}>
      {/* Header */}
      <div style={{textAlign:'center',marginBottom:10}}>
        <div style={{fontSize:24,fontWeight:900,letterSpacing:'-0.03em',color:'#0a0f28',marginBottom:5,fontFamily:"'Playfair Display',Georgia,serif"}}>
          {d.contact.name||'Your Name'}
        </div>
        <div style={{display:'flex',flexWrap:'wrap',justifyContent:'center',gap:'0 14px',marginBottom:3}}>
          {d.contact.email    && <span style={{...link,color:'#1a3a6a'}}>✉ {d.contact.email}</span>}
          {d.contact.phone    && <span style={{...link,color:'#0a0f28',fontWeight:800}}>✆ {d.contact.phone}</span>}
          {d.contact.location && <span style={{...link,color:'#4a5568'}}>⌖ {d.contact.location}</span>}
        </div>
        <div style={{display:'flex',flexWrap:'wrap',justifyContent:'center',gap:'0 12px'}}>
          {d.contact.linkedin  && <span style={link}>⊞ {d.contact.linkedin}</span>}
          {d.contact.github    && <span style={link}>⊙ {d.contact.github}</span>}
          {d.contact.portfolio && <span style={link}>◈ {d.contact.portfolio}</span>}
        </div>
      </div>

      {/* Summary */}
      {d.summary && (<><Sec t="Professional Summary"/><p style={{fontSize:10.5,lineHeight:1.7,color:'#1e293b',margin:0}}>{d.summary}</p></>)}

      {/* Skills */}
      {d.skills.filter(s=>s.items.trim()).length>0 && (
        <><Sec t="Skills"/>
          {d.skills.filter(s=>s.items.trim()).map((s,i)=>(
            <div key={i} style={{display:'flex',gap:6,marginBottom:4,alignItems:'flex-start'}}>
              {s.category && <span style={{fontSize:10,fontWeight:900,color:'#0a0f28',minWidth:88,flexShrink:0}}>{s.category}:</span>}
              <span style={{fontSize:10,color:'#334155',lineHeight:1.65}}>{s.items}</span>
            </div>
          ))}
        </>
      )}

      {/* Experience */}
      {d.experience.filter(e=>e.company||e.title).length>0 && (
        <><Sec t="Work Experience"/>
          {d.experience.filter(e=>e.company||e.title).map((exp,i)=>(
            <div key={i} style={{marginBottom:12}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',flexWrap:'wrap',gap:4}}>
                <span style={{fontSize:12,fontWeight:900,color:'#0a0f28',letterSpacing:'-0.01em'}}>{exp.title||'Job Title'}</span>
                <span style={meta}>{exp.startDate}{exp.endDate?` – ${exp.endDate}`:exp.startDate?' – Present':''}</span>
              </div>
              <div style={{fontSize:10.5,fontWeight:700,color:'#1a3a6a',fontStyle:'italic',marginBottom:5}}>
                {exp.company}{exp.location?` · ${exp.location}`:''}
              </div>
              {exp.bullets.filter(b=>b.trim()).map((b,j)=>(
                <div key={j} style={{display:'flex',gap:7,marginBottom:3}}>
                  <span style={{color:'#1a3a6a',fontWeight:900,marginTop:1,flexShrink:0,fontSize:9}}>▸</span>
                  <span style={{fontSize:10.5,color:'#1e293b',lineHeight:1.65}}>{b}</span>
                </div>
              ))}
            </div>
          ))}
        </>
      )}

      {/* Education */}
      {d.education.filter(e=>e.school||e.degree).length>0 && (
        <><Sec t="Education"/>
          {d.education.filter(e=>e.school||e.degree).map((edu,i)=>(
            <div key={i} style={{marginBottom:8,display:'flex',justifyContent:'space-between',flexWrap:'wrap',gap:4}}>
              <div>
                <div style={{fontSize:11,fontWeight:900,color:'#0a0f28'}}>{edu.degree}</div>
                <div style={{fontSize:10,fontWeight:700,color:'#1a3a6a',fontStyle:'italic'}}>{edu.school}{edu.gpa?` · GPA: ${edu.gpa}`:''}</div>
              </div>
              <span style={meta}>{edu.year}</span>
            </div>
          ))}
        </>
      )}

      {/* Projects */}
      {d.projects.filter(p=>p.name).length>0 && (
        <><Sec t="Projects"/>
          {d.projects.filter(p=>p.name).map((proj,i)=>(
            <div key={i} style={{marginBottom:10}}>
              <div style={{display:'flex',justifyContent:'space-between',flexWrap:'wrap',gap:4}}>
                <span style={{fontSize:11,fontWeight:900,color:'#0a0f28'}}>{proj.name}</span>
                {proj.link && <span style={link}>{proj.link}</span>}
              </div>
              {proj.tech && <div style={{fontSize:9.5,fontWeight:700,color:'#475569',marginBottom:3}}>Stack: {proj.tech}</div>}
              {proj.description && <p style={{fontSize:10.5,color:'#1e293b',lineHeight:1.65,margin:0}}>{proj.description}</p>}
            </div>
          ))}
        </>
      )}

      {/* Certifications */}
      {d.certifications.filter(c=>c.name).length>0 && (
        <><Sec t="Certifications"/>
          {d.certifications.filter(c=>c.name).map((cert,i)=>(
            <div key={i} style={{display:'flex',justifyContent:'space-between',marginBottom:4,flexWrap:'wrap',gap:4}}>
              <span style={{fontSize:10.5,fontWeight:900,color:'#0a0f28'}}>{cert.name}</span>
              <span style={meta}>{cert.issuer} {cert.year}</span>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

/* ── Default data ────────────────────────────────────────────────── */
const mkD=()=>({
  contact:{name:'',email:'',phone:'',location:'',linkedin:'',github:'',portfolio:''},
  summary:'',
  experience:[{title:'',company:'',location:'',startDate:'',endDate:'',bullets:['','','']}],
  education:[{degree:'',school:'',year:'',gpa:''}],
  skills:[{category:'',items:''}],
  projects:[{name:'',tech:'',description:'',link:''}],
  certifications:[{name:'',issuer:'',year:''}],
});

const normalizeText = v => String(v)
  .replace(/[\u0000-\u001F\u007F]/g, '')
  .replace(/[\u{1F300}-\u{1F5FF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}]/gu, '');

const normalizePhone = v => String(v).replace(/[^0-9+()\-.\s]/g, '').slice(0,30);

const sanitizeInput = (path, value) => {
  const text = normalizeText(value);
  return path === 'contact.phone' ? normalizePhone(text) : text;
};

/* ── APP ─────────────────────────────────────────────────────────── */
export default function App () {
  const [step,setStep]=useState('role');
  const [role,setRole]=useState(null);
  const [customRole,setCustomRole]=useState('');
  const [data,setData]=useState(mkD());
  const [sec,setSec]=useState('contact');
  const [preview,setPreview]=useState(false);
  const [verbMenu,setVerbMenu]=useState(null);
  const [issuesOpen,setIssuesOpen]=useState(false);

  const tmpl=TEMPLATES[role]||TEMPLATES.custom;
  const {score,issues}=calcScore(data,tmpl);

  const set=useCallback((path,val)=>{
    setData(prev=>{
      const n=JSON.parse(JSON.stringify(prev));
      const keys=path.split('.');
      let o=n; for(let i=0;i<keys.length-1;i++) o=o[keys[i]];
      o[keys[keys.length-1]]=sanitizeInput(path,val); return n;
    });
  },[]);
  const addItem=(s,t)=>setData(p=>({...p,[s]:[...p[s],t]}));
  const remItem=(s,i)=>setData(p=>({...p,[s]:p[s].filter((_,j)=>j!==i)}));
  const setArr=(s,i,f,v)=>setData(p=>{const n=JSON.parse(JSON.stringify(p));n[s][i][f]=normalizeText(v);return n;});
  const setBullet=(ei,bi,v)=>setData(p=>{const n=JSON.parse(JSON.stringify(p));n.experience[ei].bullets[bi]=normalizeText(v);return n;});

  const doPrint=()=>{
    const el=document.getElementById('resume-doc');
    if(!el)return;
    const w=window.open('','_blank');
    w.document.write(`<!DOCTYPE html><html><head><title>${data.contact.name||'Resume'}</title>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&display=swap" rel="stylesheet"/>
    <style>
      *, *::before, *::after { box-sizing: border-box; }
      html, body { margin:0; padding:0; width:100%; background:#fff; }
      #resume-doc { width:100%; max-width:794px; margin:0 auto; padding:28px 32px; box-sizing:border-box; }
      @page { size:A4; margin:0; }
      @media print { body{-webkit-print-color-adjust:exact;} }
    </style>
    </head><body>${el.outerHTML}</body></html>`);
    w.document.close(); setTimeout(()=>w.print(),600);
  };

  const full=[data.summary,...data.experience.map(e=>e.bullets.join(' ')),...data.skills.map(x=>x.items)].join(' ').toLowerCase();

  /* ── Role picker ──────────────────────────────────────────────── */
  if(step==='role') return (
    <>
      <InjectCSS/>
      <div style={{minHeight:'100vh',background:'var(--bg)',padding:'0 0 40px'}}>
        <div style={{padding:'36px 18px 20px',textAlign:'center'}} className="su">
          <div style={{display:'inline-flex',alignItems:'center',gap:6,background:'rgba(124,106,255,0.13)',border:'1px solid rgba(124,106,255,0.28)',borderRadius:999,padding:'5px 14px',fontSize:11,fontWeight:700,color:'var(--accent2)',marginBottom:18,letterSpacing:'0.05em'}}>
            ✦ ATS RESUME BUILDER
          </div>
          <h1 style={{fontSize:'clamp(24px,7vw,38px)',fontWeight:800,lineHeight:1.15,marginBottom:10,letterSpacing:'-0.03em'}}>
            Build your resume.<br/>
            <span style={{background:'linear-gradient(135deg,var(--accent),#c4b5fd)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>ATS-ready.</span>
          </h1>
          <p style={{fontSize:13,color:'var(--text2)',maxWidth:300,margin:'0 auto',lineHeight:1.7}}>Pick your target role. We load the exact keywords recruiters and ATS systems scan for.</p>
        </div>

        <div style={{padding:'0 14px',display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,maxWidth:480,margin:'0 auto'}}>
          {Object.entries(TEMPLATES).map(([k,t],i)=>(
            <button key={k} onClick={()=>{setRole(k); if(k!=='custom') setData(p=>({...p,skills:t.skills.map(s=>({category:s,items:''})) })); }}
              className={`tap su s${Math.min(i+1,6)}`}
              style={{padding:'16px 12px',borderRadius:16,border:`2px solid ${role===k?t.color:'var(--border)'}`,background:role===k?`${t.color}15`:'var(--surface)',cursor:'pointer',textAlign:'center',fontFamily:'var(--font)',transition:'all .2s'}}>
              <div style={{fontSize:24,marginBottom:5}}>{t.emoji}</div>
              <div style={{fontSize:12,fontWeight:700,color:role===k?t.color:'var(--text)',lineHeight:1.3}}>{t.label}</div>
            </button>
          ))}
        </div>

        {role==='custom' && (
          <div style={{padding:'10px 14px',maxWidth:480,margin:'10px auto 0'}} className="su">
            <Fld label="Your target job title" value={customRole} onChange={setCustomRole} placeholder="e.g. ML Engineer, Sales Director…"/>
          </div>
        )}

        {role && (
          <div style={{padding:'10px 14px',maxWidth:480,margin:'8px auto 0'}} className="su">
            <div style={{background:'rgba(74,222,128,0.07)',border:'1px solid rgba(74,222,128,0.18)',borderRadius:14,padding:'12px 14px',marginBottom:14}}>
              <div style={{fontSize:11,fontWeight:700,color:'var(--green)',marginBottom:8}}>✓ {tmpl.kw.length} keywords pre-loaded</div>
              <div style={{display:'flex',flexWrap:'wrap',gap:5}}>
                {tmpl.kw.slice(0,9).map(k=>(
                  <span key={k} style={{padding:'2px 9px',borderRadius:999,background:'rgba(74,222,128,0.1)',color:'var(--green)',border:'1px solid rgba(74,222,128,0.2)',fontSize:10,fontWeight:600}}>{k}</span>
                ))}
                {tmpl.kw.length>9 && <span style={{fontSize:10,color:'var(--text3)'}}>+{tmpl.kw.length-9} more</span>}
              </div>
            </div>
            <Btn onClick={()=>setStep('build')} style={{width:'100%',justifyContent:'center',padding:'14px',fontSize:14,borderRadius:14}}>Start Building →</Btn>
          </div>
        )}
      </div>
    </>
  );

  /* ── Preview ──────────────────────────────────────────────────── */
  if(preview) return (
    <>
      <InjectCSS/>
      <div style={{minHeight:'100vh',background:'#08080f'}}>
        <div style={{position:'sticky',top:0,zIndex:100,background:'rgba(8,8,15,0.96)',backdropFilter:'blur(16px)',borderBottom:'1px solid var(--border)',padding:'10px 14px',display:'flex',alignItems:'center',gap:10}}>
          <Btn v="ghost" onClick={()=>setPreview(false)} style={{padding:'7px 13px',fontSize:12}}>← Edit</Btn>
          <div style={{flex:1,display:'flex',justifyContent:'center'}}><Ring score={score} size={50}/></div>
          <Btn onClick={doPrint} style={{padding:'7px 13px',fontSize:12}}>🖨 PDF</Btn>
        </div>

        {issues.length>0 && (
          <div style={{padding:'10px 14px',background:'rgba(251,191,36,0.05)',borderBottom:'1px solid rgba(251,191,36,0.13)'}}>
            <div style={{fontSize:11,fontWeight:700,color:'var(--amber)',marginBottom:5}}>⚠ {issues.length} improvements suggested</div>
            {issues.slice(0,2).map((iss,i)=><div key={i} style={{fontSize:11,color:'var(--text2)',marginBottom:2}}>• {iss.t}</div>)}
          </div>
        )}

        <div style={{padding:'16px 10px 40px'}}>
          <div style={{borderRadius:14,overflow:'hidden',boxShadow:'0 20px 70px rgba(0,0,0,0.7)'}}>
            <ResumeDoc data={data}/>
          </div>
        </div>
      </div>
    </>
  );

  /* ── Builder ──────────────────────────────────────────────────── */
  const hiIssues=issues.filter(i=>i.p==='high');
  return (
    <>
      <InjectCSS/>
      <div style={{minHeight:'100vh',background:'var(--bg)',paddingBottom:85}}>

        {/* Top bar */}
        <div style={{position:'sticky',top:0,zIndex:100,background:'rgba(8,8,15,0.97)',backdropFilter:'blur(16px)',borderBottom:'1px solid var(--border)',padding:'9px 14px',display:'flex',alignItems:'center',gap:10}}>
          <button onClick={()=>setStep('role')} style={{background:'none',border:'none',color:'var(--text3)',cursor:'pointer',fontSize:20,padding:'0 4px',lineHeight:1}}>←</button>
          <div style={{flex:1}}>
            <div style={{fontSize:13,fontWeight:700,color:'var(--text)'}}>{tmpl.emoji} {role==='custom'&&customRole?customRole:tmpl.label}</div>
            <div style={{fontSize:10,color:'var(--text3)',marginTop:1}}>Section {NAV.findIndex(s=>s.id===sec)+1}/{NAV.length}</div>
          </div>
          <button onClick={()=>setIssuesOpen(p=>!p)} style={{background:'none',border:'none',cursor:'pointer',position:'relative'}}>
            <Ring score={score} size={50}/>
            {hiIssues.length>0 && <div style={{position:'absolute',top:0,right:0,width:15,height:15,borderRadius:'50%',background:'var(--red)',color:'#fff',fontSize:8,fontWeight:900,display:'flex',alignItems:'center',justifyContent:'center',border:'2px solid var(--bg)'}}>{hiIssues.length}</div>}
          </button>
          <Btn onClick={()=>setPreview(true)} style={{padding:'8px 13px',fontSize:12}}>Preview</Btn>
        </div>

        {/* Issues drawer */}
        {issuesOpen && (
          <div className="su" style={{margin:'0 12px 10px',background:'var(--surface)',border:'1px solid var(--border)',borderRadius:16,padding:16}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:10}}>
              <span style={{fontSize:13,fontWeight:700}}>ATS Issues</span>
              <button onClick={()=>setIssuesOpen(false)} style={{background:'none',border:'none',color:'var(--text3)',cursor:'pointer',fontSize:20}}>×</button>
            </div>
            {issues.length===0 && <div style={{fontSize:13,color:'var(--green)'}}>✓ All looking strong!</div>}
            {issues.map((iss,i)=>(
              <div key={i} style={{padding:'8px 11px',borderRadius:10,marginBottom:6,background:iss.p==='high'?'rgba(248,113,113,0.07)':iss.p==='med'?'rgba(251,191,36,0.07)':'rgba(74,222,128,0.07)',borderLeft:`3px solid ${iss.p==='high'?'var(--red)':iss.p==='med'?'var(--amber)':'var(--green)'}`,fontSize:12,color:'var(--text2)',lineHeight:1.5}}>
                {iss.t}
              </div>
            ))}
          </div>
        )}

        {/* Keyword strip */}
        {tmpl.kw.length>0 && (
          <div style={{padding:'8px 12px',overflowX:'auto',display:'flex',gap:5,borderBottom:'1px solid var(--border)',scrollbarWidth:'none'}}>
            {tmpl.kw.map(k=>{
              const found=full.includes(k.toLowerCase());
              return <span key={k} style={{padding:'3px 9px',borderRadius:999,fontSize:10,fontWeight:600,background:found?'rgba(74,222,128,0.1)':'rgba(248,113,113,0.08)',color:found?'var(--green)':'var(--red)',border:`1px solid ${found?'rgba(74,222,128,0.22)':'rgba(248,113,113,0.18)'}`,whiteSpace:'nowrap',flexShrink:0,transition:'all .3s'}}>{found?'✓ ':'+ '}{k}</span>;
            })}
          </div>
        )}

        {/* Editors */}
        <div style={{padding:'14px 12px'}}>

          {/* Contact */}
          {sec==='contact' && (
            <div className="su">
              <h2 style={{fontSize:19,fontWeight:800,marginBottom:4}}>Contact Info</h2>
              <p style={{fontSize:13,color:'var(--text2)',marginBottom:16}}>Appears at the top of your resume.</p>
              <Card>
                <Fld label="Full name" value={data.contact.name} onChange={v=>set('contact.name',v)} placeholder="Sachin Tendulkar"/>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
                  <Fld label="Email" value={data.contact.email} onChange={v=>set('contact.email',v)} placeholder="sachin@email.com" type="email" inputMode="email" autoComplete="email"/>
                  <Fld label="Phone" value={data.contact.phone} onChange={v=>set('contact.phone',v)} placeholder="+91 555 0123" type="tel" inputMode="tel" pattern="[0-9+()\-\.\s]*"/>
                  <Fld label="Location" value={data.contact.location} onChange={v=>set('contact.location',v)} placeholder="city, state"/>
                  <Fld label="LinkedIn" value={data.contact.linkedin} onChange={v=>set('contact.linkedin',v)} placeholder="https://linkedin.com/in/sachin" type="url" autoComplete="url"/>
                  <Fld label="GitHub" value={data.contact.github} onChange={v=>set('contact.github',v)} placeholder="https://github.com/sachin" type="url" autoComplete="url"/>
                  <Fld label="Portfolio" value={data.contact.portfolio} onChange={v=>set('contact.portfolio',v)} placeholder="https://your.site" type="url" autoComplete="url"/>
                </div>
              </Card>
            </div>
          )}

          {/* Summary */}
          {sec==='summary' && (
            <div className="su">
              <h2 style={{fontSize:19,fontWeight:800,marginBottom:4}}>Professional Summary</h2>
              <p style={{fontSize:13,color:'var(--text2)',marginBottom:16}}>2–4 keyword-rich sentences. ATS reads this first.</p>
              <Card style={{marginBottom:10}}>
                <Fld multiline rows={5} value={data.summary} onChange={v=>set('summary',v)} placeholder={`Results-driven ${tmpl.label} with expertise in ${tmpl.kw.slice(0,3).join(', ')}...`}/>
                <div style={{display:'flex',justifyContent:'space-between',fontSize:11,color:'var(--text3)',marginTop:2}}>
                  <span>{data.summary.split(/\s+/).filter(Boolean).length} words</span>
                  <span style={{color:data.summary.split(/\s+/).filter(Boolean).length>60?'var(--green)':'var(--amber)'}}>{data.summary.split(/\s+/).filter(Boolean).length>60?'✓ Good length':'Aim for 60+ words'}</span>
                </div>
              </Card>
              <Card>
                <div style={{fontSize:12,fontWeight:700,color:'var(--accent2)',marginBottom:10}}>💡 Tap to insert keywords</div>
                <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
                  {tmpl.kw.slice(0,10).map(k=>(
                    <button key={k} onClick={()=>set('summary',data.summary+(data.summary?', ':'')+k)} className="tap"
                      style={{padding:'5px 11px',borderRadius:999,background:'var(--surface2)',color:'var(--accent2)',border:'1px solid var(--border2)',cursor:'pointer',fontSize:12,fontFamily:'var(--font)',fontWeight:600}}>
                      + {k}
                    </button>
                  ))}
                </div>
              </Card>
            </div>
          )}

          {/* Experience */}
          {sec==='experience' && (
            <div className="su">
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
                <div><h2 style={{fontSize:19,fontWeight:800,marginBottom:2}}>Work Experience</h2><p style={{fontSize:12,color:'var(--text2)'}}>Most recent first. Use metrics.</p></div>
                <Btn v="secondary" onClick={()=>addItem('experience',{title:'',company:'',location:'',startDate:'',endDate:'',bullets:['','','']})} style={{padding:'7px 13px',fontSize:12}}>+ Add</Btn>
              </div>
              {data.experience.map((exp,i)=>(
                <Card key={i} style={{marginBottom:12}}>
                  <div style={{display:'flex',justifyContent:'space-between',marginBottom:12}}>
                    <span style={{fontSize:13,fontWeight:700,color:'var(--accent2)'}}>Role {i+1}</span>
                    {data.experience.length>1 && <Btn v="danger" onClick={()=>remItem('experience',i)} style={{padding:'4px 10px',fontSize:11}}>Remove</Btn>}
                  </div>
                  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
                    <Fld label="Job title" value={exp.title} onChange={v=>setArr('experience',i,'title',v)} placeholder="Senior Engineer"/>
                    <Fld label="Company" value={exp.company} onChange={v=>setArr('experience',i,'company',v)} placeholder="Google"/>
                    <Fld label="Location" value={exp.location} onChange={v=>setArr('experience',i,'location',v)} placeholder="New York, NY"/>
                    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:6}}>
                      <Fld label="From" value={exp.startDate} onChange={v=>setArr('experience',i,'startDate',v)} placeholder="Jan 2022"/>
                      <Fld label="To" value={exp.endDate} onChange={v=>setArr('experience',i,'endDate',v)} placeholder="Present"/>
                    </div>
                  </div>
                  <Lbl>Achievements (action verb + numbers)</Lbl>
                  {exp.bullets.map((b,j)=>(
                    <div key={j} style={{display:'flex',gap:8,marginBottom:7,alignItems:'flex-start'}}>
                      <div style={{width:6,height:6,borderRadius:'50%',background:'var(--accent)',flexShrink:0,marginTop:15}}/>
                      <div style={{flex:1,position:'relative'}}>
                        <input value={b} onChange={e=>setBullet(i,j,e.target.value)}
                          placeholder="e.g. Reduced latency by 40%, saving $200K/yr"
                          onFocus={()=>{if(!b)setVerbMenu(`${i}-${j}`);}}
                          onBlur={()=>setTimeout(()=>setVerbMenu(null),220)}
                          style={{background:'var(--bg3)',border:'1px solid var(--border)',borderRadius:12,padding:'10px 12px',color:'var(--text)',fontSize:13,width:'100%',outline:'none'}}
                        />
                        {verbMenu===`${i}-${j}`&&!b&&(
                          <div className="si" style={{position:'absolute',top:'100%',left:0,right:0,zIndex:50,background:'var(--surface2)',border:'1px solid var(--border2)',borderRadius:14,padding:12,marginTop:4,boxShadow:'0 10px 40px rgba(0,0,0,0.6)'}}>
                            <div style={{fontSize:9,fontWeight:700,color:'var(--text3)',textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:8}}>Action verbs</div>
                            <div style={{display:'flex',flexWrap:'wrap',gap:5}}>
                              {VERBS.map(v=>(
                                <button key={v} onMouseDown={()=>{setBullet(i,j,v+' ');setVerbMenu(null);}}
                                  style={{padding:'4px 9px',borderRadius:8,background:'var(--surface)',color:'var(--accent2)',border:'1px solid var(--border2)',cursor:'pointer',fontSize:11,fontWeight:600,fontFamily:'var(--font)'}}>
                                  {v}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                      {exp.bullets.length>1 && <button onClick={()=>{const n=JSON.parse(JSON.stringify(data));n.experience[i].bullets.splice(j,1);setData(n);}} style={{background:'none',border:'none',color:'var(--red)',cursor:'pointer',fontSize:18,marginTop:6}}>×</button>}
                    </div>
                  ))}
                  <Btn v="ghost" onClick={()=>{const n=JSON.parse(JSON.stringify(data));n.experience[i].bullets.push('');setData(n);}} style={{padding:'6px 12px',fontSize:12,marginTop:4}}>+ Bullet</Btn>
                </Card>
              ))}
            </div>
          )}

          {/* Skills */}
          {sec==='skills' && (
            <div className="su">
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
                <div><h2 style={{fontSize:19,fontWeight:800,marginBottom:2}}>Skills</h2><p style={{fontSize:12,color:'var(--text2)'}}>Comma-separated per category.</p></div>
                <Btn v="secondary" onClick={()=>addItem('skills',{category:'',items:''})} style={{padding:'7px 13px',fontSize:12}}>+ Add</Btn>
              </div>
              {data.skills.map((s,i)=>(
                <Card key={i} style={{marginBottom:10}}>
                  <div style={{display:'flex',gap:8,alignItems:'flex-end',marginBottom:8}}>
                    <div style={{flex:'0 0 100px'}}><Fld label="Category" value={s.category} onChange={v=>setArr('skills',i,'category',v)} placeholder="Languages"/></div>
                    <div style={{flex:1}}><Fld label="Skills (comma-separated)" value={s.items} onChange={v=>setArr('skills',i,'items',v)} placeholder="Python, React, AWS"/></div>
                    {data.skills.length>1 && <button onClick={()=>remItem('skills',i)} style={{background:'none',border:'none',color:'var(--red)',cursor:'pointer',fontSize:20,marginBottom:13}}>×</button>}
                  </div>
                  <div style={{display:'flex',flexWrap:'wrap',gap:5}}>
                    {tmpl.kw.map(k=>{
                      const has=s.items.toLowerCase().includes(k.toLowerCase());
                      return !has?<button key={k} className="tap" onClick={()=>setArr('skills',i,'items',s.items+(s.items?', ':'')+k)} style={{padding:'3px 8px',borderRadius:8,background:'var(--bg3)',color:'var(--text2)',border:'1px solid var(--border)',cursor:'pointer',fontSize:11,fontFamily:'var(--font)'}}>+ {k}</button>:null;
                    })}
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* Education */}
          {sec==='education' && (
            <div className="su">
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
                <h2 style={{fontSize:19,fontWeight:800}}>Education</h2>
                <Btn v="secondary" onClick={()=>addItem('education',{degree:'',school:'',year:'',gpa:''})} style={{padding:'7px 13px',fontSize:12}}>+ Add</Btn>
              </div>
              {data.education.map((edu,i)=>(
                <Card key={i} style={{marginBottom:10}}>
                  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
                    <Fld label="Degree" value={edu.degree} onChange={v=>setArr('education',i,'degree',v)} placeholder="B.S. Computer Science"/>
                    <Fld label="University" value={edu.school} onChange={v=>setArr('education',i,'school',v)} placeholder="MIT"/>
                    <Fld label="Year" value={edu.year} onChange={v=>setArr('education',i,'year',v)} placeholder="2022"/>
                    <Fld label="GPA (optional)" value={edu.gpa} onChange={v=>setArr('education',i,'gpa',v)} placeholder="3.9 / 4.0"/>
                  </div>
                  {data.education.length>1 && <Btn v="danger" onClick={()=>remItem('education',i)} style={{marginTop:8,padding:'6px 12px',fontSize:12}}>Remove</Btn>}
                </Card>
              ))}
            </div>
          )}

          {/* Projects */}
          {sec==='projects' && (
            <div className="su">
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
                <h2 style={{fontSize:19,fontWeight:800}}>Projects</h2>
                <Btn v="secondary" onClick={()=>addItem('projects',{name:'',tech:'',description:'',link:''})} style={{padding:'7px 13px',fontSize:12}}>+ Add</Btn>
              </div>
              {data.projects.map((proj,i)=>(
                <Card key={i} style={{marginBottom:10}}>
                  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
                    <Fld label="Project name" value={proj.name} onChange={v=>setArr('projects',i,'name',v)} placeholder="ATS Analyzer"/>
                    <Fld label="Tech stack" value={proj.tech} onChange={v=>setArr('projects',i,'tech',v)} placeholder="Python, React"/>
                    <Fld label="Link" value={proj.link} onChange={v=>setArr('projects',i,'link',v)} placeholder="github.com/you/proj"/>
                  </div>
                  <Fld label="Description" multiline rows={2} value={proj.description} onChange={v=>setArr('projects',i,'description',v)} placeholder="Built X that resulted in Y% improvement"/>
                  {data.projects.length>1 && <Btn v="danger" onClick={()=>remItem('projects',i)} style={{padding:'6px 12px',fontSize:12}}>Remove</Btn>}
                </Card>
              ))}
            </div>
          )}

          {/* Certifications */}
          {sec==='certifications' && (
            <div className="su">
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
                <h2 style={{fontSize:19,fontWeight:800}}>Certifications</h2>
                <Btn v="secondary" onClick={()=>addItem('certifications',{name:'',issuer:'',year:''})} style={{padding:'7px 13px',fontSize:12}}>+ Add</Btn>
              </div>
              {data.certifications.map((cert,i)=>(
                <Card key={i} style={{marginBottom:10}}>
                  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
                    <Fld label="Certification" value={cert.name} onChange={v=>setArr('certifications',i,'name',v)} placeholder="AWS Solutions Architect"/>
                    <Fld label="Issuer" value={cert.issuer} onChange={v=>setArr('certifications',i,'issuer',v)} placeholder="Amazon"/>
                    <Fld label="Year" value={cert.year} onChange={v=>setArr('certifications',i,'year',v)} placeholder="2024"/>
                  </div>
                  {data.certifications.length>1 && <Btn v="danger" onClick={()=>remItem('certifications',i)} style={{padding:'6px 12px',fontSize:12}}>Remove</Btn>}
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Bottom nav */}
        <div style={{position:'fixed',bottom:0,left:0,right:0,zIndex:200,background:'rgba(8,8,15,0.98)',backdropFilter:'blur(20px)',borderTop:'1px solid var(--border)',padding:'7px 2px 10px',display:'flex',justifyContent:'space-around',alignItems:'center'}}>
          {NAV.map(n=>{
            const active=sec===n.id;
            return (
              <button key={n.id} onClick={()=>setSec(n.id)} className="tap"
                style={{display:'flex',flexDirection:'column',alignItems:'center',gap:3,padding:'5px 7px',borderRadius:11,border:'none',cursor:'pointer',background:active?'rgba(124,106,255,0.13)':'transparent',transition:'all .18s',minWidth:42}}>
                <span style={{fontSize:active?20:17,transition:'font-size .18s'}}>{n.icon}</span>
                <span style={{fontSize:9,fontWeight:active?700:400,color:active?'var(--accent2)':'var(--text3)',fontFamily:'var(--font)',transition:'color .18s'}}>{n.label}</span>
                {active && <div style={{width:14,height:2,borderRadius:1,background:'var(--accent)',marginTop:1}}/>}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}

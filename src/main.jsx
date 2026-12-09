import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const projects = [
  { id:'01', category:'Architecture', zh:'建築設計', title:'Concrete Residence', subtitle:'住宅建築・概念設計', year:'2026', image:'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=85', desc:'以純粹量體、自然光線與材料質感，探索居住空間與環境之間的關係。' },
  { id:'02', category:'Interior', zh:'室內設計', title:'Quiet Living', subtitle:'住宅空間・室內設計', year:'2026', image:'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=85', desc:'透過材質、比例與光線，建立安靜而具有層次的日常生活場景。' },
  { id:'03', category:'Visualization', zh:'3D 渲染', title:'Material Study', subtitle:'空間視覺化・材質研究', year:'2025', image:'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1800&q=85', desc:'以光影和材質表現空間氛圍，將設計概念轉化為具體視覺經驗。' },
  { id:'04', category:'Interior', zh:'室內設計', title:'Gallery & Light', subtitle:'公共空間・概念設計', year:'2025', image:'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1800&q=85', desc:'以簡潔的空間語彙，讓展品、動線與自然光形成對話。' },
  { id:'05', category:'Architecture', zh:'建築設計', title:'Urban Fragment', subtitle:'城市空間・概念研究', year:'2025', image:'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1800&q=85', desc:'從城市紋理出發，研究建築量體與公共生活的連結。' },
  { id:'06', category:'Visualization', zh:'3D 渲染', title:'Light / Shadow', subtitle:'空間視覺化・光影研究', year:'2024', image:'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=85', desc:'觀察一天之中光線的變化，呈現空間的時間性與情緒。' }
];

function App(){
  const [lang,setLang]=useState('zh');
  const [filter,setFilter]=useState('All');
  const [active,setActive]=useState(null);
  const en=lang==='en';
  const labels = en
    ? {work:'WORK',about:'ABOUT',contact:'CONTACT',eyebrow:'SELECTED WORKS',title:'Spaces shaped by light,\\nmaterial and time.',intro:'An independent portfolio exploring architecture, interior spaces and visual storytelling.',all:'All',architecture:'Architecture',interior:'Interior',visual:'Visualization',view:'VIEW PROJECT',aboutTitle:'A study of space.',aboutText:'Interested in the relationship between architecture, material, light and everyday life. This portfolio is a growing collection of design explorations and visual studies.',contactTitle:'Have a project in mind?',contactText:'For collaborations, inquiries and conversations.',rights:'ALL RIGHTS RESERVED.'}
    : {work:'作品',about:'關於',contact:'聯絡',eyebrow:'精選作品',title:'以光線、材質與時間，\\n描繪空間的樣貌。',intro:'專注於建築、室內空間與視覺敘事的個人作品集。',all:'全部',architecture:'建築設計',interior:'室內設計',visual:'3D 渲染',view:'查看作品',aboutTitle:'關於空間的探索。',aboutText:'關注建築、材質、光線與日常生活之間的關係。這裡持續收錄設計探索、空間規劃與視覺研究作品。',contactTitle:'有合作想法嗎？',contactText:'歡迎交流設計合作與專案洽詢。',rights:'保留所有權利。'};
  const visible=useMemo(()=>projects.filter(p=>filter==='All'||p.category===filter),[filter]);
  const categories=[['All',labels.all],['Architecture',labels.architecture],['Interior',labels.interior],['Visualization',labels.visual]];
  return <div>
    <header className="nav">
      <a className="brand" href="#" onClick={()=>setActive(null)}>XI<span> / PORTFOLIO</span></a>
      <nav><a href="#work">{labels.work}</a><a href="#about">{labels.about}</a><a href="#contact">{labels.contact}</a></nav>
      <button className="lang" onClick={()=>setLang(en?'zh':'en')}>{en?'中':'EN'} <span>↗</span></button>
    </header>
    <main>
      <section className="hero">
        <div className="hero-meta"><span>INDEPENDENT DESIGN PORTFOLIO</span><span>TAIWAN · 2026</span></div>
        <h1>{labels.title.split('\\n').map((line,i)=><React.Fragment key={i}>{line}{i===0&&<br/>}</React.Fragment>)}</h1>
        <div className="hero-bottom"><p>{labels.intro}</p><a href="#work" className="scroll">SCROLL TO EXPLORE <span>↓</span></a></div>
        <div className="hero-image"><img src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=2200&q=90" alt="Modern architecture" /><span>01 — SPATIAL STUDY</span></div>
      </section>
      <section id="work" className="work section">
        <div className="section-head"><div><span className="eyebrow">01 / {labels.eyebrow}</span><h2>{en?'Selected projects':'精選專案'}</h2></div><span className="count">({String(visible.length).padStart(2,'0')})</span></div>
        <div className="filters">{categories.map(([id,name])=><button key={id} className={filter===id?'selected':''} onClick={()=>setFilter(id)}>{name}</button>)}</div>
        <div className="project-grid">{visible.map(p=><button className="project" key={p.id} onClick={()=>setActive(p)}><div className="project-image"><img src={p.image} alt={p.title}/><span>↗</span></div><div className="project-info"><div><span className="project-no">{p.id} / {p.category.toUpperCase()}</span><h3>{p.title}</h3><p>{en?p.subtitle:p.zh+' · '+p.subtitle}</p></div><span className="year">{p.year}</span></div></button>)}</div>
      </section>
      <section id="about" className="about section"><span className="eyebrow">02 / {labels.about}</span><div className="about-content"><h2>{labels.aboutTitle}</h2><p>{labels.aboutText}</p></div><div className="about-note"><span>DESIGN APPROACH</span><span>SPACE / FORM / MATERIAL / LIGHT</span></div></section>
      <section id="contact" className="contact section"><span className="eyebrow">03 / {labels.contact}</span><h2>{labels.contactTitle}</h2><p>{labels.contactText}</p><a href="mailto:hello@example.com" className="email">hello@example.com ↗</a><small>請將此處替換成你的聯絡 Email。</small></section>
    </main>
    <footer><a className="brand" href="#">XI<span> / PORTFOLIO</span></a><span>© 2026 XI — {labels.rights}</span><a href="#">BACK TO TOP ↑</a></footer>
    {active&&<div className="modal" role="dialog" aria-modal="true"><button className="close" onClick={()=>setActive(null)}>CLOSE ✕</button><img src={active.image} alt={active.title}/><div className="modal-copy"><span>{active.id} / {active.category.toUpperCase()} · {active.year}</span><h2>{active.title}</h2><p>{active.desc}</p></div></div>}
  </div>
}
createRoot(document.getElementById('root')).render(<App/>);

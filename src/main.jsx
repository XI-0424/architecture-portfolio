import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { isSupabaseConfigured, supabase } from './supabase.js';
import './style.css';

const sampleProjects = [
  { id:'sample-01', category:'architecture', title_zh:'混凝土住宅', title_en:'Concrete Residence', subtitle_zh:'住宅建築・概念設計', subtitle_en:'Residential architecture · Concept', year:'2026', cover_image:'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=85', description_zh:'以純粹量體、自然光線與材料質感，探索居住空間與環境之間的關係。', description_en:'Exploring the relationship between living space and its environment through pure forms, natural light and materiality.', gallery:[] },
  { id:'sample-02', category:'interior', title_zh:'靜謐日常', title_en:'Quiet Living', subtitle_zh:'住宅空間・室內設計', subtitle_en:'Residential interior design', year:'2026', cover_image:'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=85', description_zh:'透過材質、比例與光線，建立安靜而具有層次的日常生活場景。', description_en:'A calm everyday setting shaped by material, proportion and light.', gallery:[] },
  { id:'sample-03', category:'visualization', title_zh:'材質研究', title_en:'Material Study', subtitle_zh:'空間視覺化・材質研究', subtitle_en:'Spatial visualization · Material study', year:'2025', cover_image:'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1800&q=85', description_zh:'以光影和材質表現空間氛圍，將設計概念轉化為具體視覺經驗。', description_en:'Translating design concepts into visual experiences through light and material.', gallery:[] }
];
const categoryNames = {
  architecture:{zh:'建築設計',en:'Architecture'},
  interior:{zh:'室內設計',en:'Interior Design'},
  visualization:{zh:'3D 渲染',en:'3D Visualization'}
};

const defaultAppearance = {background_color:'#f7f7f5',text_color:'#20201e',accent_color:'#8c8174',surface_color:'#eaeae6',font_family:'DM Sans',heading_font_family:'DM Sans',heading_size:1,body_size:13};
const fontChoices = ['DM Sans','Noto Sans TC','Inter','Roboto','Montserrat','Arial','Georgia'];
function applyAppearance(settings={}) {
  const v={...defaultAppearance,...settings};
  const root=document.documentElement;
  root.style.setProperty('--site-background',v.background_color);
  root.style.setProperty('--site-text',v.text_color);
  root.style.setProperty('--site-accent',v.accent_color);
  root.style.setProperty('--site-surface',v.surface_color);
  root.style.setProperty('--site-font',`'${v.font_family}', 'Noto Sans TC', sans-serif`);
  root.style.setProperty('--site-heading-font',`'${v.heading_font_family}', 'Noto Sans TC', sans-serif`);
  root.style.setProperty('--site-heading-scale',String(Number(v.heading_size)||1));
  root.style.setProperty('--site-body-size',(Number(v.body_size)||13)+'px');
}

function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/admin') return <Admin />;
  if (path.startsWith('/project/')) {
    const id = decodeURIComponent(path.slice('/project/'.length));
    return id ? <ProjectDetail projectId={id} /> : <Portfolio />;
  }
  return <Portfolio />;
}

function Portfolio() {
  const [lang,setLang]=useState('zh');
  const [projects,setProjects]=useState(sampleProjects);
  const [filter,setFilter]=useState('all');
  const [active,setActive]=useState(null);
  const [loading,setLoading]=useState(isSupabaseConfigured);
  const [notice,setNotice]=useState('');
  const [contactSettings,setContactSettings]=useState({email:'',instagram:'',phone:''});
  const en=lang==='en';

  useEffect(()=>{
    if(!isSupabaseConfigured) return;
    let alive=true;
    supabase.from('projects').select('*').eq('is_published',true)
      .order('sort_order',{ascending:true}).order('created_at',{ascending:false})
      .then(({data,error})=>{
        if(!alive)return;
        if(error)setNotice('作品資料載入失敗，請稍後再試。');
        else setProjects(data || []);
        setLoading(false);
      });
    supabase.from('site_settings').select('*').eq('id',1).maybeSingle()
      .then(({data})=>{if(alive&&data){setContactSettings({email:data.email||'',instagram:data.instagram||'',phone:data.phone||''});}});
    return ()=>{alive=false;};
  },[]);

  const visible=useMemo(()=>projects.filter(p=>filter==='all'||p.category===filter),[projects,filter]);
  useEffect(()=>{
    const nodes=document.querySelectorAll('[data-reveal]');
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      nodes.forEach(node=>node.classList.add('is-visible'));
      return;
    }
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}
      });
    },{threshold:0.12,rootMargin:'0px 0px -40px 0px'});
    nodes.forEach(node=>observer.observe(node));
    return ()=>observer.disconnect();
  },[loading,filter,visible.length]);

  const labels=en
    ? {work:'WORK',about:'ABOUT',contact:'CONTACT',eyebrow:'SELECTED WORKS',intro:'An independent portfolio exploring architecture, interior spaces and visual storytelling.',all:'All',aboutTitle:'A study of space.',aboutText:'An ongoing exploration of architecture, material, light and the quiet moments that shape everyday life.',contactTitle:'Let’s create something.',contactText:'For collaborations, inquiries and conversations.',rights:'ALL RIGHTS RESERVED.',empty:'New projects are on the way.',explore:'EXPLORE SELECTED WORKS',index:'PROJECT INDEX',discipline:'DISCIPLINES',location:'BASED IN TAIWAN'}
    : {work:'作品',about:'關於',contact:'聯絡',eyebrow:'精選作品',intro:'以建築、室內空間與視覺敘事，探索形式、材質與光線之間的關係。',all:'全部',aboutTitle:'關於空間的探索。',aboutText:'持續探索建築、材質、光線與日常生活之間的關係，將設計思考轉化為空間體驗。',contactTitle:'一起創造新的可能。',contactText:'歡迎設計合作、專案洽詢與交流。',rights:'保留所有權利。',empty:'更多作品即將上架。',explore:'探索精選作品',index:'作品索引',discipline:'設計領域',location:'台灣'};
  const heroProject=projects[0]||sampleProjects[0];
  const projectTitle=(p)=>en?(p.title_en||p.title_zh):(p.title_zh||p.title_en);
  const projectSubtitle=(p)=>en?(p.subtitle_en||p.subtitle_zh):(p.subtitle_zh||p.subtitle_en);
  const projectDescription=(p)=>en?(p.description_en||p.description_zh):(p.description_zh||p.description_en);

  return <div className="portfolio-v2">
    <header className="site-nav-v2">
      <a className="brand-v2" href="/" aria-label="XI home">XI<span>.</span></a>
      <div className="nav-center-v2">ARCHITECTURE <i>—</i> INTERIOR <i>—</i> VISUALIZATION</div>
      <nav className="nav-links-v2">
        <a href="#work">{labels.work}</a><a href="#about">{labels.about}</a><a href="#contact">{labels.contact}</a>
      </nav>
      <button className="lang-v2" onClick={()=>setLang(en?'zh':'en')}>{en?'中':'EN'} <span>↗</span></button>
    </header>
    <main>
      <section className="hero-v2">
        <div className="hero-kicker-v2"><span>INDEPENDENT DESIGN PORTFOLIO</span><span>TAIWAN · EST. 2026</span></div>
        <div className="hero-title-wrap-v2">
          <h1>{en?<>Spaces<span className="hero-period">.</span><br/><em>Forms.</em> Experiences.</>:<>空間<span className="hero-period">。</span><br/><em>形式與</em>感知。</>}</h1>
          <div className="hero-intro-v2"><span className="micro-label-v2">{labels.discipline}</span><p>{labels.intro}</p><a href="#work">{labels.explore} <span>↘</span></a></div>
        </div>
        <a className="hero-image-v2" href="#work" aria-label={labels.explore}>
          <img src={heroProject.cover_image||sampleProjects[0].cover_image} alt={projectTitle(heroProject)} fetchPriority="high"/>
          <span className="hero-image-caption-v2"><b>01</b> / FEATURED STUDY</span>
          <span className="hero-image-arrow-v2">↗</span>
        </a>
        <div className="hero-foot-v2"><span>ARCHITECTURE / INTERIOR / VISUALIZATION</span><span>SCROLL TO EXPLORE ↓</span></div>
      </section>

      <section id="work" className="work-v2">
        <div className="section-heading-v2" data-reveal>
          <div><span className="micro-label-v2">01 / {labels.eyebrow}</span><h2>{en?'Selected works':'精選作品'}</h2></div>
          <span className="work-total-v2">{String(visible.length).padStart(2,'0')} <i>/</i> {String(projects.length).padStart(2,'0')}</span>
        </div>
        <div className="work-toolbar-v2">
          <span>{labels.index}</span>
          <div className="filters-v2">
            <button className={filter==='all'?'selected':''} onClick={()=>setFilter('all')}>{labels.all}</button>
            {Object.entries(categoryNames).map(([id,name])=><button key={id} className={filter===id?'selected':''} onClick={()=>setFilter(id)}>{name[lang]}</button>)}
          </div>
        </div>
        {loading?<p className="empty-v2">CURATING THE COLLECTION…</p>:visible.length?
          <div className="project-grid-v2">{visible.map((p,i)=><button className="project-card-v2" key={p.id} onClick={()=>{window.location.href='/project/'+encodeURIComponent(p.id)}} data-reveal>
            <div className="project-image-v2"><img src={p.cover_image} alt={projectTitle(p)} loading="lazy"/><span className="project-open-v2">↗</span><span className="project-index-v2">{String(i+1).padStart(2,'0')}</span></div>
            <div className="project-info-v2"><div><span className="project-category-v2">{(categoryNames[p.category]?.en||p.category||'PROJECT').toUpperCase()} <i>—</i> {p.year||'—'}</span><h3>{projectTitle(p)}</h3><p>{projectSubtitle(p)}</p></div><span className="project-link-v2">VIEW PROJECT ↗</span></div>
          </button>)}</div>:<p className="empty-v2">{labels.empty}</p>}
        {notice&&<p className="notice-v2">{notice}</p>}
      </section>

      <section id="about" className="about-v2">
        <div className="about-label-v2" data-reveal><span className="micro-label-v2">02 / {labels.about}</span><span className="about-coordinate-v2">SPACE / FORM / MATERIAL / LIGHT</span></div>
        <div className="about-content-v2" data-reveal><h2>{labels.aboutTitle}</h2><p>{labels.aboutText}</p><div className="about-rule-v2"><span>DESIGN APPROACH</span><span>01 — 04</span></div></div>
      </section>

      <section id="contact" className="contact-v2">
        <span className="micro-label-v2" data-reveal>03 / {labels.contact}</span>
        <div className="contact-layout-v2" data-reveal><div><h2>{en?<>Let’s make<br/><em>space</em> matter.</>:<>讓空間<br/><em>成為</em>體驗。</>}</h2><p>{labels.contactText}</p></div>
          <div className="contact-details-v2"><span className="micro-label-v2">{labels.location}</span>
            {contactSettings.email&&<a href={'mailto:'+contactSettings.email}>{contactSettings.email} ↗</a>}
            {contactSettings.instagram&&<a href={contactSettings.instagram.startsWith('http')?contactSettings.instagram:'https://www.instagram.com/'+contactSettings.instagram.replace(/^@/,'')+'/'} target="_blank" rel="noreferrer">INSTAGRAM ↗</a>}
            {contactSettings.phone&&<a href={'tel:'+contactSettings.phone.replace(/[^+\d]/g,'')}>{contactSettings.phone}</a>}
          </div>
        </div>
      </section>
    </main>
    <footer className="footer-v2"><a className="brand-v2" href="/">XI<span>.</span></a><span>© 2026 XI — {labels.rights}</span><a href="#top" onClick={e=>{e.preventDefault();window.scrollTo({top:0,behavior:'smooth'});}}>BACK TO TOP ↑</a></footer>
    {active&&<div className="project-modal-v2" role="dialog" aria-modal="true" aria-label={projectTitle(active)}>
      <div className="modal-bar-v2"><a className="brand-v2" href="/">XI<span>.</span></a><button onClick={()=>setActive(null)}>CLOSE <b>×</b></button></div>
      <div className="modal-hero-v2"><img src={active.cover_image} alt={projectTitle(active)}/><span>{(categoryNames[active.category]?.en||active.category).toUpperCase()} / {active.year}</span></div>
      <div className="modal-copy-v2"><span className="micro-label-v2">PROJECT / {String(projects.findIndex(p=>p.id===active.id)+1).padStart(2,'0')}</span><h2>{projectTitle(active)}</h2><p>{projectDescription(active)}</p></div>
      {(active.gallery||[]).length>0&&<div className="modal-gallery-v2">{active.gallery.map((url,i)=><img key={url+i} src={url} alt={projectTitle(active)+' — '+(i+1)} loading="lazy"/>)}</div>}
      <div className="modal-end-v2"><button onClick={()=>{const i=projects.findIndex(p=>p.id===active.id);setActive(projects[(i+1)%projects.length]);window.scrollTo(0,0);}}>NEXT PROJECT ↗</button></div>
    </div>}
  </div>;
}

function ProjectDetail({projectId}) {
  const [project,setProject]=useState(null);
  const [projects,setProjects]=useState([]);
  const [loading,setLoading]=useState(true);
  const [lang,setLang]=useState('zh');
  const [error,setError]=useState(false);
  const en=lang==='en';

  useEffect(()=>{
    let alive=true;
    const load=async()=>{
      if(!isSupabaseConfigured){
        const found=sampleProjects.find(p=>p.id===projectId);
        if(alive){setProject(found||null);setProjects(sampleProjects);setLoading(false);setError(!found);}
        return;
      }
      const [{data:detailData,error:detailError},{data:listData}] = await Promise.all([
        supabase.from('projects').select('*').eq('id',projectId).eq('is_published',true).maybeSingle(),
        supabase.from('projects').select('id,title_zh,title_en,category,year,cover_image').eq('is_published',true).order('sort_order',{ascending:true}).order('created_at',{ascending:false})
      ]);
      if(!alive)return;
      if(detailError){setError(true);setProject(null);}
      else {setProject(detailData||null);setError(!detailData);}
      setProjects(listData||[]);
      setLoading(false);
    };
    load().catch(()=>{if(alive){setError(true);setLoading(false);}});
    return ()=>{alive=false;};
  },[projectId]);

  useEffect(()=>{
    if(project){
      const title=project.title_zh||project.title_en||'Project';
      document.title=title+' — XI Architecture';
      window.scrollTo(0,0);
    }
  },[project]);

  const title=p=>en?(p.title_en||p.title_zh):(p.title_zh||p.title_en);
  const subtitle=p=>en?(p.subtitle_en||p.subtitle_zh):(p.subtitle_zh||p.subtitle_en);
  const description=p=>en?(p.description_en||p.description_zh):(p.description_zh||p.description_en);
  const currentIndex=projects.findIndex(p=>p.id===projectId);
  const previous=currentIndex>0?projects[currentIndex-1]:null;
  const next=currentIndex>=0&&currentIndex<projects.length-1?projects[currentIndex+1]:null;
  const gallery=Array.isArray(project?.gallery)?project.gallery:[];
  const category=project?((categoryNames[project.category]?.en)||project.category||'PROJECT'):'PROJECT';

  if(loading)return <div className="project-detail-v2"><header className="detail-nav-v2"><a className="brand-v2" href="/">XI<span>.</span></a><span>PROJECT / LOADING</span></header><div className="detail-state-v2">LOADING PROJECT…</div></div>;
  if(error||!project)return <div className="project-detail-v2"><header className="detail-nav-v2"><a className="brand-v2" href="/">XI<span>.</span></a><a href="/">BACK TO HOME ↗</a></header><div className="detail-state-v2"><span className="micro-label-v2">404 / PROJECT NOT FOUND</span><h1>{en?'This project is unavailable.':'找不到這個作品。'}</h1><a className="detail-back-v2" href="/">{en?'RETURN TO HOME':'返回作品首頁'} ↗</a></div></div>;

  return <div className="project-detail-v2">
    <header className="detail-nav-v2"><a className="brand-v2" href="/">XI<span>.</span></a><div><a href="/">ALL WORKS</a><button onClick={()=>setLang(en?'zh':'en')}>{en?'中':'EN'} ↗</button></div></header>
    <main>
      <section className="detail-heading-v2">
        <div className="detail-kicker-v2"><span>PROJECT / {String(Math.max(currentIndex,0)+1).padStart(2,'0')}</span><span>{category} — {project.year||'—'}</span></div>
        <h1>{title(project)}</h1>
        {subtitle(project)&&<p>{subtitle(project)}</p>}
      </section>
      <figure className="detail-cover-v2"><img src={project.cover_image} alt={title(project)} fetchPriority="high"/><figcaption><span>XI / SELECTED PROJECT</span><span>{project.year||'—'}</span></figcaption></figure>
      <section className="detail-description-v2">
        <span className="micro-label-v2">PROJECT STATEMENT</span>
        <div><h2>{en?'Design narrative':'設計概念'}</h2><p>{description(project)|| (en?'A selected study in space, form and material.':'以空間、形式與材質為核心的設計探索。')}</p></div>
      </section>
      {gallery.length>0&&<section className="detail-gallery-v2"><div className="detail-gallery-label-v2"><span className="micro-label-v2">VISUAL DOCUMENTATION</span><span>{String(gallery.length).padStart(2,'0')} IMAGES</span></div>{gallery.map((url,i)=><figure key={url+i}><img src={url} alt={title(project)+' — '+(i+1)} loading="lazy"/><figcaption><span>{String(i+1).padStart(2,'0')}</span><span>{category}</span></figcaption></figure>)}</section>}
      <nav className="detail-pagination-v2">
        <div>{previous?<a href={'/project/'+encodeURIComponent(previous.id)}><span>← PREVIOUS PROJECT</span><strong>{title(previous)}</strong></a>:<span className="pagination-muted-v2">← FIRST PROJECT</span>}</div>
        <div className="pagination-next-v2">{next?<a href={'/project/'+encodeURIComponent(next.id)}><span>NEXT PROJECT →</span><strong>{title(next)}</strong></a>:<span className="pagination-muted-v2">LAST PROJECT →</span>}</div>
      </nav>
    </main>
    <footer className="footer-v2"><a className="brand-v2" href="/">XI<span>.</span></a><span>© 2026 XI — ALL RIGHTS RESERVED.</span><a href="/">BACK TO INDEX ↑</a></footer>
  </div>;
}

function Admin() {
  const [session,setSession]=useState(null);
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [authReady,setAuthReady]=useState(false);
  const [isAdmin,setIsAdmin]=useState(false);
  const [items,setItems]=useState([]);
  const [contactForm,setContactForm]=useState({email:'',instagram:'',phone:''});
  const [contactSaving,setContactSaving]=useState(false);
  const [appearanceForm,setAppearanceForm]=useState(defaultAppearance);
  const [appearanceSaving,setAppearanceSaving]=useState(false);
  const [editing,setEditing]=useState(null);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const blank={title_zh:'',title_en:'',category:'interior',subtitle_zh:'',subtitle_en:'',year:String(new Date().getFullYear()),description_zh:'',description_en:'',cover_image:'',gallery:[],sort_order:0,is_published:false};
  const [form,setForm]=useState(blank);

  useEffect(()=>{
    if(!isSupabaseConfigured){setAuthReady(true);return;}
    supabase.auth.getSession().then(({data,error})=>{if(error)setMessage(error.message);setSession(data?.session||null);setAuthReady(true);});
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,s)=>setSession(s));
    return ()=>subscription.unsubscribe();
  },[]);

  useEffect(()=>{
    let alive=true;
    async function verify(){
      if(!session?.user){setIsAdmin(false);return;}
      const {data,error}=await supabase.from('admin_users').select('user_id').eq('user_id',session.user.id).maybeSingle();
      if(!alive)return;
      setIsAdmin(Boolean(data&&!error));
      if(error)setMessage('無法驗證管理員權限：'+error.message);
      else if(!data)setMessage('此帳號尚未取得管理員權限，請確認 Supabase admin_users 名單。');
      else setMessage('');
    }
    verify();
    return ()=>{alive=false;};
  },[session]);

  useEffect(()=>{if(isAdmin){loadItems();loadContactSettings();}},[isAdmin]);

  async function loadContactSettings(){
    const {data,error}=await supabase.from('site_settings').select('*').eq('id',1).maybeSingle();
    if(error){setMessage('載入聯絡資訊失敗：'+error.message);return;}
    if(data){setContactForm({email:data.email||'',instagram:data.instagram||'',phone:data.phone||''});setAppearanceForm({...defaultAppearance,...data});}
  }
  async function saveContactSettings(e){
    e.preventDefault();setContactSaving(true);setMessage('');
    const {error}=await supabase.from('site_settings').upsert({id:1,...contactForm,updated_at:new Date().toISOString()});
    setContactSaving(false);
    if(error){setMessage('儲存聯絡資訊失敗：'+error.message);return;}
    setMessage('聯絡資訊已儲存。');
  }
  async function saveAppearance(e){
    e.preventDefault();setAppearanceSaving(true);setMessage('');
    const payload={id:1,...contactForm,...appearanceForm,heading_size:Number(appearanceForm.heading_size)||1,body_size:Number(appearanceForm.body_size)||13,updated_at:new Date().toISOString()};
    const {error}=await supabase.from('site_settings').upsert(payload);
    setAppearanceSaving(false);
    if(error){setMessage('儲存外觀設定失敗：'+error.message);return;}
    applyAppearance(appearanceForm);setMessage('網站外觀設定已儲存。');
  }
  async function loadItems(){
    const {data,error}=await supabase.from('projects').select('*').order('sort_order',{ascending:true}).order('created_at',{ascending:false});
    if(error)setMessage('載入作品失敗：'+error.message);
    else setItems(data||[]);
  }
  async function signIn(e){
    e.preventDefault();setBusy(true);setMessage('');
    const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
    setBusy(false);
    if(error)setMessage('登入失敗：'+error.message);
  }
  async function signOut(){
    await supabase.auth.signOut();setSession(null);setIsAdmin(false);setEditing(null);setMessage('已登出。');
  }
  function newProject(){
    setEditing('new');setForm({...blank,sort_order:items.length});setMessage('');
  }
  function editProject(item){
    setEditing(item.id);setForm({...blank,...item,gallery:item.gallery||[]});setMessage('');
  }
  function change(key,value){setForm(old=>({...old,[key]:value}));}

  async function uploadFiles(fileList,field){
    const files=Array.from(fileList||[]);
    if(!files.length)return;
    setBusy(true);setMessage('圖片上傳中…');
    const urls=[];
    for(const file of files){
      if(!file.type.startsWith('image/')){setMessage('請只上傳圖片檔案。');setBusy(false);return;}
      const safeName=file.name.toLowerCase().replace(/[^a-z0-9._-]/g,'-');
      const path=session.user.id+'/'+Date.now()+'-'+Math.random().toString(36).slice(2,8)+'-'+safeName;
      const {error}=await supabase.storage.from('portfolio-images').upload(path,file,{cacheControl:'31536000',upsert:false});
      if(error){setMessage('圖片上傳失敗：'+error.message);setBusy(false);return;}
      const {data}=supabase.storage.from('portfolio-images').getPublicUrl(path);
      urls.push(data.publicUrl);
    }
    if(field==='cover_image')change(field,urls[0]);
    else change(field,[...(form.gallery||[]),...urls]);
    setBusy(false);setMessage('已上傳 '+urls.length+' 張圖片。');
  }

  async function saveProject(e){
    e.preventDefault();
    if(!form.title_zh.trim()&&!form.title_en.trim()){setMessage('請至少填寫中文或英文作品名稱。');return;}
    if(!form.cover_image){setMessage('請先上傳作品封面圖片。');return;}
    setBusy(true);setMessage('');
    const payload={...form,sort_order:Number(form.sort_order)||0,gallery:form.gallery||[]};
    const result=editing==='new'?await supabase.from('projects').insert(payload):await supabase.from('projects').update(payload).eq('id',editing);
    setBusy(false);
    if(result.error){setMessage('儲存失敗：'+result.error.message);return;}
    setMessage('作品已儲存。');setEditing(null);await loadItems();
  }

  async function deleteProject(item){
    if(!window.confirm('確定刪除「'+(item.title_zh||item.title_en)+'」？此動作無法復原。'))return;
    const {error}=await supabase.from('projects').delete().eq('id',item.id);
    if(error)setMessage('刪除失敗：'+error.message);
    else{setMessage('作品已刪除。');await loadItems();}
  }

  if(!isSupabaseConfigured)return <div className="admin-shell"><div className="admin-card"><a className="brand" href="/">XI<span> / PORTFOLIO</span></a><h1>管理後台尚未連接</h1><p>目前網站尚未讀取到 Supabase 環境變數。請確認 Render 已設定 VITE_SUPABASE_URL 與 VITE_SUPABASE_ANON_KEY，並重新部署。</p><a className="back-link" href="/">← 返回作品集</a></div></div>;
  if(!authReady)return <div className="admin-shell"><div className="admin-card"><p>正在確認登入狀態…</p></div></div>;
  if(!session)return <div className="admin-shell"><form className="admin-card login" onSubmit={signIn}>
    <a className="brand" href="/">XI<span> / PORTFOLIO</span></a><span className="eyebrow">PRIVATE WORKSPACE</span><h1>作品管理後台</h1><p>登入後即可新增、編輯及管理作品。</p>
    <label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="username"/></label>
    <label>密碼<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="current-password"/></label>
    <button className="primary" disabled={busy}>{busy?'登入中…':'登入後台'}</button>{message&&<p className="form-message">{message}</p>}<a className="back-link" href="/">← 返回作品集</a>
  </form></div>;
  if(!isAdmin)return <div className="admin-shell"><div className="admin-card"><a className="brand" href="/">XI<span> / PORTFOLIO</span></a><h1>尚未開通管理權限</h1><p>{message||'目前登入帳號尚未列入管理員名單。'}</p><button className="primary" onClick={signOut}>登出</button></div></div>;

  return <div className="admin-page">
    <header className="admin-top"><a className="brand" href="/">XI<span> / ADMIN</span></a><div><span>{session.user.email}</span><button onClick={signOut}>登出</button><a href="/">查看網站 ↗</a></div></header>
    <main className="admin-main">
      <div className="admin-heading"><div><span className="eyebrow">CONTENT MANAGEMENT</span><h1>作品管理</h1><p>管理建築設計、室內設計與 3D 渲染作品。</p></div><button className="primary" onClick={newProject}>＋ 新增作品</button></div>
      {message&&<p className="admin-message">{message}</p>}
      <form className="editor appearance-editor" onSubmit={saveAppearance}>
        <div className="editor-title"><h2>網站外觀管理</h2><span>色彩與字體設定</span></div>
        <div className="form-grid">
          <label>背景顏色<input type="color" value={appearanceForm.background_color} onChange={e=>setAppearanceForm(v=>({...v,background_color:e.target.value}))}/></label>
          <label>主要文字顏色<input type="color" value={appearanceForm.text_color} onChange={e=>setAppearanceForm(v=>({...v,text_color:e.target.value}))}/></label>
          <label>品牌強調色<input type="color" value={appearanceForm.accent_color} onChange={e=>setAppearanceForm(v=>({...v,accent_color:e.target.value}))}/></label>
          <label>輔助背景顏色<input type="color" value={appearanceForm.surface_color} onChange={e=>setAppearanceForm(v=>({...v,surface_color:e.target.value}))}/></label>
          <label>主要字體<select value={appearanceForm.font_family} onChange={e=>setAppearanceForm(v=>({...v,font_family:e.target.value}))}>{fontChoices.map(f=><option key={f}>{f}</option>)}</select></label>
          <label>標題字體<select value={appearanceForm.heading_font_family} onChange={e=>setAppearanceForm(v=>({...v,heading_font_family:e.target.value}))}>{fontChoices.map(f=><option key={f}>{f}</option>)}</select></label>
          <label>標題大小<select value={appearanceForm.heading_size} onChange={e=>setAppearanceForm(v=>({...v,heading_size:Number(e.target.value)}))}><option value="0.85">較小</option><option value="1">標準</option><option value="1.1">較大</option><option value="1.2">特大</option></select></label>
          <label>內文字體大小<select value={appearanceForm.body_size} onChange={e=>setAppearanceForm(v=>({...v,body_size:Number(e.target.value)}))}>{[12,13,14,15,16].map(n=><option key={n} value={n}>{n}px</option>)}</select></label>
        </div>
        <div className="appearance-preview" style={{background:appearanceForm.background_color,color:appearanceForm.text_color,fontFamily:appearanceForm.font_family}}>
          <span style={{color:appearanceForm.accent_color}}>LIVE STYLE PREVIEW</span>
          <h3 style={{fontFamily:appearanceForm.heading_font_family,fontSize:26*Number(appearanceForm.heading_size)}}>Selected Works / 精選作品</h3>
          <p style={{fontSize:Number(appearanceForm.body_size)}}>Architecture · Interior Design · Visualization</p>
        </div>
        <div className="editor-actions"><button className="primary" disabled={appearanceSaving}>{appearanceSaving?'儲存中…':'儲存外觀設定'}</button></div>
      </form>
      <form className="contact-settings editor" onSubmit={saveContactSettings}>
        <div className="editor-title"><h2>聯絡資訊管理</h2><span className="settings-hint">會同步顯示於網站首頁</span></div>
        <div className="form-grid">
          <label>Email<input type="email" value={contactForm.email} onChange={e=>setContactForm(v=>({...v,email:e.target.value}))} placeholder="your@email.com"/></label>
          <label>Instagram 帳號或網址<input value={contactForm.instagram} onChange={e=>setContactForm(v=>({...v,instagram:e.target.value}))} placeholder="@username 或完整網址"/></label>
          <label>電話<input type="tel" value={contactForm.phone} onChange={e=>setContactForm(v=>({...v,phone:e.target.value}))} placeholder="例如：0912-345-678"/></label>
        </div>
        <div className="editor-actions"><button className="primary" disabled={contactSaving}>{contactSaving?'儲存中…':'儲存聯絡資訊'}</button></div>
      </form>
      {editing!==null?<form className="editor" onSubmit={saveProject}>
        <div className="editor-title"><h2>{editing==='new'?'新增作品':'編輯作品'}</h2><button type="button" className="text-button" onClick={()=>setEditing(null)}>取消</button></div>
        <div className="form-grid">
          <label>作品中文名稱<input value={form.title_zh} onChange={e=>change('title_zh',e.target.value)} placeholder="例如：混凝土住宅"/></label>
          <label>Project title (English)<input value={form.title_en} onChange={e=>change('title_en',e.target.value)} placeholder="e.g. Concrete Residence"/></label>
          <label>作品分類<select value={form.category} onChange={e=>change('category',e.target.value)}><option value="architecture">建築設計 Architecture</option><option value="interior">室內設計 Interior Design</option><option value="visualization">3D 渲染 3D Visualization</option></select></label>
          <label>年份<input value={form.year} onChange={e=>change('year',e.target.value)} placeholder="2026"/></label>
          <label>中文副標題<input value={form.subtitle_zh} onChange={e=>change('subtitle_zh',e.target.value)}/></label>
          <label>English subtitle<input value={form.subtitle_en} onChange={e=>change('subtitle_en',e.target.value)}/></label>
          <label className="wide">中文作品介紹<textarea rows="4" value={form.description_zh} onChange={e=>change('description_zh',e.target.value)}/></label>
          <label className="wide">English description<textarea rows="4" value={form.description_en} onChange={e=>change('description_en',e.target.value)}/></label>
          <label>排序（數字越小越前面）<input type="number" value={form.sort_order} onChange={e=>change('sort_order',e.target.value)}/></label>
          <label className="check-label"><input type="checkbox" checked={form.is_published} onChange={e=>change('is_published',e.target.checked)}/> 立即公開顯示</label>
        </div>
        <div className="upload-section"><h3>作品封面</h3><p>建議使用橫式高解析度圖片，單張最大 12 MB。</p><input type="file" accept="image/*" onChange={e=>uploadFiles(e.target.files,'cover_image')}/>{form.cover_image&&<div className="preview-wrap"><img className="cover-preview" src={form.cover_image} alt="封面預覽"/><button type="button" className="text-button" onClick={()=>change('cover_image','')}>移除封面</button></div>}</div>
        <div className="upload-section"><h3>作品內頁圖片</h3><p>可一次選取多張圖片，支援 JPG、PNG、WebP。</p><input type="file" accept="image/*" multiple onChange={e=>uploadFiles(e.target.files,'gallery')}/><div className="gallery-previews">{(form.gallery||[]).map((url,i)=><div key={url+i}><img src={url} alt={'作品圖片 '+(i+1)}/><button type="button" onClick={()=>change('gallery',form.gallery.filter((_,n)=>n!==i))}>移除</button></div>)}</div></div>
        <div className="editor-actions"><button type="button" className="secondary" onClick={()=>setEditing(null)}>取消</button><button className="primary" disabled={busy}>{busy?'處理中…':'儲存作品'}</button></div>
      </form>:<div className="admin-list">
        {items.length===0?<div className="empty-admin">目前還沒有作品。按右上角「新增作品」開始建立作品集。</div>:items.map(item=><div className="admin-row" key={item.id}><img src={item.cover_image} alt=""/><div className="admin-row-info"><strong>{item.title_zh||item.title_en}</strong><span>{categoryNames[item.category]?.zh} · {item.year}</span></div><span className={item.is_published?'status live':'status draft'}>{item.is_published?'已公開':'未公開'}</span><button className="text-button" onClick={()=>editProject(item)}>編輯</button><button className="text-button danger" onClick={()=>deleteProject(item)}>刪除</button></div>)}
      </div>}
    </main>
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);

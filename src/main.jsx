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
  visualization:{zh:'3D 渲染',en:'3D Visualization'},
  photography:{zh:'攝影作品',en:'Photography'}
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
  return path === '/admin' ? <Admin /> : <Portfolio />;
}

function Portfolio() {
  const [lang,setLang]=useState('zh');
  const [projects,setProjects]=useState(sampleProjects);
  const [filter,setFilter]=useState('all');
  const [active,setActive]=useState(null);
  const [loading,setLoading]=useState(isSupabaseConfigured);
  const [notice,setNotice]=useState('');
  const [contactSettings,setContactSettings]=useState({email:'',instagram:'',phone:''});
  const [profileSettings,setProfileSettings]=useState({profile_photo:'',bio_zh:'',bio_en:'',experience:[],professional_skills:[],software_tools:[],philosophy_zh:'',philosophy_en:''});
  const [heroImages,setHeroImages]=useState([]);
  const [heroIndex,setHeroIndex]=useState(0);
  const [heroSettingsReady,setHeroSettingsReady]=useState(!isSupabaseConfigured);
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
      .then(({data})=>{if(alive){if(data){setContactSettings({email:data.email||'',instagram:data.instagram||'',phone:data.phone||''});setProfileSettings({profile_photo:data.profile_photo||'',bio_zh:data.bio_zh||'',bio_en:data.bio_en||'',experience:Array.isArray(data.experience)?data.experience:[],professional_skills:Array.isArray(data.professional_skills)?data.professional_skills:[],software_tools:Array.isArray(data.software_tools)?data.software_tools:[],philosophy_zh:data.philosophy_zh||'',philosophy_en:data.philosophy_en||''});setHeroImages(Array.isArray(data.hero_images)?data.hero_images:[]);applyAppearance(data);}setHeroSettingsReady(true);}});
    return ()=>{alive=false;};
  },[]);

  const visible=useMemo(()=>projects.filter(p=>filter==='all'||p.category===filter),[projects,filter]);
  const slides=heroImages.length?heroImages:(projects[0]?.cover_image?[projects[0].cover_image]:[sampleProjects[0].cover_image]);
  useEffect(()=>{setHeroIndex(0);},[slides.length]);
  useEffect(()=>{if(slides.length<2)return;const timer=window.setInterval(()=>setHeroIndex(i=>(i+1)%slides.length),3000);return()=>window.clearInterval(timer);},[slides.length]);
  const labels=en
    ? {work:'WORK',about:'ABOUT',contact:'CONTACT',eyebrow:'SELECTED WORKS',intro:'An independent portfolio exploring architecture, interior spaces and visual storytelling.',all:'All projects',aboutTitle:'A study of space.',aboutText:'Interested in the relationship between architecture, material, light and everyday life. This portfolio is a growing collection of design explorations and visual studies.',contactTitle:'Have a project in mind?',contactText:'For collaborations, inquiries and conversations.',rights:'ALL RIGHTS RESERVED.',empty:'Projects will be added soon.'}
    : {work:'作品',about:'關於',contact:'聯絡',eyebrow:'精選作品',intro:'專注於建築、室內空間與視覺敘事的個人作品集。',all:'全部作品',aboutTitle:'關於空間的探索。',aboutText:'關注建築、材質、光線與日常生活之間的關係。這裡持續收錄設計探索、空間規劃與視覺研究作品。',contactTitle:'有合作想法嗎？',contactText:'歡迎交流設計合作與專案洽詢。',rights:'保留所有權利。',empty:'作品即將陸續上架。'};
  return <div>
    <header className="nav">
      <a className="brand" href="/">XI<span> / PORTFOLIO</span></a>
      <nav><a href="#work">{labels.work}</a><a href="#about">{labels.about}</a><a href="#contact">{labels.contact}</a></nav>
      <button className="lang" onClick={()=>setLang(en?'zh':'en')}>{en?'中':'EN'} <span>↗</span></button>
    </header>
    <main>
      <section className="hero">
        <div className="hero-meta"><span>INDEPENDENT DESIGN PORTFOLIO</span><span>TAIWAN · 2026</span></div>
        <h1>{(en?'Where form meets life.':'空間，是形式與生活的交會。').split('\n').map((line,i)=><React.Fragment key={i}>{line}{i===0&&<br/>}</React.Fragment>)}</h1>
        <div className="hero-bottom"><p>{labels.intro}</p><a href="#work" className="scroll">SCROLL TO EXPLORE <span>↓</span></a></div>
        <div className="hero-image" aria-label="首頁主視覺輪播">{heroSettingsReady&&!loading&&slides.map((url,i)=><img key={url+i} className={i===heroIndex?'is-active':''} src={url} alt={`Architecture portfolio slide ${i+1}`} loading={i===0?'eager':'lazy'}/>)}{heroSettingsReady&&!loading&&slides.length>1&&<><div className="hero-slide-count">{String(heroIndex+1).padStart(2,'0')} / {String(slides.length).padStart(2,'0')}</div><div className="hero-slide-dots">{slides.map((_,i)=><button key={i} type="button" className={i===heroIndex?'active':''} aria-label={`切換至第 ${i+1} 張`} onClick={()=>setHeroIndex(i)}/>)}</div></>}<span>01 — SPATIAL STUDY</span></div>
      </section>
      <section id="work" className="work section">
        <div className="section-head"><div><span className="eyebrow">01 / {labels.eyebrow}</span><h2>{en?'Selected projects':'精選專案'}</h2></div><span className="count">({String(visible.length).padStart(2,'0')})</span></div>
        <div className="filters">
          <button className={filter==='all'?'selected':''} onClick={()=>setFilter('all')}>{labels.all}</button>
          {Object.entries(categoryNames).map(([id,name])=><button key={id} className={filter===id?'selected':''} onClick={()=>setFilter(id)}>{name[lang]}</button>)}
        </div>
        {loading ? <p className="empty">Loading projects…</p> : visible.length ? <div className={`project-grid ${filter==='photography'?'photography-grid':''}`}>{visible.map((p,i)=><button className="project" key={p.id} onClick={()=>setActive(p)}>
          <div className="project-image"><img src={p.cover_image} alt={en?(p.title_en||p.title_zh):(p.title_zh||p.title_en)}/><span>↗</span></div>
          <div className="project-info"><div><span className="project-no">{String(i+1).padStart(2,'0')} / {(categoryNames[p.category]?.en||p.category).toUpperCase()}</span><h3 className="project-title-bilingual"><span>{p.title_zh||p.title_en}</span>{p.title_en&&p.title_zh&&<span className="project-title-en">{p.title_en}</span>}</h3>{(p.subtitle_zh||p.subtitle_en)&&<p className="project-subtitle-bilingual">{p.subtitle_zh||p.subtitle_en}{p.subtitle_zh&&p.subtitle_en&&<span>{p.subtitle_en}</span>}</p>}</div><span className="year">{p.year}</span></div>
        </button>)}</div> : <p className="empty">{labels.empty}</p>}
        {notice && <p className="notice">{notice}</p>}
      </section>
      <section id="about" className="about section"><span className="eyebrow">02 / 關於設計者 · ABOUT THE DESIGNER</span><div className="about-content"><h2 className="about-heading-bilingual"><span>關於設計者</span><small>ABOUT THE DESIGNER</small></h2><div className="profile-layout">{profileSettings.profile_photo&&<img className="profile-photo" src={profileSettings.profile_photo} alt="設計者個人照片 / Designer portrait"/>}<div className="profile-copy">{(profileSettings.bio_zh||labels.aboutText)&&<p>{profileSettings.bio_zh||labels.aboutText}</p>}{profileSettings.bio_en&&<p className="profile-copy-en">{profileSettings.bio_en}</p>}<span className="profile-caption">XI DESIGN / 個人簡介 · DESIGNER PROFILE</span></div></div>{(profileSettings.philosophy_zh||profileSettings.philosophy_en)&&<div className="philosophy-block"><span className="eyebrow">設計理念 · DESIGN PHILOSOPHY</span>{profileSettings.philosophy_zh&&<p>{profileSettings.philosophy_zh}</p>}{profileSettings.philosophy_en&&<p className="philosophy-en">{profileSettings.philosophy_en}</p>}</div>}{profileSettings.professional_skills.length>0&&<div className="skills-block"><span className="eyebrow">專業技能 · PROFESSIONAL SKILLS</span><div className="skills-list">{profileSettings.professional_skills.map((skill,i)=><div className="skill-item" key={i}><span className="skill-name-bilingual"><span>{skill.name_zh||skill.name_en}</span>{skill.name_en&&skill.name_zh&&<small>{skill.name_en}</small>}</span>{(skill.category_zh||skill.category_en)&&<small className="skill-category-bilingual">{skill.category_zh||skill.category_en}{skill.category_zh&&skill.category_en&&<><br/>{skill.category_en}</>}</small>}</div>)}</div></div>}{profileSettings.software_tools.length>0&&<div className="software-block"><span className="eyebrow">繪圖軟體 · DESIGN SOFTWARE</span><div className="software-list">{profileSettings.software_tools.filter(tool=>tool.name||tool.category_zh||tool.category_en).map((tool,i)=><div className="software-item" key={i}><span className="software-category">{tool.category_zh}{tool.category_en&&<small>{tool.category_en}</small>}</span><strong>{tool.name}</strong></div>)}</div></div>}{profileSettings.experience.length>0&&<div className="experience-block"><span className="eyebrow">工作經歷 · EXPERIENCE</span><div className="experience-list">{profileSettings.experience.map((item,i)=><article className="experience-item" key={i}><span className="experience-period">{item.period}</span><div><h3 className="experience-company-name">{item.company||item.company_en}</h3>{item.company_en&&item.company&&<p className="experience-company experience-en">{item.company_en}</p>}<p className="experience-role">{item.role||item.role_en}</p>{item.role_en&&item.role&&<p className="experience-role experience-en">{item.role_en}</p>}{item.description&&<p className="experience-description">{item.description}</p>}{item.description_en&&<p className="experience-description experience-en">{item.description_en}</p>}</div></article>)}</div></div>}<div className="about-note"><span>DESIGN APPROACH</span><span>SPACE / FORM / MATERIAL / LIGHT</span></div></div></section>
      <section id="contact" className="contact section"><span className="eyebrow">03 / {labels.contact}</span><h2>{labels.contactTitle}</h2><p>{labels.contactText}</p><div className="contact-links">
        {contactSettings.email&&<a href={`mailto:${contactSettings.email}`} className="email">{contactSettings.email} ↗</a>}
        {contactSettings.instagram&&<a href={contactSettings.instagram.startsWith('http')?contactSettings.instagram:`https://www.instagram.com/${contactSettings.instagram.replace(/^@/,'')}/`} target="_blank" rel="noreferrer">Instagram ↗</a>}
        {contactSettings.phone&&<a href={`tel:${contactSettings.phone.replace(/[^+\\d]/g,'')}`}>{contactSettings.phone}</a>}
      </div></section>
    </main>
    <footer><a className="brand" href="/">XI<span> / PORTFOLIO</span></a><span>© 2026 XI — {labels.rights}</span><a href="#">BACK TO TOP ↑</a></footer>
    {active&&<div className="modal" role="dialog" aria-modal="true"><button className="close" onClick={()=>setActive(null)}>CLOSE ✕</button><img src={active.cover_image} alt={active.title_en||active.title_zh}/><div className="modal-copy"><span>{categoryNames[active.category]?.[lang]} · {active.year}</span><h2 className="modal-title-bilingual"><span>{active.title_zh||active.title_en}</span>{active.title_en&&active.title_zh&&<span className="modal-title-en">{active.title_en}</span>}</h2>{(active.description_zh||active.description_en)&&<div className="modal-description-bilingual">{active.description_zh&&<p>{active.description_zh}</p>}{active.description_en&&<p>{active.description_en}</p>}</div>}</div>{(active.gallery||[]).length>0&&<div className="gallery">{active.gallery.map((url,i)=><img key={url+i} src={url} alt={'Gallery '+(i+1)}/>)}</div>}</div>}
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
  const [profileForm,setProfileForm]=useState({profile_photo:'',bio_zh:'',bio_en:'',experience:[],professional_skills:[],software_tools:[],philosophy_zh:'',philosophy_en:''});
  const [profileSaving,setProfileSaving]=useState(false);
  const [heroForm,setHeroForm]=useState([]);
  const [heroSaving,setHeroSaving]=useState(false);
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
    if(data){setContactForm({email:data.email||'',instagram:data.instagram||'',phone:data.phone||''});setAppearanceForm({...defaultAppearance,...data});setProfileForm({profile_photo:data.profile_photo||'',bio_zh:data.bio_zh||'',bio_en:data.bio_en||'',experience:Array.isArray(data.experience)?data.experience:[],professional_skills:Array.isArray(data.professional_skills)?data.professional_skills:[],software_tools:Array.isArray(data.software_tools)?data.software_tools:[],philosophy_zh:data.philosophy_zh||'',philosophy_en:data.philosophy_en||''});setHeroForm(Array.isArray(data.hero_images)?data.hero_images:[]);}
  }
  async function saveContactSettings(e){
    e.preventDefault();setContactSaving(true);setMessage('');
    const {error}=await supabase.from('site_settings').upsert({id:1,...contactForm,updated_at:new Date().toISOString()});
    setContactSaving(false);
    if(error){setMessage('儲存聯絡資訊失敗：'+error.message);return;}
    setMessage('聯絡資訊已儲存。');
  }
  async function uploadHeroImages(fileList){
    const files=Array.from(fileList||[]);if(!files.length)return;
    setBusy(true);setMessage('首頁照片上傳中…');const urls=[];
    for(const file of files){
      if(!file.type.startsWith('image/')){setMessage('請只選擇圖片檔案。');setBusy(false);return;}
      const safeName=file.name.toLowerCase().replace(/[^a-z0-9._-]/g,'-');
      const path=session.user.id+'/'+Date.now()+'-hero-'+Math.random().toString(36).slice(2,7)+'-'+safeName;
      const {error}=await supabase.storage.from('portfolio-images').upload(path,file,{cacheControl:'31536000',upsert:false});
      if(error){setMessage('首頁照片上傳失敗：'+error.message);setBusy(false);return;}
      urls.push(supabase.storage.from('portfolio-images').getPublicUrl(path).data.publicUrl);
    }
    setHeroForm(v=>[...v,...urls]);setBusy(false);setMessage('已新增 '+urls.length+' 張首頁照片，請儲存設定。');
  }
  function moveHeroImage(index,direction){setHeroForm(v=>{const next=[...v];const target=index+direction;if(target<0||target>=next.length)return v;[next[index],next[target]]=[next[target],next[index]];return next;});}
  async function saveHeroImages(e){
    e.preventDefault();setHeroSaving(true);setMessage('');
    const {error}=await supabase.from('site_settings').upsert({id:1,...contactForm,hero_images:heroForm,updated_at:new Date().toISOString()});
    setHeroSaving(false);if(error){setMessage('儲存首頁輪播失敗：'+error.message);return;}setMessage('首頁輪播照片已儲存。');
  }
  async function saveProfile(e){
    e.preventDefault();setProfileSaving(true);setMessage('');
    const {error}=await supabase.from('site_settings').upsert({id:1,...contactForm,...profileForm,updated_at:new Date().toISOString()});
    setProfileSaving(false);
    if(error){setMessage('儲存個人介紹失敗：'+error.message);return;}
    setMessage('個人介紹、專業技能、設計理念與工作經歷已儲存。');
  }
  async function uploadProfilePhoto(file){
    if(!file)return;
    if(!file.type.startsWith('image/')){setMessage('請選擇圖片檔案。');return;}
    setBusy(true);setMessage('個人照片上傳中…');
    const safeName=file.name.toLowerCase().replace(/[^a-z0-9._-]/g,'-');
    const path=session.user.id+'/'+Date.now()+'-profile-'+safeName;
    const {error}=await supabase.storage.from('portfolio-images').upload(path,file,{cacheControl:'31536000',upsert:false});
    if(error){setMessage('照片上傳失敗：'+error.message);setBusy(false);return;}
    const {data}=supabase.storage.from('portfolio-images').getPublicUrl(path);
    setProfileForm(v=>({...v,profile_photo:data.publicUrl}));setBusy(false);setMessage('個人照片已上傳，請記得儲存個人介紹。');
  }
  function addExperience(){setProfileForm(v=>({...v,experience:[...v.experience,{period:'',company:'',company_en:'',role:'',role_en:'',description:'',description_en:''}]}));}
  function addSkill(){setProfileForm(v=>({...v,professional_skills:[...v.professional_skills,{name_zh:'',name_en:'',category_zh:'',category_en:''}]}));}
  function updateSkill(index,key,value){setProfileForm(v=>({...v,professional_skills:v.professional_skills.map((item,i)=>i===index?{...item,[key]:value}:item)}));}
  function removeSkill(index){setProfileForm(v=>({...v,professional_skills:v.professional_skills.filter((_,i)=>i!==index)}));}
  function addSoftwareTool(){setProfileForm(v=>({...v,software_tools:[...v.software_tools,{name:'',category_zh:'',category_en:''}]}));}
  function updateSoftwareTool(index,key,value){setProfileForm(v=>({...v,software_tools:v.software_tools.map((item,i)=>i===index?{...item,[key]:value}:item)}));}
  function removeSoftwareTool(index){setProfileForm(v=>({...v,software_tools:v.software_tools.filter((_,i)=>i!==index)}));}
  function updateExperience(index,key,value){setProfileForm(v=>({...v,experience:v.experience.map((item,i)=>i===index?{...item,[key]:value}:item)}));}
  function removeExperience(index){setProfileForm(v=>({...v,experience:v.experience.filter((_,i)=>i!==index)}));}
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
      <div className="admin-heading"><div><span className="eyebrow">CONTENT MANAGEMENT</span><h1>作品管理</h1><p>管理建築設計、室內設計、3D 渲染與攝影作品。</p></div><button className="primary" onClick={newProject}>＋ 新增作品</button></div>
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
      <form className="editor hero-editor" onSubmit={saveHeroImages}>
        <div className="editor-title"><h2>首頁主視覺輪播</h2><span className="settings-hint">每張照片自動切換間隔 3 秒</span></div>
        <div className="upload-section"><h3>新增首頁照片</h3><p>可一次選取多張圖片。建議使用橫式高解析度建築、室內或攝影作品，照片會依序輪播。</p><input type="file" accept="image/*" multiple onChange={e=>uploadHeroImages(e.target.files)}/></div>
        <div className="hero-admin-list">{heroForm.length===0?<p className="hero-empty">尚未設定首頁輪播照片；目前首頁會暫時使用第一件已公開作品的封面。</p>:heroForm.map((url,i)=><div className="hero-admin-item" key={url+i}><img src={url} alt={`首頁照片 ${i+1}`}/><div><strong>照片 {String(i+1).padStart(2,'0')}</strong><span>{i===0?'首頁第一張':''}</span></div><button type="button" className="text-button" disabled={i===0} onClick={()=>moveHeroImage(i,-1)}>↑</button><button type="button" className="text-button" disabled={i===heroForm.length-1} onClick={()=>moveHeroImage(i,1)}>↓</button><button type="button" className="text-button danger" onClick={()=>setHeroForm(v=>v.filter((_,n)=>n!==i))}>移除</button></div>)}</div>
        <div className="editor-actions"><button className="primary" disabled={heroSaving||busy}>{heroSaving?'儲存中…':'儲存首頁輪播'}</button></div>
      </form>
      <form className="editor profile-editor" onSubmit={saveProfile}>
        <div className="editor-title"><h2>個人介紹與工作經歷</h2><span className="settings-hint">顯示於首頁 About 區塊</span></div>
        <div className="upload-section"><h3>個人照片</h3><p>建議使用清晰、自然的個人形象照；照片會以原比例適度裁切顯示。</p><input type="file" accept="image/*" onChange={e=>uploadProfilePhoto(e.target.files?.[0])}/>{profileForm.profile_photo&&<div className="preview-wrap"><img className="profile-admin-preview" src={profileForm.profile_photo} alt="個人照片預覽"/><button type="button" className="text-button" onClick={()=>setProfileForm(v=>({...v,profile_photo:''}))}>移除照片</button></div>}</div>
        <div className="form-grid"><label className="wide">個人介紹（中文）<textarea rows="4" value={profileForm.bio_zh} onChange={e=>setProfileForm(v=>({...v,bio_zh:e.target.value}))} placeholder="介紹你的設計背景、理念與關注方向。"/></label><label className="wide">About (English)<textarea rows="4" value={profileForm.bio_en} onChange={e=>setProfileForm(v=>({...v,bio_en:e.target.value}))}/></label></div>
        <div className="skills-admin-head"><div><h3>專業技能</h3><p>請填寫實際熟悉或具備經驗的技能；可依設計、視覺表現等領域分類。</p></div><button type="button" className="secondary" onClick={addSkill}>＋ 新增技能</button></div>{profileForm.professional_skills.map((skill,i)=><div className="skill-editor" key={i}><div className="experience-editor-head"><strong>技能 {i+1}</strong><button type="button" className="text-button danger" onClick={()=>removeSkill(i)}>刪除此技能</button></div><div className="form-grid"><label>技能名稱（中文）<input value={skill.name_zh||''} onChange={e=>updateSkill(i,'name_zh',e.target.value)} placeholder="例如：空間規劃"/></label><label>Skill (English)<input value={skill.name_en||''} onChange={e=>updateSkill(i,'name_en',e.target.value)} placeholder="e.g. Spatial Planning"/></label><label>領域分類（中文）<input value={skill.category_zh||''} onChange={e=>updateSkill(i,'category_zh',e.target.value)} placeholder="例如：設計與規劃"/></label><label>Category (English)<input value={skill.category_en||''} onChange={e=>updateSkill(i,'category_en',e.target.value)} placeholder="e.g. Design & Planning"/></label></div></div>)}<div className="skills-admin-head"><div><h3>繪圖軟體</h3><p>新增你實際使用或熟悉的繪圖、建模、渲染與影像處理軟體。</p></div><button type="button" className="secondary" onClick={addSoftwareTool}>＋ 新增軟體</button></div>{profileForm.software_tools.map((tool,i)=><div className="software-editor" key={i}><div className="form-grid"><label>軟體分類（中文）<input value={tool.category_zh||''} onChange={e=>updateSoftwareTool(i,'category_zh',e.target.value)} placeholder="例如：CAD 工程繪圖"/></label><label>Category (English)<input value={tool.category_en||''} onChange={e=>updateSoftwareTool(i,'category_en',e.target.value)} placeholder="e.g. CAD Drafting"/></label><label className="wide">軟體名稱 Software<input value={tool.name||''} onChange={e=>updateSoftwareTool(i,'name',e.target.value)} placeholder="例如：AutoCAD"/></label></div><button type="button" className="text-button danger" onClick={()=>removeSoftwareTool(i)}>移除此軟體</button></div>)}<div className="skills-admin-head"><div><h3>設計理念</h3><p>說明你如何思考空間、材料、比例與光線。</p></div></div><div className="form-grid"><label className="wide">設計理念（中文）<textarea rows="4" value={profileForm.philosophy_zh} onChange={e=>setProfileForm(v=>({...v,philosophy_zh:e.target.value}))} placeholder="例如：從人的使用需求出發，透過材料、比例與光線的安排，建立具有層次且貼近日常的空間。"/></label><label className="wide">Design Philosophy (English)<textarea rows="4" value={profileForm.philosophy_en} onChange={e=>setProfileForm(v=>({...v,philosophy_en:e.target.value}))} placeholder="Describe your approach to space, material, proportion and light."/></label></div><div className="experience-admin-head"><div><h3>工作經歷</h3><p>可依時間順序新增任職經歷，年份可填「2023–2025」或「2025–至今」。</p></div><button type="button" className="secondary" onClick={addExperience}>＋ 新增經歷</button></div>
        {profileForm.experience.map((item,i)=><div className="experience-editor" key={i}><div className="experience-editor-head"><strong>經歷 {i+1}</strong><button type="button" className="text-button danger" onClick={()=>removeExperience(i)}>刪除此筆</button></div><div className="form-grid"><label>任職期間<input value={item.period||''} onChange={e=>updateExperience(i,'period',e.target.value)} placeholder="2024–至今"/></label><label>公司／事務所名稱<input value={item.company||''} onChange={e=>updateExperience(i,'company',e.target.value)}/></label><label>職稱／職務<input value={item.role||''} onChange={e=>updateExperience(i,'role',e.target.value)}/></label><label>Company (English)<input value={item.company_en||''} onChange={e=>updateExperience(i,'company_en',e.target.value)}/></label><label>Role (English)<input value={item.role_en||''} onChange={e=>updateExperience(i,'role_en',e.target.value)}/></label><label className="wide">工作內容簡述<textarea rows="3" value={item.description||''} onChange={e=>updateExperience(i,'description',e.target.value)}/></label><label className="wide">Description (English)<textarea rows="3" value={item.description_en||''} onChange={e=>updateExperience(i,'description_en',e.target.value)}/></label></div></div>)}
        <div className="editor-actions"><button className="primary" disabled={profileSaving||busy}>{profileSaving?'儲存中…':'儲存個人介紹與經歷'}</button></div>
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
          <label>作品分類<select value={form.category} onChange={e=>change('category',e.target.value)}><option value="architecture">建築設計 Architecture</option><option value="interior">室內設計 Interior Design</option><option value="visualization">3D 渲染 3D Visualization</option><option value="photography">攝影作品 Photography</option></select></label>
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

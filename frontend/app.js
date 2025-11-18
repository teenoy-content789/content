// app.js - Frontend UI logic (Tailwind static) with local fallback
const scenes = [...Array(20)].map((_,i)=>["Studio clean white","Cafe cozy","Outdoor market","Bedroom lifestyle","Luxury hotel","Office modern","Beach golden hour","Night city","Minimalist room","Park morning","Urban street","Rooftop sunset","Shopping mall","Traditional market","Botanical garden","Kitchen home","Gym active","School campus","Library calm","Spa relaxing"][i%20]);
const styles = ["High contrast editorial","Soft pastel lifestyle","Moody cinematic","Flat lay e-commerce","Bright commercial","Vintage film","Bold colorpop","Luxury glossy","Minimal clean","Natural documentary"];
const personProfiles = ["Thai female, mid-20s, long hair","Thai male, 30s, short hair","Asian female, 20s, model look","Couple (thai), casual","Elderly woman, kind smile","Child, playful"];
const contentStyles = ["Emotional story","Direct response","Social proof","Informative","Playful/Short","Luxury tone"];
const imageStyles = ["Studio product","Lifestyle cafe","Outdoor natural","Luxury editorial","Minimal clean","Urban street","Flat lay","Family scene","Close-up detail"];
const videoTones = ["Energetic","Emotional","Trustworthy","Playful","Luxury"];
const voiceStyles = ["Friendly female","Deep male","Energetic host","Calm narrator","ASMR soft","Excited influencer"];

const FB_TEMPLATES = [
  "{title} — เริ่มด้วยประโยคชวนให้รู้สึก: เหมาะสำหรับคนที่ต้องการ{features} อ่านต่อเพื่อรับข้อเสนอพิเศษ! ราคาเพียง {price} บาท.",
  "ท้าให้ลอง {title} ที่ช่วยให้{features} ในชีวิตประจำวันของคุณ ง่ายและคุ้มค่า — สั่งเลยวันนี้ รับส่วนลดพิเศษ.",
  "รีวิวจริงจากลูกค้า: 'ฉันชอบ {title} เพราะ {features} ' — ถ้าคุณต้องการผลลัพธ์แบบนี้ สั่งซื้อเลย!",
  "อยากมีชีวิตที่สะดวกขึ้น? {title} ช่วยให้คุณ{features} ได้ในทันที สัมผัสประสบการณ์ใหม่วันนี้ที่ราคา {price} บาท."
];
const TIK_TEMPLATES = [
  "รีวิวเร็ว: {title} ทำให้{features} ดูเลย! Hook -> Demo -> CTA",
  "Challenge: เปลี่ยนก่อน/หลังด้วย {title} ใน 15 วิ แล้วบอกเพื่อนว่าคุณลองแล้ว",
  "สั้นๆ ได้ผล: ปัญหา -> แก้ด้วย {title} -> ผลลัพธ์ทันที -> สั่งเลย"
];
const SHOPEE_TEMPLATES = [
  "{title} ราคาพิเศษ {price} บาท ส่งฟรี! คุณสมบัติ: {features}. รีบสั่งก่อนสินค้าหมด",
  "{title} ของแท้ ราคาคุ้มค่า พร้อมโปรโมชั่นพิเศษใน Shopee เท่านั้น ลองเลย"
];

function el(id){ return document.getElementById(id); }
function populate(){ 
  const scene = el('scene'), style = el('style'), pp = el('person-profile');
  scenes.forEach(s=> { let o=document.createElement('option'); o.value=s; o.textContent=s; scene.appendChild(o); });
  styles.forEach(s=> { let o=document.createElement('option'); o.value=s; o.textContent=s; style.appendChild(o); });
  personProfiles.forEach(s=> { let o=document.createElement('option'); o.value=s; o.textContent=s; pp.appendChild(o); });

  contentStyles.forEach(s=> { let o=document.createElement('option'); o.value=s; o.textContent=s; el('content-style').appendChild(o); });
  imageStyles.forEach(s=> { let o=document.createElement('option'); o.value=s; o.textContent=s; el('image-style').appendChild(o); el('img2img-style').appendChild(o.cloneNode(true)); });
  videoTones.forEach(s=> { let o=document.createElement('option'); o.value=s; o.textContent=s; el('video-tone').appendChild(o); });
  voiceStyles.forEach(s=> { let o=document.createElement('option'); let n=document.createElement('option'); o.value=s; o.textContent=s; el('voice-style').appendChild(o); });
  // tabs
  document.querySelectorAll('.tab').forEach(b=> b.addEventListener('click', ()=> {
    document.querySelectorAll('.tab').forEach(t=>{ t.classList.remove('bg-slate-800'); t.classList.add('bg-white'); t.classList.remove('text-white'); t.classList.add('text-slate-900'); });
    b.classList.add('bg-slate-800'); b.classList.remove('bg-white'); b.classList.add('text-white');
    document.querySelectorAll('.tab-content').forEach(tc=>tc.classList.add('hidden'));
    document.getElementById(b.dataset.tab).classList.remove('hidden');
  }));

  el('images').addEventListener('change', (ev)=> {
    const thumbs = el('thumbs'); thumbs.innerHTML='';
    Array.from(ev.target.files).forEach((file, idx)=> {
      const url = URL.createObjectURL(file);
      const d = document.createElement('div'); d.className='w-24 h-24 rounded overflow-hidden border flex items-center justify-center';
      const img = document.createElement('img'); img.src=url; img.className='w-full h-full object-cover';
      d.appendChild(img); thumbs.appendChild(d);
    });
    renderRefSelect();
  });
}

let uploadedFiles = [];
function renderRefSelect(){
  const container = el('ref-select'); container.innerHTML='';
  const files = el('images').files;
  if(!files || files.length===0){ container.innerHTML='<div class="text-sm text-gray-500">ไม่มีรูปอ้างอิง</div>'; return; }
  Array.from(files).forEach((f, i)=> {
    const d = document.createElement('div'); d.className='w-24 h-24 rounded overflow-hidden border cursor-pointer';
    const url = URL.createObjectURL(f);
    const img = document.createElement('img'); img.src=url; img.className='w-full h-full object-cover'; d.appendChild(img);
    d.onclick = ()=> {
      if(uploadedFiles.includes(i)) uploadedFiles = uploadedFiles.filter(x=>x!==i);
      else uploadedFiles.push(i);
      d.style.border = uploadedFiles.includes(i) ? '3px solid #065f46' : '1px solid #e6e9ef';
    };
    container.appendChild(d);
  });
}

function readProduct(){
  return {
    title: el('title').value,
    sku: el('sku').value,
    price: el('price').value,
    tags: el('tags').value,
    description: el('description').value,
    features: el('features').value
  };
}

function genVariantsFromTemplates(templates, ctx, n=6){
  const out=[];
  for(let i=0;i<n;i++){
    let t = templates[Math.floor(Math.random()*templates.length)];
    t = t.replace('{title}', ctx.title || 'สินค้า').replace('{price}', ctx.price || '').replace('{features}', ctx.features || '');
    if(Math.random()<0.5) t = '✨ '+t;
    out.push(t + ' #' + (ctx.tags?ctx.tags.split(',')[0]:'โปรโมชัน'));
  }
  return out;
}

async function generateContent(platform='facebook'){
  const product = readProduct();
  const templates = platform==='facebook'?FB_TEMPLATES:(platform==='tiktok'?TIK_TEMPLATES:SHOPEE_TEMPLATES);
  // if backend configured, call API; else local fallback
  const backend = el('backend-url').value || (window.APP_CONFIG && window.APP_CONFIG.backend_base);
  if(backend){
    const form = new FormData();
    form.append('product', JSON.stringify(product));
    form.append('scene', el('scene').value);
    form.append('style', el('style').value);
    form.append('person_profile', el('person-profile').value);
    const files = el('images').files;
    if(files && files.length>0){
      for(let i=0;i<files.length;i++) form.append('image_'+i, files[i], files[i].name);
    }
    try{
      const res = await fetch(backend + '/generate_all', {method:'POST', body: form});
      if(!res.ok) throw new Error('Status '+res.status);
      const data = await res.json();
      return data;
    }catch(e){
      console.log('Backend call failed', e);
      return {error: e.message};
    }
  }else{
    // local fallback generate 6 variants
    return { fb_captions: genVariantsFromTemplates(FB_TEMPLATES, product, 6), tiktok_captions: genVariantsFromTemplates(TIK_TEMPLATES, product, 6), shopee_captions: genVariantsFromTemplates(SHOPEE_TEMPLATES, product, 6), hashtags: ['#โปรโมชัน','#ของดี'] };
  }
}

document.addEventListener('DOMContentLoaded', ()=>{
  populate();
  // attach handlers
  document.getElementById('gen-content').addEventListener('click', async ()=> {
    const p = document.getElementById('platform').value;
    const data = await generateContent(p);
    const cont = document.getElementById('content-results'); cont.innerHTML='';
    if(data.error){ cont.textContent = 'Error: '+data.error; return; }
    const arr = p==='facebook'?data.fb_captions:(p==='tiktok'?data.tiktok_captions:data.shopee_captions);
    arr.forEach(a=>{ const d=document.createElement('div'); d.className='panel small p-3'; d.textContent = a; cont.appendChild(d); });
  });

  document.getElementById('gen-content-random').addEventListener('click', ()=> document.getElementById('gen-content').click());

  document.getElementById('gen-media').addEventListener('click', ()=> {
    const cont = document.getElementById('media-results'); cont.innerHTML='';
    for(let i=0;i<6;i++){ const d=document.createElement('div'); d.className='panel small p-3'; d.textContent = 'Image style: '+document.getElementById('image-style').value + ' / Audio: '+document.getElementById('audio-length').value+'s'; cont.appendChild(d); }
  });

  document.getElementById('gen-video').addEventListener('click', ()=> {
    const ctx = { scene: document.getElementById('scene').value, style: document.getElementById('style').value, person_profile: document.getElementById('person-profile').value, title: document.getElementById('title').value || 'สินค้า' };
    const prompt = buildAISeq(ctx);
    document.getElementById('video-result').textContent = prompt;
  });

  document.getElementById('gen-voice').addEventListener('click', ()=> {
    const cont = document.getElementById('voice-results'); cont.innerHTML='';
    for(let i=0;i<6;i++){ const d=document.createElement('div'); d.className='panel small p-3'; d.textContent = document.getElementById('voice-style').value + ' script for ' + (document.getElementById('title').value || 'สินค้า'); cont.appendChild(d); }
  });

  document.getElementById('gen-img2img').addEventListener('click', ()=> {
    const n = 9; const cont = document.getElementById('img2img-results'); cont.innerHTML='';
    for(let i=0;i<n;i++){ const b=document.createElement('div'); b.className='rounded bg-gray-100 h-28 flex items-center justify-center'; b.textContent='Generated image '+(i+1); cont.appendChild(b); }
  });

  document.getElementById('generate-all').addEventListener('click', async ()=> {
    const consoleEl = document.getElementById('console'); consoleEl.textContent = 'Starting...';
    const backend = document.getElementById('backend-url').value || (window.APP_CONFIG && window.APP_CONFIG.backend_base);
    const form = new FormData();
    const product = readProduct();
    form.append('product', JSON.stringify(product));
    form.append('scene', document.getElementById('scene').value);
    form.append('style', document.getElementById('style').value);
    form.append('person_profile', document.getElementById('person-profile').value);
    const files = document.getElementById('images').files;
    if(files && files.length>0){ for(let i=0;i<files.length;i++) form.append('image_'+i, files[i], files[i].name); }
    if(!backend){ consoleEl.textContent='No backend configured — running local fallback.'; const data = await generateContent('facebook'); document.getElementById('content-results').innerHTML=''; data.fb_captions.forEach(c=>{ const d=document.createElement('div'); d.className='panel small p-3'; d.textContent=c; document.getElementById('content-results').appendChild(d); }); document.getElementById('img2img-results').innerHTML=''; for(let i=0;i<9;i++){ const b=document.createElement('div'); b.className='rounded bg-gray-100 h-28 flex items-center justify-center'; b.textContent='[Local] Img '+(i+1); document.getElementById('img2img-results').appendChild(b);} consoleEl.textContent='Done (local).'; return; }
    try{
      const res = await fetch(backend + '/generate_all', { method: 'POST', body: form });
      if(!res.ok) throw new Error('Status '+res.status);
      const data = await res.json();
      consoleEl.textContent='Backend returned results.';
      // populate content
      if(data.fb_captions){ document.getElementById('content-results').innerHTML=''; data.fb_captions.forEach(c=>{ const d=document.createElement('div'); d.className='panel small p-3'; d.textContent=c; document.getElementById('content-results').appendChild(d); }); }
      if(data.images){ document.getElementById('img2img-results').innerHTML=''; data.images.forEach(u=>{ const img=document.createElement('img'); img.src=u; img.className='w-full h-full object-cover'; const box=document.createElement('div'); box.className='rounded overflow-hidden'; box.style.height='128px'; box.appendChild(img); document.getElementById('img2img-results').appendChild(box); }); }
      if(data.ai_video_prompt) document.getElementById('video-result').textContent = data.ai_video_prompt;
      // store last result for download
      window.lastResult = data;
    }catch(e){
      consoleEl.textContent = 'Error calling backend: '+e.message;
    }
  });

  document.getElementById('download-json').addEventListener('click', ()=> {
    const data = window.lastResult || { message: 'no results; generate first' };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'creative_ads_result.json'; a.click(); URL.revokeObjectURL(url);
  });
});

function buildAISeq(ctx){
  const faceLock = 'ล็อคหน้าพร็อพ: ให้เป็นหน้าคนเดียวกันทั้ง 5 ซีน (same face 100%), แสดงอารมณ์เปลี่ยนเล็กน้อยตามเนื้อเรื่อง, แสงและผิวสม่ำเสมอ';
  let scenes=[];
  for(let i=1;i<=5;i++) scenes.push(`Scene ${i} (12s): ${ctx.scene} สไตล์ ${ctx.style}. ให้ ${ctx.person_profile} ถือสินค้า ${ctx.title} ชูขึ้นสู่กล้อง โฟกัสที่โลโก้และการใช้งานของสินค้า. ถ่ายแบบ photo-realistic. ${faceLock}`);
  return scenes.join('\n\n');
}
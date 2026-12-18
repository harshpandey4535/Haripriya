/* Haripriya public content, supplied by Supabase when configured.
 * All database-provided strings are escaped before they enter HTML. */
(() => {
  'use strict';
  const cfg = window.HARIPRIYA_CONFIG || {};
  const connected = Boolean(cfg.supabaseUrl && cfg.supabaseKey && window.supabase?.createClient);
  const db = connected ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey) : null;
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const img = (v) => { try {const u=new URL(String(v),location.href);return (u.protocol==='https:' || (u.protocol==='http:' && u.hostname==='localhost')) ? esc(u.href) : '';} catch{return '';} };
  const fallbackImg='https://images.pexels.com/photos/12171800/pexels-photo-12171800.jpeg?auto=compress&cs=tinysrgb&w=1200';
  const imageUrl = v => img(v)||img(fallbackImg);
  function message(container, text, isError=false){if(!container)return;const p=document.createElement('p');p.className=isError?'cms-warning':'cms-empty';p.textContent=text;container.replaceChildren(p)}
  function loadingStatus(container){if(container)container.innerHTML='<p class="cms-loading" role="status">Loading content…</p>'}
  async function fetchRecords(table, query){let q=db.from(table).select('*');if(query)q=query(q);const {data,error}=await q;if(error)throw error;return data||[]}
  const card = (p,small=false) => `<a href="project.html?slug=${encodeURIComponent(p.slug)}" class="${small?'project-card':'portfolio-card'}">${small ?
    `<img src="${imageUrl(p.cover_image_url)}" alt="${esc(p.title)}"><div class="project-meta"><span>${esc(p.category)}</span><strong>${esc(p.title)}</strong><b>↗</b></div>`:
    `<div class="portfolio-image"><img src="${imageUrl(p.cover_image_url)}" loading="lazy" alt="${esc(p.title)}"><span>PROJECT</span></div><div class="portfolio-info"><small>${esc(p.category)}</small><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><div><span>${esc(p.location)}</span><span>${esc(p.area)}</span></div></div>`}</a>`;
  async function loadProjects(){
    const page=document.getElementById('publicProjects');const home=document.querySelector('.projects-section .project-grid');
    if(!page&&!home)return;if(!connected)return;
    try {
      const data=await fetchRecords('projects',q=>q.eq('is_published',true).order('display_order',{ascending:true}).order('created_at',{ascending:false}));
      if(page){if(!data.length)message(page,'Our team is preparing the project portfolio. Please check back soon.');else page.innerHTML=data.map(p=>card(p)).join('')}
      if(home){if(!data.length)message(home,'Completed projects will appear here as they are published.');else home.innerHTML=data.slice(0,3).map((p,i)=>{
        const cls=i===0?'project-card project-large':'project-card';
        return card(p,true).replace('class="project-card"',`class="${cls}"`);
      }).join('')}
      for(const el of document.querySelectorAll('.projects-section .demo-caption, .portfolio-grid + .demo-caption'))el.hidden=true;
    }catch(e){console.warn('Projects could not be loaded:',e);if(page)message(page,'Projects are temporarily unavailable.',true)}
  }
  async function loadGallery(){
    const full=document.getElementById('galleryGrid');const home=document.getElementById('homeGallery');
    if(!full&&!home)return;if(!connected){if(full)message(full,'Gallery photographs will appear here once the site is connected and projects are published.');if(home)home.closest('section').hidden=true;return}
    try {
      let data=await fetchRecords('gallery_images',q=>q.eq('is_published',true).order('display_order',{ascending:true}).order('created_at',{ascending:false}));
      const markup = (g) => `<button class="gallery-tile" type="button" data-image="${imageUrl(g.image_url)}" data-alt="${esc(g.alt_text||g.category)}" aria-label="View ${esc(g.alt_text||g.category)}"><img loading="lazy" src="${imageUrl(g.image_url)}" alt="${esc(g.alt_text||g.category)}"><span>${esc(g.category)}</span></button>`;
      if(full){
        if(!data.length)message(full,'The gallery is being prepared. Check back for completed project photographs.');
        else {full.innerHTML=data.map(markup).join('');const categories=[...new Set(data.map(x=>x.category))];const filter=document.getElementById('galleryFilters');filter.innerHTML=['All',...categories].map((c,i)=>`<button type="button" data-filter="${esc(c)}" class="${i===0?'active':''}">${esc(c)}</button>`).join('');filter.addEventListener('click',e=>{const b=e.target.closest('button[data-filter]');if(!b)return;filter.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));full.innerHTML=data.filter(x=>b.dataset.filter==='All'||x.category===b.dataset.filter).map(markup).join('')})}
      }
      if(home){if(!data.length)home.closest('section').hidden=true;else home.innerHTML=data.slice(0,3).map(markup).join('')}
    }catch(e){console.warn('Gallery error:',e);if(full)message(full,'Gallery is temporarily unavailable.',true)}
  }
  function lightbox(){
    const dialog=document.getElementById('galleryLightbox');if(!dialog)return;
    document.addEventListener('click',e=>{const tile=e.target.closest('.gallery-tile');if(!tile)return;const photo=dialog.querySelector('img');photo.src=tile.dataset.image;photo.alt=tile.dataset.alt;dialog.querySelector('.gallery-lightbox-caption').textContent=tile.dataset.alt;dialog.showModal()});
    dialog.querySelector('.gallery-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  }
  function stars(r){return '★'.repeat(Number(r))+'☆'.repeat(5-Number(r))}
  async function loadReviews(){
    const grid=document.getElementById('reviewCards');const home=document.getElementById('homeReview');
    if(!grid&&!home)return;if(!connected){if(grid)message(grid,'Approved customer reviews will appear here when the website is connected.');return}
    try{
      const data=await fetchRecords('customer_reviews',q=>q.eq('status','approved').order('created_at',{ascending:false}));
      if(grid){if(!data.length)message(grid,'We have not published any reviews yet.');else grid.innerHTML=data.map(x=>`<article class="review-card"><div class="review-stars" aria-label="${x.rating} out of 5 stars">${stars(x.rating)}</div><blockquote>${esc(x.review_text)}</blockquote><strong>${esc(x.customer_name)}</strong><small>${esc(x.company_name)}</small></article>`).join('')}
      if(home){const picked=data.find(x=>x.is_featured)||data[0];if(!picked){home.closest('.quote-section').hidden=true;return;}home.innerHTML=`<span class="quote-mark">“</span><div><span class="eyebrow">WHAT OUR CUSTOMERS SAY</span><blockquote>“${esc(picked.review_text)}”</blockquote><span class="quote-author">${esc(picked.customer_name)}${picked.company_name?' · '+esc(picked.company_name):''} · ${stars(picked.rating)}</span><p><a class="text-link" href="reviews.html">Read more reviews ↗</a></p></div>`}
    }catch(e){console.warn('Reviews error:',e);if(grid)message(grid,'Reviews are temporarily unavailable.',true)}
  }
  function setupReviewForm(){const form=document.getElementById('reviewForm');if(!form)return;form.addEventListener('submit',async e=>{
    e.preventDefault();const status=form.querySelector('[role=status]');if(!connected){status.textContent='Reviews cannot be submitted until the website database is configured.';return;}
    const fd=new FormData(form);if(fd.get('website')){status.textContent='Thank you. Your review has been received.';form.reset();return;}
    const btn=form.querySelector('button[type=submit]');btn.disabled=true;status.textContent='Submitting review…';
    try{
      const {error}=await db.from('customer_reviews').insert({customer_name:String(fd.get('name')||'').trim().slice(0,100),company_name:String(fd.get('company')||'').trim().slice(0,100),rating:Number(fd.get('rating')),review_text:String(fd.get('review')||'').trim().slice(0,1200),consent:fd.get('consent')==='on',status:'pending',is_featured:false});
      if(error)throw error;status.textContent='Thank you! Your review was submitted for approval.';form.reset();
    }catch(e){console.error(e);status.textContent='Could not submit your review. Please try again.'}finally{btn.disabled=false}
  })}
  function setupEnquiry(){const form=document.getElementById('enquiryForm');if(!form)return;form.addEventListener('submit',async e=>{
    e.preventDefault();const status=form.querySelector('.form-success');if(!connected){status.textContent='The enquiry form will become available once the site is connected to the database.';return;}
    const fd=new FormData(form);if(fd.get('website')){status.textContent='Thank you. Your enquiry has been received.';form.reset();return;}
    const btn=form.querySelector('button[type=submit]');btn.disabled=true;status.textContent='Sending your enquiry…';
    try{
      const {error}=await db.from('project_enquiries').insert({full_name:String(fd.get('name')||'').trim().slice(0,120),company_name:String(fd.get('company')||'').trim().slice(0,120),email:String(fd.get('email')||'').trim().slice(0,250),phone:String(fd.get('phone')||'').trim().slice(0,40),project_type:String(fd.get('project')||'').slice(0,100),project_location:String(fd.get('location')||'').slice(0,150),message:String(fd.get('message')||'').trim().slice(0,3000),handled:false});
      if(error)throw error;form.reset();status.textContent='Thank you! Your enquiry has been sent to our team.';
    }catch(error){console.error(error);status.textContent='We could not send the enquiry right now. Please contact us by phone or email.'}finally{btn.disabled=false}
  })}
  async function loadDetail(){const container=document.getElementById('projectDetail');if(!container)return;if(!connected){message(container,'Project details are available when the site is connected.');return}
    const slug=new URLSearchParams(location.search).get('slug')||'';
    if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)){message(container,'Project not found.',true);return}
    loadingStatus(container);
    try{
      const {data:project,error}=await db.from('projects').select('*').eq('slug',slug).eq('is_published',true).single();if(error||!project){message(container,'Project not found.',true);return}
      const photos=await fetchRecords('gallery_images',q=>q.eq('project_id',project.id).eq('is_published',true).order('display_order',{ascending:true}));
      document.title=`${project.title} | Hari Priya Engineering Works`;
      container.innerHTML=`<div class="project-detail-head"><span class="eyebrow">${esc(project.category)}</span><h1>${esc(project.title)}</h1><p>${esc(project.summary)}</p><div class="project-detail-facts"><span><strong>Location</strong>${esc(project.location||'Not specified')}</span><span><strong>Area</strong>${esc(project.area||'Not specified')}</span><span><strong>Year</strong>${esc(project.completion_year||'Not specified')}</span></div></div><img class="project-detail-cover" alt="${esc(project.title)}" src="${imageUrl(project.cover_image_url)}"><div class="project-detail-story"><h2>Project overview</h2><p>${esc(project.description||project.summary).replace(/\n/g,'<br>')}</p></div>${photos.length?`<div class="project-detail-images"><h2>Project gallery</h2><div class="gallery-grid">${photos.map(x=>`<button type="button" class="gallery-tile" data-image="${imageUrl(x.image_url)}" data-alt="${esc(x.alt_text||project.title)}"><img src="${imageUrl(x.image_url)}" loading="lazy" alt="${esc(x.alt_text||project.title)}"></button>`).join('')}</div></div>`:''}`;
    }catch(e){console.warn(e);message(container,'Unable to load this project.',true)}
  }
  document.addEventListener('DOMContentLoaded',()=>{
    loadProjects();loadGallery();loadReviews();loadDetail();lightbox();setupReviewForm();setupEnquiry();
  });
})();

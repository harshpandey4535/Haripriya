/* Admin client. Access control is enforced by Supabase Row-Level Security.
   Merely opening this HTML file NEVER grants access to project data. */
(() => {
  'use strict';
  const cfg=window.HARIPRIYA_CONFIG||{};
  const ready=!!(cfg.supabaseUrl&&cfg.supabaseKey&&window.supabase?.createClient);
  const db=ready?window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseKey):null;
  const $=id=>document.getElementById(id);
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const url=v=>{try{const u=new URL(String(v),location.href);return u.protocol==='https:'?esc(u.href):''}catch{return ''}};
  const humanDate=s=>s?new Date(s).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):'';
  const slugify=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'').slice(0,100);
  const state={user:null,projects:[],gallery:[],reviews:[],enquiries:[],panel:'overview'};
  const allowedMime=['image/jpeg','image/png','image/webp','image/avif'];
  const staticNotice=$('adminNotice');let noticeTimer;
  function note(text,type='info'){
    clearTimeout(noticeTimer);staticNotice.hidden=false;staticNotice.textContent=text;staticNotice.dataset.state=type;
    window.scrollTo({top:0,behavior:'smooth'});noticeTimer=setTimeout(()=>{staticNotice.hidden=true},6500);
  }
  function setBusy(button,busy){button.disabled=busy;if(busy){button.dataset.previousText=button.textContent;button.textContent='Working…'}else if(button.dataset.previousText){button.textContent=button.dataset.previousText;delete button.dataset.previousText}}
  function showLogin(message=''){
    $('adminLogin').hidden=false;$('adminApp').hidden=true;$('loginMessage').textContent=message;
  }
  function showApp(){
    $('adminLogin').hidden=true;$('adminApp').hidden=false;$('adminEmail').textContent=state.user.email;
    showPanel('overview');
  }
  function showPanel(panel){
    if(!['overview','projects','gallery','reviews','enquiries'].includes(panel))return;
    state.panel=panel;
    document.querySelectorAll('[data-panel-content]').forEach(el=>el.hidden=el.dataset.panelContent!==panel);
    document.querySelectorAll('#adminNav button').forEach(el=>el.classList.toggle('active',el.dataset.panel===panel));
    $('panelTitle').textContent={overview:'Overview',projects:'Projects',gallery:'Image gallery',reviews:'Customer reviews',enquiries:'Enquiries'}[panel];
  }
  async function getTable(table){const {data,error}=await db.from(table).select('*').order('created_at',{ascending:false});if(error)throw error;return data||[]}
  async function refresh(){
    try{
      const [projects,gallery,reviews,enquiries]=await Promise.all(['projects','gallery_images','customer_reviews','project_enquiries'].map(getTable));
      Object.assign(state,{projects,gallery,reviews,enquiries});
      render();
    }catch(e){console.error(e);note(`Could not load dashboard content: ${e.message}`,'error')}
  }
  function render(){
    $('countProjects').textContent=state.projects.length;
    $('countPhotos').textContent=state.gallery.length;
    const pendingReviews=state.reviews.filter(x=>x.status==='pending').length;
    const openEnquiries=state.enquiries.filter(x=>!x.handled).length;
    $('countReviews').textContent=pendingReviews;$('countEnquiries').textContent=openEnquiries;
    for (const [id,count] of [['pendingReviewChip',pendingReviews],['pendingEnquiryChip',openEnquiries]]){$(id).style.display=count?'inline':'none';$(id).textContent=count}
    renderProjects();renderGallery();renderReviews();renderEnquiries();
  }
  function renderProjects(){
    const rows=state.projects.map(p=>`<tr><td>${esc(p.title)}<small>${esc(p.slug)}</small></td><td>${esc(p.category)}</td><td>${esc(p.location)}</td><td><span class="admin-tag ${p.is_published?'live':''}">${p.is_published?'Published':'Draft'}</span></td><td><div class="actions"><button type="button" data-action="edit-project" data-id="${p.id}">Edit</button><button type="button" data-action="toggle-project" data-id="${p.id}">${p.is_published?'Unpublish':'Publish'}</button><button type="button" class="danger" data-action="delete-project" data-id="${p.id}">Delete</button></div></td></tr>`).join('');
    $('projectTable').innerHTML=state.projects.length?`<table><thead><tr><th>Project</th><th>Category</th><th>Location</th><th>Status</th><th>Actions</th></tr></thead><tbody>${rows}</tbody></table>`:'<div class="admin-empty">No projects yet. Use “New project” to add your first case study.</div>';
    $('photoProject').innerHTML='<option value="">General gallery</option>'+state.projects.map(x=>`<option value="${x.id}">${esc(x.title)}</option>`).join('');
  }
  function renderGallery(){
    $('photoTable').innerHTML=state.gallery.length?state.gallery.map(g=>`<article class="admin-photo-card"><img loading="lazy" src="${url(g.image_url)}" alt="${esc(g.alt_text)}"><div class="admin-photo-body"><strong>${esc(g.alt_text)}</strong><p>${esc(g.category)} · ${esc(state.projects.find(p=>p.id===g.project_id)?.title||'General gallery')} · ${g.is_published?'Published':'Hidden'}</p><div class="admin-photo-actions"><button data-action="edit-photo" data-id="${g.id}">Edit details</button><button data-action="toggle-photo" data-id="${g.id}">${g.is_published?'Hide':'Publish'}</button>${g.project_id?`<button data-action="cover-photo" data-id="${g.id}">Use as cover</button>`:''}<button class="danger" data-action="delete-photo" data-id="${g.id}">Delete</button></div></div></article>`).join(''):'<div class="admin-empty">No photographs uploaded yet.</div>';
  }
  function renderReviews(){
    $('reviewTable').innerHTML=state.reviews.length?state.reviews.map(r=>`<article class="admin-review"><div class="admin-review-top"><h4>${esc(r.customer_name)} <span class="admin-tag ${r.status==='approved'?'live':r.status==='pending'?'pending':''}">${esc(r.status)}</span></h4><small>${humanDate(r.created_at)}</small></div><small>${esc(r.company_name)} · ${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</small><p>${esc(r.review_text)}</p><div class="admin-review-actions"><button data-action="approve-review" data-id="${r.id}">Approve</button><button data-action="reject-review" data-id="${r.id}">Reject</button>${r.status==='approved'?`<button data-action="feature-review" data-id="${r.id}">${r.is_featured?'Remove feature':'Feature on home'}</button>`:''}<button class="danger" data-action="delete-review" data-id="${r.id}">Delete</button></div></article>`).join(''):'<div class="admin-empty">No reviews submitted.</div>';
  }
  function renderEnquiries(){
    $('enquiryTable').innerHTML=state.enquiries.length?state.enquiries.map(q=>`<article class="admin-review"><div class="admin-review-top"><h4>${esc(q.full_name)} <span class="admin-tag ${q.handled?'live':'pending'}">${q.handled?'Handled':'New enquiry'}</span></h4><small>${humanDate(q.created_at)}</small></div><small>${esc(q.company_name)}</small><p><strong>Contact:</strong> ${esc(q.email)}${q.phone?' · '+esc(q.phone):''}<br><strong>Project:</strong> ${esc(q.project_type)} · ${esc(q.project_location)}</p><p>${esc(q.message)}</p><div class="admin-review-actions"><button data-action="toggle-enquiry" data-id="${q.id}">${q.handled?'Mark open':'Mark handled'}</button><a class="admin-primary-btn" href="mailto:${encodeURIComponent(q.email)}?subject=Re%3A%20Project%20enquiry%20to%20Haripriya">Reply by email</a><button class="danger" data-action="delete-enquiry" data-id="${q.id}">Delete</button></div></article>`).join(''):'<div class="admin-empty">No project enquiries received.</div>';
  }
  function editProject(p=null){
    showPanel('projects');$('projectEditor').hidden=false;
    $('projectEditorHeading').textContent=p?'Edit project':'New project';
    const f=$('projectForm');f.reset();delete f.elements.namedItem('slug').dataset.manuallyEdited;
    const keys=['id','title','slug','category','location','area','completion_year','cover_image_url','display_order','summary','description'];
    for(const key of keys)f.elements.namedItem(key).value=p?.[key]??(key==='display_order'?0:'');
    f.elements.namedItem('is_published').checked=Boolean(p?.is_published);
    $('projectFormStatus').textContent='';$('projectEditor').scrollIntoView({behavior:'smooth',block:'start'});
  }
  async function saveProject(e){e.preventDefault();const f=e.currentTarget,button=f.querySelector('button[type=submit]');setBusy(button,true);
    const v=new FormData(f);const id=String(v.get('id')||'');
    const rec={slug:String(v.get('slug')||'').toLowerCase().trim(),title:String(v.get('title')||'').trim(),category:String(v.get('category')||'Industrial').trim()||'Industrial',location:String(v.get('location')||'').trim(),area:String(v.get('area')||'').trim(),completion_year:String(v.get('completion_year')||'').trim(),summary:String(v.get('summary')||'').trim(),description:String(v.get('description')||'').trim(),cover_image_url:String(v.get('cover_image_url')||'').trim()||null,is_published:v.get('is_published')==='on',display_order:Number(v.get('display_order'))||0};
    try{
      if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(rec.slug))throw Error('The slug must use lowercase letters, numbers and hyphens.');
      if(rec.cover_image_url&&!url(rec.cover_image_url))throw Error('Use an HTTPS image URL.');
      const q=id?db.from('projects').update(rec).eq('id',id):db.from('projects').insert(rec);
      const {error}=await q;if(error)throw error;
      $('projectEditor').hidden=true;await refresh();note('Project saved successfully.','success');
    }catch(e){$('projectFormStatus').textContent=e.message;note('Save failed: '+e.message,'error')}finally{setBusy(button,false)}
  }
  async function uploadPhoto(e){e.preventDefault();const f=e.currentTarget,fd=new FormData(f),file=fd.get('photo'),button=f.querySelector('button[type=submit]');
    if(!(file instanceof File)||!file.size){note('Select an image first.','error');return}
    if(!allowedMime.includes(file.type)||file.size>10*1024*1024){note('Choose a JPG, PNG, WebP or AVIF image under 10 MB.','error');return}
    setBusy(button,true);$('photoFormStatus').textContent='Uploading…';
    const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/avif':'avif'}[file.type];
    const path=`${state.user.id}/${crypto.randomUUID()}.${ext}`;
    try{
      const {error:uploadError}=await db.storage.from('haripriya-gallery').upload(path,file,{cacheControl:'3600',contentType:file.type,upsert:false});if(uploadError)throw uploadError;
      const publicUrl=db.storage.from('haripriya-gallery').getPublicUrl(path).data.publicUrl;
      const record={storage_path:path,image_url:publicUrl,alt_text:String(fd.get('alt_text')||'').trim(),category:String(fd.get('category')||'Projects').trim()||'Projects',project_id:fd.get('project_id')||null,is_published:fd.get('is_published')==='on',display_order:Number(fd.get('display_order'))||0};
      const {error:dbError}=await db.from('gallery_images').insert(record);
      if(dbError){await db.storage.from('haripriya-gallery').remove([path]);throw dbError}
      f.reset();await refresh();note('Image uploaded and saved.','success');
    }catch(error){console.error(error);note('Upload failed: '+error.message,'error')}finally{setBusy(button,false);$('photoFormStatus').textContent=''}
  }
  async function update(table,values,id){const {error}=await db.from(table).update(values).eq('id',id);if(error)throw error;await refresh();note('Changes saved.','success')}
  async function remove(table,id){const {error}=await db.from(table).delete().eq('id',id);if(error)throw error;await refresh();note('Item deleted.','success')}
  async function act(action,id){
    const project=state.projects.find(p=>p.id===id),photo=state.gallery.find(x=>x.id===id),review=state.reviews.find(x=>x.id===id),enquiry=state.enquiries.find(x=>x.id===id);
    try{
      switch(action){
        case 'edit-project':if(project)editProject(project);break;
        case 'toggle-project':if(project)await update('projects',{is_published:!project.is_published},id);break;
        case 'delete-project':if(project&&confirm(`Delete “${project.title}”? Its gallery photos will become unassigned.`))await remove('projects',id);break;
        case 'toggle-photo':if(photo)await update('gallery_images',{is_published:!photo.is_published},id);break;
        case 'edit-photo':if(photo){
          const alt=prompt('Image description',photo.alt_text);if(alt===null)return;
          const category=prompt('Image category',photo.category);if(category===null)return;
          if(!alt.trim()||alt.length>200||category.length>80)throw Error('Check description and category lengths.');
          await update('gallery_images',{alt_text:alt.trim(),category:category.trim()||'Projects'},id);
        }break;
        case 'cover-photo':if(photo?.project_id){await update('projects',{cover_image_url:photo.image_url},photo.project_id);note('Project cover photo updated.','success')}break;
        case 'delete-photo':if(photo&&confirm('Permanently delete this image from the gallery and storage?')){
          const {error}=await db.from('gallery_images').delete().eq('id',id);if(error)throw error;
          const {error:storageError}=await db.storage.from('haripriya-gallery').remove([photo.storage_path]);
          await refresh();if(storageError)note('Gallery record deleted, but storage cleanup failed: '+storageError.message,'error');else note('Photo deleted.','success');
        }break;
        case 'approve-review':if(review)await update('customer_reviews',{status:'approved'},id);break;
        case 'reject-review':if(review)await update('customer_reviews',{status:'rejected',is_featured:false},id);break;
        case 'feature-review':if(review&&review.status==='approved'){
          if(!review.is_featured){for(const r of state.reviews.filter(x=>x.is_featured)){const {error}=await db.from('customer_reviews').update({is_featured:false}).eq('id',r.id);if(error)throw error}}
          await update('customer_reviews',{is_featured:!review.is_featured},id);
        }break;
        case 'delete-review':if(review&&confirm('Delete this customer review permanently?'))await remove('customer_reviews',id);break;
        case 'toggle-enquiry':if(enquiry)await update('project_enquiries',{handled:!enquiry.handled},id);break;
        case 'delete-enquiry':if(enquiry&&confirm('Delete this enquiry permanently?'))await remove('project_enquiries',id);break;
      }
    }catch(error){console.error(error);note('Action failed: '+error.message,'error')}
  }
  async function session(){
    if(!ready){$('adminSetupNotice').hidden=false;showLogin('Database connection not configured.');return}
    const {data:{user},error}=await db.auth.getUser();
    if(error||!user){showLogin();return}
    // Only a UUID inserted by an authorised operator into admin_users can access CMS.
    const {data:allowed,error:adminError}=await db.from('admin_users').select('user_id').eq('user_id',user.id).maybeSingle();
    if(adminError||!allowed){await db.auth.signOut();showLogin('This account does not have administrator access.');return}
    state.user=user;showApp();await refresh();
  }
  async function login(e){e.preventDefault();if(!ready)return;
    const button=e.currentTarget.querySelector('button[type=submit]');setBusy(button,true);$('loginMessage').textContent='Verifying credentials…';
    try{const {error}=await db.auth.signInWithPassword({email:$('loginEmail').value.trim(),password:$('loginPassword').value});if(error)throw error;await session()}catch(err){$('loginMessage').textContent=err.message}finally{setBusy(button,false)}
  }
  document.addEventListener('DOMContentLoaded',()=>{
    $('loginForm').addEventListener('submit',login);
    $('logoutButton').addEventListener('click',async()=>{if(db)await db.auth.signOut();state.user=null;showLogin('Signed out.')});
    document.querySelectorAll('#adminNav button').forEach(b=>b.addEventListener('click',()=>showPanel(b.dataset.panel)));
    document.querySelectorAll('[data-goto]').forEach(b=>b.addEventListener('click',()=>{showPanel(b.dataset.goto);if(b.dataset.goto==='projects')editProject()}));
    $('newProjectButton').addEventListener('click',()=>editProject());
    $('cancelProjectButton').addEventListener('click',()=>$('projectEditor').hidden=true);
    $('projectForm').addEventListener('submit',saveProject);
    $('uploadForm').addEventListener('submit',uploadPhoto);
    $('projectForm').elements.namedItem('title').addEventListener('input',e=>{
      const id=$('projectForm').elements.namedItem('id').value,slug=$('projectForm').elements.namedItem('slug');
      if(!id&&!slug.dataset.manuallyEdited)slug.value=slugify(e.target.value);
    });
    $('projectForm').elements.namedItem('slug').addEventListener('input',e=>e.target.dataset.manuallyEdited='true');
    document.querySelector('.admin-content').addEventListener('click',e=>{const b=e.target.closest('button[data-action]');if(b)act(b.dataset.action,b.dataset.id)});
    session();
  });
})();

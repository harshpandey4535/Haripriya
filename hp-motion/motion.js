/* Native paused-video scroll scrubbing. All DOM operations stay inside #hp-motion-construction. */
(()=>{
'use strict';
const root=document.getElementById('hp-motion-construction');if(!root)return;
const video=root.querySelector('.hp-motion-video'),letters=root.querySelector('.hp-motion-letters'),matte=root.querySelector('.hp-motion-matte');
const prefersReduced=matchMedia('(prefers-reduced-motion: reduce)');
const recording=new URLSearchParams(location.search).get('rec')==='1';
const A=2.4,B=1,EPS=1/60;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ease=(x)=>{x=clamp(x);return x*x*(3-2*x)};
let vh=innerHeight,vw=innerWidth,topY=0,textW=0,raf=0,dirty=true,ready=false,seeking=false,failed=false;
let target=0,current=0,local=0,forced=null;
function fallback(){
 if(failed)return;failed=true;ready=false;root.classList.add('hp-motion--static');
 root.classList.remove('hp-motion--video-ready');
 if(raf){cancelAnimationFrame(raf);raf=0}video.pause();
}
function measure(){
 if(failed||prefersReduced.matches)return;
 vh=Math.max(1,innerHeight);vw=Math.max(1,innerWidth);
 root.style.setProperty('--hp-motion-screen',vh+'px');
 root.style.height=(1+A+B)*vh+'px';
 topY=root.getBoundingClientRect().top+scrollY;
 textW=letters.getBoundingClientRect().width;dirty=true;schedule();
}
function qOf(y){return clamp(y/(A*vh))}
function rOf(y){return clamp((y-A*vh)/(B*vh))}
function schedule(){if(!raf&&!failed&&!prefersReduced.matches)raf=requestAnimationFrame(draw)}
function draw(){
 raf=0;if(failed||prefersReduced.matches)return;
 if(!ready&&video.readyState>=1)metadata();
 if(dirty){
  local=forced===null?clamp(scrollY-topY,0,(A+B)*vh):forced*(A+B)*vh;
  dirty=false;
  const r=rOf(local);
  if(r>0){
   const x=(vw+textW*.14)+(-textW*.16-vw-textW*.14)*ease(r);
   letters.style.transform='translate3d('+x.toFixed(2)+'px,0,0)';
   letters.style.opacity='1';matte.style.opacity='1';
  }else{letters.style.opacity='0';matte.style.opacity='0'}
  if(ready)target=qOf(local)*Math.max(0,video.duration-1/48);
 }
 if(!ready)return;
 if(recording&&forced!==null)current=target;
 else current+=(target-current)*.2;
 if(!seeking&&Math.abs(video.currentTime-current)>EPS){
  try{seeking=true;video.currentTime=current}catch(_){seeking=false}
 }
 if(Math.abs(target-current)>EPS||(!seeking&&Math.abs(target-video.currentTime)>EPS))schedule();
}
function scroll(){if(recording&&forced!==null)return;dirty=true;schedule()}
function metadata(){
 if(ready||failed||video.readyState<1)return;
 if(!Number.isFinite(video.duration)||video.duration<=0){fallback();return}
 ready=true;seeking=false;current=target=0;video.pause();
 if(video.readyState>=2)root.classList.add('hp-motion--video-ready');
 dirty=true;schedule();
}
function seeked(){seeking=false;if(ready&&!failed){root.classList.add('hp-motion--video-ready');schedule()}}
function cubic(u,a,b){return 3*(1-u)*(1-u)*u*a+3*(1-u)*u*u*b+u*u*u}
function bezier(x){let lo=0,hi=1;for(let i=0;i<22;i++){const mid=(lo+hi)/2;if(cubic(mid,.4,.55)<x)lo=mid;else hi=mid}return cubic((lo+hi)/2,.05,.95)}
if(recording){
 window.__recTime=(clip,seconds)=>{
  if(clip!==video)return null;
  const p=clamp(Number(seconds)/11);
  forced=p<=.04?0:p>=.96?1:bezier((p-.04)/.92);
  dirty=true;schedule();
  return qOf(forced*(A+B)*vh)*Math.max(0,(video.duration||6)-1/48);
 };
}
if(prefersReduced.matches){fallback();return}
video.addEventListener('loadedmetadata',metadata);
video.addEventListener('loadeddata',()=>{if(!ready)metadata();if(ready&&!failed)root.classList.add('hp-motion--video-ready')});
video.addEventListener('canplay',()=>{if(!ready)metadata()});
video.addEventListener('seeked',seeked);
video.addEventListener('error',fallback);
video.addEventListener('stalled',()=>{if(video.error)fallback()});
addEventListener('scroll',scroll,{passive:true});
addEventListener('resize',measure,{passive:true});
if(prefersReduced.addEventListener)prefersReduced.addEventListener('change',()=>{if(prefersReduced.matches)fallback()});
measure();
if(video.readyState>=1)metadata();
setTimeout(()=>{if(!ready&&!failed&&video.readyState>=1)metadata()},250);
setTimeout(()=>{if(!ready&&!failed)fallback()},10000);
})();

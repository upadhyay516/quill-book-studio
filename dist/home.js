const $=s=>document.querySelector(s),root=document.documentElement,scene=$('.scene'),art=$('.art'),canvas=$('canvas'),ctx=canvas.getContext('2d'),motion=$('#motion')
let still=matchMedia('(prefers-reduced-motion: reduce)').matches||localStorage.quillMotion==='off',x=0,y=0,w,h,raf,stars=[],last=0
function size(){w=innerWidth;h=innerHeight;let d=Math.min(devicePixelRatio,2);canvas.width=w*d;canvas.height=h*d;canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.scale(d,d);stars=Array.from({length:Math.min(195,w*.14)},()=>[Math.random()*w,Math.random()*h,Math.random(),Math.random()*6.28]);scrollBook()}
const clamp=t=>Math.min(1,Math.max(0,t)),smooth=p=>{p=clamp(p);return p*p*(3-2*p)}
function scrollBook(){
 const p=still?0:clamp(scrollY/Math.max(1,$('.journey').offsetHeight-scene.offsetHeight)),turn=smooth(p/.65),fade=smooth(p/.28),caption=smooth((p-.35)/.25),mobile=w<=670
 const set=(k,v)=>scene.style.setProperty('--'+k,v)
 set('alpha',1-fade);set('rise',-fade*48+'px');set('caption',caption);set('drop',32*(1-caption)+'px')
 $('.intro').inert=fade>.6;$('.caption').inert=caption<.5;$('.caption').style.pointerEvents=caption>.5?'auto':'none'
 set('open',-178*smooth((p-.08)/.52)+'deg');set('one',-172*smooth((p-.33)/.44)+'deg');set('two',-166*smooth((p-.55)/.42)+'deg')
 set('shift',turn*(mobile?46:24)+'%');set('scale',1-turn*.09)
 set('rx',7-turn*5+(still?0:y*6)+'deg');set('ry',-21+turn*25+(still?0:x*11)+'deg');set('rz',7-turn*10+'deg')
 $('.sheets').style.setProperty('--fan',still?1:smooth((h-$('.sheets').getBoundingClientRect().top)/(h*.6)))
}
function draw(t){
 if(!still)raf=requestAnimationFrame(draw)
 if(t-last<33&&!still)return;last=t;ctx.clearRect(0,0,w,h)
 for(let [a,b,r,z] of stars){let u=a+x*r*23+Math.sin(t/5200+z)*5,v=(b+2*h-t*.002*r-y*r*25-scrollY*r*.11)%h;ctx.fillStyle='#ffdc98';ctx.globalAlpha=.26+.25*Math.sin(z+t*.001)+r*.24;ctx.beginPath();ctx.arc(u,v,r*1.2+.26,0,Math.PI*2);ctx.fill();if(r>.935){ctx.fillRect(u-4,v-.35,8,.7);ctx.fillRect(u-.35,v-4,.7,8)}}
}
function update(){cancelAnimationFrame(raf);root.classList.toggle('still',still);motion.innerText=still?'▷  Play motion':'Ⅱ  Pause motion';motion.setAttribute('aria-label',still?'Play animations':'Pause animations');size();draw(0)}
motion.onclick=()=>{still=!still;localStorage.quillMotion=still?'off':'on';x=y=0;update()}
addEventListener('pointermove',e=>{if(!still&&e.pointerType==='mouse'){x=e.clientX/w-.5;y=e.clientY/h-.5;scrollBook()}},{passive:true})
addEventListener('scroll',scrollBook,{passive:true});addEventListener('resize',size)
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.remove('waiting')}),{threshold:.12})
document.querySelectorAll('.feature').forEach(f=>{if(!still)f.classList.add('waiting');observer.observe(f)})
const samples=[$('.result').textContent,'She entered, trembling.','I kept my hand on the doorknob until the shaking stopped.']
let roles=document.querySelectorAll('.roles button')
roles.forEach((b,i)=>b.onclick=()=>{roles.forEach(a=>a.setAttribute('aria-pressed',a===b));$('.result').textContent=samples[i];if(!still)$('.result').animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:350})})
update()

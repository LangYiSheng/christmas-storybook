import{_ as e,g as t,v as n}from"./index-D0Z0e64b.js";import{t as r}from"./FullscreenShell-esna2CU6.js";var i=n(e(),1),a=t(),o=30,s=7,c=120;function l(e){return e>=10?2:e>=6?1.5:e>=3?1.2:1}function u(e){return e>=320?{title:`圣诞枪神 · 满级拉枪王`,tag:`RANK S+ // CHRISTMAS ACE`,color:`#1ee683`,lineColor:`#1ee683`}:e>=220?{title:`冬夜赋能战神 · 丝滑秒杀`,tag:`RANK S // RADIANT SHARP`,color:`#f23f50`,lineColor:`#d62839`}:e>=120?{title:`圣诞精准步枪手`,tag:`RANK A // UNLOCK ACHIEVED`,color:`#f4f7fb`,lineColor:`#f4f7fb`}:{title:`人体描边大师 · 再来一把热身`,tag:`RANK C // WARMUP NEEDED`,color:`#909cb0`,lineColor:`rgba(144, 156, 176, 0.5)`}}function d(e,t,n){let r=[];for(let i=0;i<e;i++)r.push({x:Math.random()*t,y:Math.random()*n,vy:16+Math.random()*28,vx:-6+Math.random()*12,size:Math.random()>.65?3:2,alpha:.14+Math.random()*.28});return r}function f(e,t,n,r,i,a){e.fillStyle=a;for(let a=-r;a<r;a+=i){let o=a+i*.5;if(Math.abs(o)>=r)continue;let s=Math.floor(Math.sqrt(r*r-o*o)/i)*i;s>0&&e.fillRect(Math.round(t-s),Math.round(n+a),s*2,i)}}var p=({highScore:e,onFinish:t,onClose:n,playSfx:p})=>{let[m,h]=(0,i.useState)(`ready`),[g,_]=(0,i.useState)(e),[v,y]=(0,i.useState)({timeLeft:o,score:0,shots:0,hits:0,streak:0,maxStreak:0}),b=(0,i.useRef)(null),x=(0,i.useRef)(null),S=(0,i.useRef)({w:1024,h:600}),C=(0,i.useRef)(null),w=(0,i.useRef)(`ready`),T=(0,i.useRef)(!1),E=(0,i.useRef)(e),D=(0,i.useRef)(e),O=(0,i.useRef)(p),k=(0,i.useRef)(t);(0,i.useEffect)(()=>{O.current=p,k.current=t,E.current=e},[p,t,e]);let A=(0,i.useRef)({timeLeft:o,score:0,shots:0,hits:0,streak:0,maxStreak:0,nextId:1,targets:[],particles:[],boxes:[],popups:[],tapPings:[],snow:d(56,1024,600),cursorX:512,cursorY:300,cursorInside:!1,recoil:0,shake:0,muzzleFlash:0,hitMarkerAlpha:0,hitMarkerColor:`#1ee683`,diamondCooldown:2.1,hudSyncAccum:0}),j=(0,i.useCallback)(e=>{let t=A.current,{w:n,h:r}=S.current,i=e===`crimson`?26:e===`emerald`?19:21,a=Math.max(72,Math.min(140,n*.1)),o=Math.max(64,Math.min(110,r*.12)),s=Math.max(120,n-a*2),c=Math.max(120,r-o*2),l=a+Math.random()*s,u=o+Math.random()*c;for(let e=0;e<28;e++){let e=a+Math.random()*s,n=o+Math.random()*c;if(!t.targets.some(t=>Math.hypot(t.x-e,t.y-n)<110)){l=e,u=n;break}}let d=Math.max(.95,Math.min(1.45,n/920)),f=0,p=0;if(e===`crimson`)f=(Math.random()>.5?1:-1)*(20+Math.random()*22)*d,p=(Math.random()-.5)*22*d;else if(e===`emerald`){let e=Math.random()*Math.PI*2,t=(178+Math.random()*78)*d;f=Math.cos(e)*t,p=Math.sin(e)*t*.68,Math.abs(f)<95&&(f=(f>=0?1:-1)*145*d)}else f=(Math.random()>.5?1:-1)*(54+Math.random()*34)*d,p=(Math.random()-.5)*46*d;return{id:t.nextId++,kind:e,x:l,y:u,vx:f,vy:p,radius:i,points:e===`crimson`?15:e===`emerald`?30:45,age:0,maxAge:e===`diamond`?2.6:null,bobPhase:Math.random()*Math.PI*2,trail:[]}},[]),M=(0,i.useCallback)(e=>{let t=A.current,n=t.timeLeft<=s,r=t.targets.filter(e=>e.kind!==`diamond`),i=S.current.w>=1120?4:3;for(;r.length<i;){let e=r.filter(e=>e.kind===`emerald`).length,i=r.filter(e=>e.kind===`crimson`).length,a;a=e===0?`emerald`:i===0?`crimson`:Math.random()<(n?.52:.44)?`emerald`:`crimson`;let o=j(a);t.targets.push(o),r.push(o)}t.targets.some(e=>e.kind===`diamond`)||(n&&t.diamondCooldown>1.35&&(t.diamondCooldown=1.35),t.diamondCooldown-=e*(n?1.65:1),t.diamondCooldown<=0&&t.targets.length<i+1&&(t.targets.push(j(`diamond`)),t.diamondCooldown=n?1.25+Math.random()*.95:2.9+Math.random()*2))},[j]),N=(0,i.useCallback)(()=>{let e=A.current;y({timeLeft:Math.max(0,e.timeLeft),score:e.score,shots:e.shots,hits:e.hits,streak:e.streak,maxStreak:e.maxStreak})},[]),P=(0,i.useCallback)(()=>{O.current(`ui_click`);let e=A.current;T.current=!1,D.current=E.current,_(D.current),e.timeLeft=o,e.score=0,e.shots=0,e.hits=0,e.streak=0,e.maxStreak=0,e.targets=[],e.particles=[],e.boxes=[],e.popups=[],e.tapPings=[],e.recoil=0,e.shake=0,e.muzzleFlash=0,e.hitMarkerAlpha=0,e.diamondCooldown=1.8,e.hudSyncAccum=0,e.targets.push(j(`crimson`)),e.targets.push(j(`crimson`)),e.targets.push(j(`emerald`)),S.current.w>=1120&&e.targets.push(j(`crimson`)),w.current=`playing`,h(`playing`),N()},[j,N]);(0,i.useEffect)(()=>{let e=e=>{if(w.current!==`ready`&&w.current!==`finished`||e.repeat||e.code!==`Space`&&e.key!==` `&&e.key!==`Enter`)return;let t=e.target;t&&(t.tagName===`INPUT`||t.tagName===`TEXTAREA`||t.tagName===`SELECT`||t.isContentEditable)||t&&t.tagName===`BUTTON`&&t.closest(`[role="dialog"]`)||(e.preventDefault(),P())};return window.addEventListener(`keydown`,e),()=>window.removeEventListener(`keydown`,e)},[P]);let F=(e,t,n,r,i)=>{let a=A.current;for(let o=0;o<i;o++){let s=Math.PI*2*o/i+(Math.random()-.5)*.45,c=85+Math.random()*220;a.particles.push({x:e,y:t,vx:Math.cos(s)*c,vy:Math.sin(s)*c,size:Math.random()>.4?4:3,color:o%2==0?n:r,life:0,maxLife:.34+Math.random()*.24})}},I=e=>{let t=x.current;if(!t)return{x:S.current.w/2,y:S.current.h/2};let n=t.getBoundingClientRect();return{x:e.clientX-n.left,y:e.clientY-n.top}},L=e=>{if(e.pointerType===`touch`){A.current.cursorInside=!1;return}let{x:t,y:n}=I(e);A.current.cursorX=t,A.current.cursorY=n,A.current.cursorInside=!0},R=()=>{A.current.cursorInside=!1},z=e=>{if(w.current!==`playing`)return;e.preventDefault();let t=e.pointerType===`touch`,{x:n,y:r}=I(e),i=A.current;i.cursorX=n,i.cursorY=r,i.cursorInside=!t,O.current(`aim_shot`),i.shots+=1,i.recoil=11,i.muzzleFlash=1;let a=t?12:4,o=-1,s=-1;for(let e=0;e<i.targets.length;e++){let t=i.targets[e];if(Math.hypot(t.x-n,t.y-r)<=t.radius+a){let n=t.kind===`diamond`?3:t.kind===`emerald`?2:1;n>s&&(s=n,o=e)}}let c=`#1ee683`;if(o!==-1){let e=i.targets[o];i.targets.splice(o,1),i.hits+=1,i.streak+=1,i.streak>i.maxStreak&&(i.maxStreak=i.streak);let t=l(i.streak),n=Math.round(e.points*t);i.score+=n;let r=e.kind===`emerald`||e.kind===`diamond`;r&&O.current(`aim_headshot`);let a=e.kind===`diamond`?4:e.kind===`emerald`?2.5:1.1;i.shake=Math.max(i.shake,a);let s=e.kind===`diamond`?`#f4f7fb`:e.kind===`emerald`?`#1ee683`:`#f23f50`,u=e.kind===`diamond`?`#d62839`:(e.kind,`#f4f7fb`);i.hitMarkerAlpha=1,i.hitMarkerColor=e.kind===`diamond`?`#f23f50`:s,c=e.kind===`diamond`?`#f23f50`:`#1ee683`,i.boxes.push({x:e.x,y:e.y,size:e.radius*1.4,maxSize:e.radius*4.2,color:s,life:0,maxLife:.26}),F(e.x,e.y,s,u,r?18:13);let d=e.kind===`diamond`?`HEADSHOT`:e.kind===`emerald`?`EMERALD TAP`:t>1?`COMBO x${t}`:void 0;i.popups.push({x:e.x,y:e.y-12,text:`+${n}`,subtext:d,color:s,life:0,maxLife:.68}),M(0)}else i.streak=0,i.boxes.push({x:n,y:r,size:8,maxSize:28,color:`rgba(144, 156, 176, 0.55)`,life:0,maxLife:.18});t&&i.tapPings.push({x:n,y:r,life:0,maxLife:.18,hit:o!==-1,hitColor:c}),N()};(0,i.useEffect)(()=>{let e=b.current,t=x.current;if(!e||!t)return;let n=t.getContext(`2d`);if(!n)return;let r=Math.min(window.devicePixelRatio||1,2),i=()=>{let n=e.getBoundingClientRect(),i=Math.max(320,Math.round(n.width)),a=Math.max(260,Math.round(n.height));r=Math.min(window.devicePixelRatio||1,2),S.current={w:i,h:a},t.width=Math.round(i*r),t.height=Math.round(a*r);let o=A.current;for(let e of o.snow)e.x>i&&(e.x=Math.random()*i),e.y>a&&(e.y=Math.random()*a);for(let e of o.targets)e.x=Math.max(54,Math.min(i-54,e.x)),e.y=Math.max(54,Math.min(a-54,e.y))};i();let a=new ResizeObserver(i);a.observe(e);let l=performance.now(),u=(e,t)=>{let n=.25+.75*Math.min(1,t.age/.11);if(e.save(),t.kind===`emerald`&&t.trail.length>1)for(let n=0;n<t.trail.length;n++){let r=t.trail[n],i=(n+1)/t.trail.length,a=Math.round(t.radius*(.55+i*.55));e.fillStyle=`rgba(30, 230, 131, ${(i*.22).toFixed(3)})`,e.fillRect(Math.round(r.x-a/2),Math.round(r.y-a/2),a,a)}if(e.translate(Math.round(t.x),Math.round(t.y)),e.scale(n,n),t.kind===`crimson`){let n=t.radius;e.fillStyle=`rgba(214, 40, 57, 0.18)`,e.fillRect(-n-4,-n-4,(n+4)*2,(n+4)*2),e.fillStyle=`#07090d`,e.fillRect(-7,-n-7,14,8),e.fillStyle=`#f4f7fb`,e.fillRect(-5,-n-5,10,4),e.fillRect(-2,-n-9,4,4),f(e,0,0,n+2,4,`#07090d`),f(e,0,0,n,4,`#d62839`),e.fillStyle=`#7a121e`,e.fillRect(-n+6,8,(n-6)*2,8),e.fillRect(-n+10,16,(n-10)*2,4),e.fillStyle=`rgba(244, 247, 251, 0.24)`,e.fillRect(-n+4,-2,(n-4)*2,4),e.fillStyle=`#f23f50`,e.fillRect(-n+8,-n+6,8,8),e.fillStyle=`#f4f7fb`,e.fillRect(-n+10,-n+8,4,4),e.fillStyle=`#f4f7fb`,e.fillRect(-2,-2,4,4)}else if(t.kind===`emerald`){let n=t.radius;e.strokeStyle=`rgba(30, 230, 131, 0.45)`,e.lineWidth=2,e.strokeRect(-n-5,-n-5,(n+5)*2,(n+5)*2),f(e,0,0,n+2,3,`#07090d`),f(e,0,0,n,3,`#146641`),f(e,0,0,n-4,3,`#1ee683`),e.fillStyle=`#07090d`,e.fillRect(-6,-2,12,4),e.fillRect(-2,-6,4,12),e.fillStyle=`#f4f7fb`,e.fillRect(-4,-1,8,2),e.fillRect(-1,-4,2,8),e.fillStyle=`#f4f7fb`,e.fillRect(-n+5,-n+5,3,3)}else{let n=t.radius,r=1+Math.sin(t.age*14)*.06;if(e.scale(r,r),t.maxAge!==null){let r=Math.max(0,1-t.age/t.maxAge);e.strokeStyle=r<.35?`#f23f50`:`#f4f7fb`,e.lineWidth=2,e.beginPath(),e.arc(0,0,n+8,-Math.PI/2,-Math.PI/2+Math.PI*2*r),e.stroke()}e.fillStyle=`#07090d`;for(let t=-n-2;t<=n+2;t+=3){let r=Math.max(0,n+2-Math.abs(t));r>0&&e.fillRect(-r,t,r*2,3)}e.fillStyle=`#f4f7fb`;for(let t=-n;t<=n;t+=3){let r=Math.max(0,n-Math.abs(t));r>0&&e.fillRect(-r,t,r*2,3)}e.fillStyle=`#909cb0`,e.fillRect(-6,6,12,3),e.fillRect(6,-6,3,12),e.fillStyle=`#d62839`,e.fillRect(-7,-7,14,14),e.fillStyle=`#f23f50`,e.fillRect(-4,-4,8,8),e.fillStyle=`#f4f7fb`,e.fillRect(-2,-2,4,4)}e.restore()},d=e=>{let t=A.current;if(!t.cursorInside||w.current!==`playing`)return;let n=Math.round(t.cursorX),r=Math.round(t.cursorY),i=Math.round(6+t.recoil*.9);if(e.save(),t.muzzleFlash>.05){let i=Math.round(12+(1-t.muzzleFlash)*18);e.strokeStyle=`rgba(244, 247, 251, ${(t.muzzleFlash*.65).toFixed(3)})`,e.lineWidth=2,e.strokeRect(n-i,r-i,i*2,i*2)}t.hitMarkerAlpha>.04&&(e.save(),e.globalAlpha=t.hitMarkerAlpha,e.strokeStyle=t.hitMarkerColor,e.lineWidth=2,e.beginPath(),e.moveTo(n-14,r-14),e.lineTo(n-6,r-6),e.moveTo(n+6,r-6),e.lineTo(n+14,r-14),e.moveTo(n-14,r+14),e.lineTo(n-6,r+6),e.moveTo(n+6,r+6),e.lineTo(n+14,r+14),e.stroke(),e.restore()),e.fillStyle=`#07090d`,e.fillRect(n-i-10-1,r-2,12,4),e.fillRect(n+i-1,r-2,12,4),e.fillRect(n-2,r-i-10-1,4,12),e.fillRect(n-2,r+i-1,4,12),e.fillRect(n-2,r-2,4,4),e.fillStyle=`#1ee683`,e.fillRect(n-i-10,r-1,10,2),e.fillRect(n+i,r-1,10,2),e.fillRect(n-1,r-i-10,2,10),e.fillRect(n-1,r+i,2,10),e.fillStyle=`#f4f7fb`,e.fillRect(n-1,r-1,2,2),e.restore()},p=e=>{let t=Math.min(.05,(e-l)/1e3);l=e;let i=A.current,{w:a,h:f}=S.current;for(let e of i.snow)e.x+=e.vx*t,e.y+=e.vy*t,e.y>f+4&&(e.y=-4,e.x=Math.random()*a),e.x<-4&&(e.x=a+4),e.x>a+4&&(e.x=-4);if(w.current===`playing`){if(i.timeLeft-=t,i.timeLeft<=0)i.timeLeft=0,w.current=`finished`,h(`finished`),N(),T.current||(T.current=!0,k.current(i.score,i.score>=c));else{i.recoil=Math.max(0,i.recoil-t*56),i.shake=Math.max(0,i.shake-t*26),i.muzzleFlash=Math.max(0,i.muzzleFlash-t*9),i.hitMarkerAlpha=Math.max(0,i.hitMarkerAlpha-t*6);let e=i.timeLeft<=s?1.12:1,n=a-48,r=f-48;for(let a=i.targets.length-1;a>=0;a--){let o=i.targets[a];o.age+=t,o.maxAge!==null&&o.age>=o.maxAge?i.targets.splice(a,1):(o.kind===`emerald`&&(o.trail.push({x:o.x,y:o.y}),o.trail.length>7&&o.trail.shift()),o.x+=o.vx*e*t,o.y+=o.vy*e*t+Math.sin(o.age*3.6+o.bobPhase)*(o.kind===`crimson`?16:7)*t,o.x<48?(o.x=48,o.vx=Math.abs(o.vx)):o.x>n&&(o.x=n,o.vx=-Math.abs(o.vx)),o.y<52?(o.y=52,o.vy=Math.abs(o.vy)):o.y>r&&(o.y=r,o.vy=-Math.abs(o.vy)))}M(t),i.hudSyncAccum+=t,i.hudSyncAccum>=.08&&(i.hudSyncAccum=0,N())}}else i.shake=Math.max(0,i.shake-t*26);for(let e=i.particles.length-1;e>=0;e--){let n=i.particles[e];n.life+=t,n.life>=n.maxLife?i.particles.splice(e,1):(n.x+=n.vx*t,n.y+=n.vy*t,n.vy+=260*t)}for(let e=i.boxes.length-1;e>=0;e--){let n=i.boxes[e];if(n.life+=t,n.life>=n.maxLife){i.boxes.splice(e,1);continue}let r=n.life/n.maxLife;n.size+=(n.maxSize-n.size)*Math.min(1,r*.45)}for(let e=i.popups.length-1;e>=0;e--){let n=i.popups[e];n.life+=t,n.life>=n.maxLife?i.popups.splice(e,1):n.y-=36*t}for(let e=i.tapPings.length-1;e>=0;e--){let n=i.tapPings[e];n.life+=t,n.life>=n.maxLife&&i.tapPings.splice(e,1)}n.setTransform(r,0,0,r,0,0),n.fillStyle=`#07090d`,n.fillRect(0,0,a,f);let m=w.current===`playing`&&i.timeLeft<=s,g=i.shake>.1?Math.round((Math.random()*2-1)*i.shake):0,_=i.shake>.1?Math.round((Math.random()*2-1)*i.shake):0;n.save(),(g!==0||_!==0)&&n.translate(g,_),n.strokeStyle=m?`rgba(214, 40, 57, 0.14)`:`rgba(20, 102, 65, 0.14)`,n.lineWidth=1,n.beginPath();for(let e=a/2%48;e<a;e+=48){let t=Math.floor(e)+.5;n.moveTo(t,0),n.lineTo(t,f)}for(let e=f/2%48;e<f;e+=48){let t=Math.floor(e)+.5;n.moveTo(0,t),n.lineTo(a,t)}n.stroke();let v=Math.floor(a/2)+.5,y=Math.floor(f/2)+.5;n.strokeStyle=`rgba(30, 230, 131, 0.22)`,n.lineWidth=1,n.beginPath(),n.moveTo(24,y),n.lineTo(a-24,y),n.moveTo(v,24),n.lineTo(v,f-24),n.stroke(),n.fillStyle=`rgba(30, 230, 131, 0.36)`;for(let e=48;e<a/2-36;e+=48)n.fillRect(Math.round(v+e),Math.round(y-4),1,9),n.fillRect(Math.round(v-e),Math.round(y-4),1,9);for(let e=48;e<f/2-36;e+=48)n.fillRect(Math.round(v-4),Math.round(y+e),9,1),n.fillRect(Math.round(v-4),Math.round(y-e),9,1);let b=.5+.5*Math.sin(e*.012),x=m?26:22;n.fillStyle=m?b>=.5?`#f23f50`:`#1ee683`:`#146641`,n.fillRect(20,20,x,2),n.fillRect(20,20,2,x),n.fillRect(a-20-x,20,x,2),n.fillRect(a-20-2,20,2,x),n.fillRect(20,f-20-2,x,2),n.fillRect(20,f-20-x,2,x),n.fillRect(a-20-x,f-20-2,x,2),n.fillRect(a-20-2,f-20-x,2,x),m&&(n.save(),n.globalAlpha=.78,n.fillStyle=b>=.5?`#1ee683`:`#f23f50`,n.fillRect(25,25,9,2),n.fillRect(25,25,2,9),n.fillRect(a-25-9,25,9,2),n.fillRect(a-25-2,25,2,9),n.fillRect(25,f-25-2,9,2),n.fillRect(25,f-25-9,2,9),n.fillRect(a-25-9,f-25-2,9,2),n.fillRect(a-25-2,f-25-9,2,9),n.restore());for(let e of i.snow)n.fillStyle=`rgba(244, 247, 251, ${e.alpha.toFixed(2)})`,n.fillRect(Math.round(e.x),Math.round(e.y),e.size,e.size);for(let e of i.boxes){let t=Math.max(0,1-e.life/e.maxLife);n.save(),n.globalAlpha=t,n.strokeStyle=e.color,n.lineWidth=2;let r=Math.round(e.size/2);n.strokeRect(Math.round(e.x-r),Math.round(e.y-r),r*2,r*2),n.restore()}for(let e of i.targets)u(n,e);for(let e of i.particles){let t=Math.max(0,1-e.life/e.maxLife);n.save(),n.globalAlpha=t,n.fillStyle=e.color,n.fillRect(Math.round(e.x-e.size/2),Math.round(e.y-e.size/2),e.size,e.size),n.restore()}n.textAlign=`center`;for(let e of i.popups){let t=Math.max(0,1-e.life/e.maxLife);n.save(),n.globalAlpha=t,n.font=`bold 16px "Silkscreen", monospace`,n.fillStyle=`#07090d`,n.fillText(e.text,Math.round(e.x)+2,Math.round(e.y)+2),n.fillStyle=e.color,n.fillText(e.text,Math.round(e.x),Math.round(e.y)),e.subtext&&(n.font=`bold 10px "Silkscreen", monospace`,n.fillStyle=`#f4f7fb`,n.fillText(e.subtext,Math.round(e.x),Math.round(e.y-16))),n.restore()}n.textAlign=`left`,n.restore();for(let e of i.tapPings){let t=e.life/e.maxLife,r=Math.max(0,1-t),i=Math.round(e.x),a=Math.round(e.y),o=Math.round(14-t*5);n.save(),n.globalAlpha=r,n.fillStyle=`#1ee683`,n.fillRect(i-o,a-o,5,2),n.fillRect(i-o,a-o,2,5),n.fillRect(i+o-5,a-o,5,2),n.fillRect(i+o-2,a-o,2,5),n.fillRect(i-o,a+o-2,5,2),n.fillRect(i-o,a+o-5,2,5),n.fillRect(i+o-5,a+o-2,5,2),n.fillRect(i+o-2,a+o-5,2,5),n.fillStyle=`#f4f7fb`,n.fillRect(i-6,a-1,3,2),n.fillRect(i+3,a-1,3,2),n.fillRect(i-1,a-6,2,3),n.fillRect(i-1,a+3,2,3),n.fillRect(i-1,a-1,2,2),e.hit&&(n.strokeStyle=e.hitColor,n.lineWidth=2,n.beginPath(),n.moveTo(i-9,a-9),n.lineTo(i-4,a-4),n.moveTo(i+4,a-4),n.lineTo(i+9,a-9),n.moveTo(i-9,a+9),n.lineTo(i-4,a+4),n.moveTo(i+4,a+4),n.lineTo(i+9,a+9),n.stroke()),n.restore()}if(m){let e=a<480,t=b>=.5?`#f23f50`:`#1ee683`,r=b>=.5?`#1ee683`:`#f23f50`,i=`OVERTIME // 极速加时`;n.save(),n.font=`bold ${e?10:12}px "Silkscreen", "Noto Serif SC", monospace`;let o=n.measureText(i).width,s=Math.round(o+(e?28:42)),c=e?22:26,l=Math.round((a-s)/2);n.fillStyle=`rgba(7, 9, 13, 0.86)`,n.fillRect(l,14,s,c),n.fillStyle=t,n.fillRect(l,14,s,2),n.fillStyle=r,n.fillRect(l,14+c-1,s,1);let u=Math.round(14+c/2-2);n.fillStyle=t,n.fillRect(l+6,u,4,4),n.fillStyle=r,n.fillRect(l+s-10,u,4,4),n.fillStyle=`#f4f7fb`,n.textAlign=`center`,n.textBaseline=`middle`,n.fillText(i,Math.round(a/2),Math.round(14+c/2+1)),n.restore()}if(w.current===`playing`){let e=Math.min(340,a-80),t=Math.round((a-e)/2),r=f-22,c=Math.max(0,Math.min(1,i.timeLeft/o));n.fillStyle=`rgba(244, 247, 251, 0.12)`,n.fillRect(t,r,e,4),n.fillStyle=i.timeLeft<=s?`#f23f50`:`#1ee683`,n.fillRect(t,r,Math.round(e*c),4)}d(n),C.current=requestAnimationFrame(p)};return C.current=requestAnimationFrame(p),()=>{a.disconnect(),C.current!==null&&cancelAnimationFrame(C.current)}},[M,N]);let B=v.shots>0?Math.round(v.hits/v.shots*100):0,V=l(v.streak),H=Math.max(e,v.score),U=v.score>g&&v.score>0,W=u(v.score),G=v.score>=c,K=(0,a.jsxs)(`div`,{className:`aim-hud`,children:[(0,a.jsxs)(`div`,{className:`aim-hud-item`,children:[(0,a.jsx)(`span`,{className:`aim-hud-label`,children:`TIME`}),(0,a.jsxs)(`span`,{className:`aim-hud-val aim-hud-time`,style:{color:m===`playing`&&v.timeLeft<=s?`#f23f50`:`#f4f7fb`},children:[v.timeLeft.toFixed(1),`s`]})]}),(0,a.jsx)(`span`,{className:`aim-hud-div`,"aria-hidden":`true`}),(0,a.jsxs)(`div`,{className:`aim-hud-item`,children:[(0,a.jsx)(`span`,{className:`aim-hud-label`,children:`SCORE`}),(0,a.jsx)(`span`,{className:`aim-hud-val`,style:{color:v.score>=c?`#1ee683`:`#f4f7fb`},children:v.score})]}),(0,a.jsx)(`span`,{className:`aim-hud-div aim-hud-secondary`,"aria-hidden":`true`}),(0,a.jsxs)(`div`,{className:`aim-hud-item aim-hud-secondary`,children:[(0,a.jsx)(`span`,{className:`aim-hud-label`,children:`ACC%`}),(0,a.jsx)(`span`,{className:`aim-hud-val`,style:{color:`#f4f7fb`},children:v.shots>0?`${B}%`:`--`})]}),(0,a.jsx)(`span`,{className:`aim-hud-div aim-hud-secondary`,"aria-hidden":`true`}),(0,a.jsxs)(`div`,{className:`aim-hud-item aim-hud-secondary`,children:[(0,a.jsx)(`span`,{className:`aim-hud-label`,children:`COMBO`}),(0,a.jsx)(`span`,{className:`aim-hud-val`,style:{color:v.streak>=3?`#1ee683`:`#909cb0`},children:v.streak>0?`${v.streak}·x${V.toFixed(1)}`:`x1.0`})]}),(0,a.jsx)(`span`,{className:`aim-hud-div aim-hud-secondary`,"aria-hidden":`true`}),(0,a.jsxs)(`div`,{className:`aim-hud-item aim-hud-secondary`,children:[(0,a.jsx)(`span`,{className:`aim-hud-label`,children:`BEST`}),(0,a.jsx)(`span`,{className:`aim-hud-val`,style:{color:H>=c?`#1ee683`:`#f4f7fb`},children:H})]})]});return(0,a.jsxs)(r,{title:`圣诞像素练枪 · AIM LAB`,subtitle:`30 秒电竞热身 · 120 分解锁 RGB 圣诞手柄挂饰`,accent:`green`,onClose:n,rightSlot:K,children:[(0,a.jsx)(`style`,{children:`
        .aim-hud {
          display: flex;
          align-items: center;
          gap: 16px;
          font-family: var(--font-pixel);
        }
        .aim-hud-item {
          display: flex;
          align-items: baseline;
          gap: 6px;
        }
        .aim-hud-label {
          font-size: 10px;
          color: var(--c-mist);
        }
        .aim-hud-val {
          font-size: 14px;
        }
        .aim-hud-time {
          min-width: 48px;
        }
        .aim-hud-div {
          width: 1px;
          height: 16px;
          background: var(--c-line);
          flex-shrink: 0;
        }
        .aim-overlay {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 28px;
          padding: 28px 24px;
          text-align: center;
          overflow-y: auto;
        }
        .aim-record-banner {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 6px 16px;
          border: 1px solid #1ee683;
          background: rgba(20, 102, 65, 0.28);
          color: #1ee683;
          font-family: var(--font-pixel), var(--font-serif);
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.2em;
        }
        .aim-legend-row {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          width: min(840px, 90vw);
          border-top: 1px solid var(--c-line);
          border-bottom: 1px solid var(--c-line);
        }
        .aim-legend-cell {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          padding: 22px 16px;
          border-right: 1px solid var(--c-line);
        }
        .aim-legend-cell:last-child {
          border-right: none;
        }
        .aim-stats-row {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          width: min(760px, 90vw);
          border-top: 1px solid var(--c-line);
          border-bottom: 1px solid var(--c-line);
        }
        .aim-stat-cell {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          padding: 18px 12px;
          border-right: 1px solid var(--c-line);
        }
        .aim-stat-cell:last-child {
          border-right: none;
        }
        @media (max-width: 780px) {
          .aim-hud {
            gap: 10px;
          }
          .aim-hud-secondary {
            display: none !important;
          }
          .aim-overlay {
            gap: 18px;
            padding: 18px 16px;
          }
          .aim-legend-row {
            grid-template-columns: 1fr;
          }
          .aim-legend-cell {
            border-right: none;
            border-bottom: 1px solid var(--c-line);
            padding: 12px 10px;
            gap: 6px;
          }
          .aim-legend-cell:last-child {
            border-bottom: none;
          }
          .aim-stats-row {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .aim-stat-cell {
            border-bottom: 1px solid var(--c-line);
            padding: 14px 10px;
          }
          .aim-stat-cell:nth-child(2n) {
            border-right: none;
          }
          .aim-stat-cell:nth-last-child(-n+2) {
            border-bottom: none;
          }
        }
        @media (max-width: 540px) {
          .fs-stage[aria-label="圣诞像素练枪 · AIM LAB"] .fs-topbar {
            padding: 0 10px;
            gap: 8px;
            overflow: hidden;
          }
          .fs-stage[aria-label="圣诞像素练枪 · AIM LAB"] .fs-topbar > div:first-child {
            gap: 8px !important;
            overflow: hidden;
          }
          .fs-stage[aria-label="圣诞像素练枪 · AIM LAB"] .fs-back-btn {
            gap: 4px;
            font-size: 11px;
            white-space: nowrap;
            flex-shrink: 0;
          }
          .fs-stage[aria-label="圣诞像素练枪 · AIM LAB"] .fs-back-btn > span:first-child {
            font-size: 10px !important;
          }
          .fs-stage[aria-label="圣诞像素练枪 · AIM LAB"] .fs-title-block {
            gap: 6px;
            min-width: 0;
            overflow: hidden;
          }
          .fs-stage[aria-label="圣诞像素练枪 · AIM LAB"] .fs-title {
            font-size: 12px;
            letter-spacing: 0.04em;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .aim-hud {
            gap: 8px;
          }
          .aim-hud-item {
            flex-direction: column;
            align-items: flex-end;
            gap: 1px;
            line-height: 1.05;
          }
          .aim-hud-label {
            font-size: 8px;
          }
          .aim-hud-val {
            font-size: 12px;
          }
          .aim-hud-time {
            min-width: 38px;
            text-align: right;
          }
          .aim-hud-div {
            height: 20px;
          }
        }
      `}),(0,a.jsxs)(`div`,{ref:b,style:{position:`relative`,flex:1,minHeight:0,width:`100%`,height:`100%`,overflow:`hidden`,background:`#07090d`},children:[(0,a.jsx)(`canvas`,{ref:x,onPointerMove:L,onPointerLeave:R,onPointerDown:z,style:{width:`100%`,height:`100%`,display:`block`,cursor:m===`playing`?`none`:`default`,touchAction:`none`}}),m===`ready`&&(0,a.jsxs)(`div`,{className:`aim-overlay`,style:{background:`rgba(7, 9, 13, 0.88)`},children:[(0,a.jsxs)(`div`,{style:{display:`flex`,flexDirection:`column`,alignItems:`center`,gap:12},children:[(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:12,letterSpacing:`0.26em`,color:`#1ee683`},children:`TACTICAL WARMUP // 30.0 SEC ARENA`}),(0,a.jsx)(`h3`,{style:{margin:0,fontSize:`clamp(28px, 4.4vw, 48px)`,fontWeight:700,letterSpacing:`0.18em`,color:`#f4f7fb`},children:`圣诞像素练枪`}),(0,a.jsx)(`p`,{style:{margin:0,fontSize:14,color:`var(--c-mist)`,letterSpacing:`0.08em`},children:`全屏像素瞄准靶场 · 连击叠加最高 2.0x 倍率 · 120 分解锁「RGB 圣诞手柄挂饰」`})]}),(0,a.jsxs)(`div`,{className:`aim-legend-row`,children:[(0,a.jsxs)(`div`,{className:`aim-legend-cell`,children:[(0,a.jsx)(`span`,{"aria-hidden":`true`,style:{width:24,height:24,background:`#d62839`,border:`2px solid #f4f7fb`,display:`inline-block`}}),(0,a.jsx)(`span`,{style:{fontSize:15,fontWeight:700,color:`#f4f7fb`,letterSpacing:`0.08em`},children:`圣诞绯红球靶`}),(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:12,color:`#f23f50`},children:`+15 PTS · 标准漂移`})]}),(0,a.jsxs)(`div`,{className:`aim-legend-cell`,children:[(0,a.jsx)(`span`,{"aria-hidden":`true`,style:{width:22,height:22,background:`#1ee683`,border:`2px solid #146641`,display:`inline-block`}}),(0,a.jsx)(`span`,{style:{fontSize:15,fontWeight:700,color:`#f4f7fb`,letterSpacing:`0.08em`},children:`翡翠疾速横拉靶`}),(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:12,color:`#1ee683`},children:`+30 PTS · HEADSHOT`})]}),(0,a.jsxs)(`div`,{className:`aim-legend-cell`,children:[(0,a.jsx)(`span`,{"aria-hidden":`true`,style:{width:20,height:20,background:`#f4f7fb`,border:`4px solid #d62839`,transform:`rotate(45deg)`,display:`inline-block`}}),(0,a.jsx)(`span`,{style:{fontSize:15,fontWeight:700,color:`#f4f7fb`,letterSpacing:`0.08em`},children:`雪白菱形爆头星`}),(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:12,color:`#f4f7fb`},children:`+45 PTS · 限时瞬狙`})]})]}),(0,a.jsxs)(`div`,{style:{display:`flex`,flexDirection:`column`,alignItems:`center`,gap:10},children:[(0,a.jsx)(`button`,{type:`button`,className:`px-btn emerald`,onClick:P,style:{padding:`15px 54px`,fontSize:16,letterSpacing:`0.18em`},children:`开始热身`}),(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:10,letterSpacing:`0.14em`,color:`var(--c-mist)`},children:`SPACE / ENTER 快速开局`})]})]}),m===`finished`&&(0,a.jsxs)(`div`,{className:`aim-overlay`,style:{background:`rgba(7, 9, 13, 0.9)`},children:[U&&(0,a.jsxs)(`div`,{className:`aim-record-banner`,children:[(0,a.jsx)(`span`,{"aria-hidden":`true`,style:{width:6,height:6,background:`#1ee683`,display:`inline-block`}}),(0,a.jsx)(`span`,{children:`NEW RECORD · 新纪录`}),(0,a.jsx)(`span`,{"aria-hidden":`true`,style:{width:6,height:6,background:`#1ee683`,display:`inline-block`}})]}),(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:12,letterSpacing:`0.24em`,color:W.color,borderBottom:`2px solid ${W.lineColor}`,paddingBottom:6},children:W.tag}),(0,a.jsx)(`h3`,{style:{margin:0,fontSize:`clamp(28px, 4.6vw, 52px)`,fontWeight:700,letterSpacing:`0.12em`,color:W.color,lineHeight:1.25},children:W.title}),(0,a.jsxs)(`div`,{className:`aim-stats-row`,children:[(0,a.jsxs)(`div`,{className:`aim-stat-cell`,children:[(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:10,color:`var(--c-mist)`},children:`FINAL SCORE`}),(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:28,color:W.color},children:v.score})]}),(0,a.jsxs)(`div`,{className:`aim-stat-cell`,children:[(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:10,color:`var(--c-mist)`},children:`ACCURACY`}),(0,a.jsxs)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:28,color:`#f4f7fb`},children:[B,`%`]})]}),(0,a.jsxs)(`div`,{className:`aim-stat-cell`,children:[(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:10,color:`var(--c-mist)`},children:`MAX COMBO`}),(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:28,color:`#1ee683`},children:v.maxStreak})]}),(0,a.jsxs)(`div`,{className:`aim-stat-cell`,children:[(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:10,color:`var(--c-mist)`},children:`BEST RECORD`}),(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:28,color:U?`#1ee683`:`#f4f7fb`},children:H})]})]}),(0,a.jsx)(`div`,{style:{borderLeft:`3px solid ${G?`#1ee683`:`var(--c-mist)`}`,padding:`6px 18px`,fontSize:14,letterSpacing:`0.06em`,color:G?`#1ee683`:`var(--c-mist)`},children:G?`✓ 已达到 120 分 · 解锁圣诞树挂饰「RGB 圣诞手柄」`:`本局命中 ${v.hits} / ${v.shots} 发 · 距解锁「RGB 圣诞手柄挂饰」还差 ${c-v.score} 分`}),(0,a.jsxs)(`div`,{style:{display:`flex`,flexDirection:`column`,alignItems:`center`,gap:10,marginTop:6},children:[(0,a.jsxs)(`div`,{style:{display:`flex`,alignItems:`center`,flexWrap:`wrap`,justifyContent:`center`,gap:14},children:[(0,a.jsx)(`button`,{type:`button`,className:`px-btn emerald`,onClick:P,style:{padding:`13px 40px`,fontSize:15},children:`再来一局`}),(0,a.jsx)(`button`,{type:`button`,className:`px-btn ghost`,onClick:n,style:{padding:`13px 36px`,fontSize:15},children:`返回电竞房`})]}),(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:10,letterSpacing:`0.14em`,color:`var(--c-mist)`},children:`SPACE / ENTER 快速重开`})]})]})]})]})};export{p as AimLabModal};
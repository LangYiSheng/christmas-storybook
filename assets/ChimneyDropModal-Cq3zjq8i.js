import{_ as e,g as t,v as n}from"./index-D0Z0e64b.js";import{t as r}from"./FullscreenShell-esna2CU6.js";var i=n(e(),1),a=t(),o=45,s=5,c=.26,l=22,u=[{box:`#d62839`,ribbon:`#f4f7fb`},{box:`#146641`,ribbon:`#f4f7fb`},{box:`#f4f7fb`,ribbon:`#d62839`},{box:`#1ee683`,ribbon:`#07090d`}],d=[{wall:`#10141c`,roof:`#4a121b`},{wall:`#141924`,roof:`#0e3324`},{wall:`#171d29`,roof:`#21293a`},{wall:`#111620`,roof:`#3d1018`}];function f(e){let t=[];for(let n=0;n<e;n++)t.push({nx:Math.random(),ny:.03+Math.random()*.56,size:Math.random()>.72?3:2,phase:Math.random()*Math.PI*2,speed:1.4+Math.random()*2.4});return t}function p(e,t){return e>=12||t>=360?{title:`极光圣诞王牌领航员`,tag:`FLIGHT RANK S // AURORA ACE`,color:`#1ee683`}:e>=s?{title:`圣诞驯鹿王牌投递手`,tag:`FLIGHT RANK A // BELL UNLOCKED`,color:`#f4f7fb`}:{title:`雪夜见习空投员`,tag:`FLIGHT RANK C // KEEP FLYING`,color:`#909cb0`}}var m=({highScore:e,onFinish:t,onClose:n,playSfx:m})=>{let[h,g]=(0,i.useState)(`ready`),[_,v]=(0,i.useState)(e),[y,b]=(0,i.useState)(null),[x,S]=(0,i.useState)({timeLeft:o,delivered:0,score:0,streak:0,maxStreak:0}),C=(0,i.useRef)(null),w=(0,i.useRef)(null),T=(0,i.useRef)({w:1024,h:600}),E=(0,i.useRef)(null),D=(0,i.useRef)(`ready`),O=(0,i.useRef)(!1),k=(0,i.useRef)({up:!1,down:!1}),A=(0,i.useRef)(e),j=(0,i.useRef)(e),M=(0,i.useRef)(m),N=(0,i.useRef)(t);(0,i.useEffect)(()=>{M.current=m,N.current=t,A.current=e},[m,t,e]);let P=(0,i.useRef)({timeLeft:o,elapsed:0,delivered:0,score:0,streak:0,maxStreak:0,nextId:1,sleighAltFrac:.23,sleighY:138,dropCooldown:0,mountainScroll:0,forestScroll:0,sleighSparkTimer:0,houses:[],presents:[],particles:[],popups:[],stars:f(84),hudSyncAccum:0,houseCountSpawned:0}),F=(0,i.useCallback)(e=>{let t=P.current;t.houseCountSpawned+=1;let n=t.houseCountSpawned>2&&(t.houseCountSpawned%5==0||Math.random()<.22),r=148+Math.round(Math.random()*52),i=76+Math.round(Math.random()*34),a=36+Math.round(Math.random()*16),o=d[t.houseCountSpawned%d.length],s=n?54:46,c=38+Math.round(Math.random()*12),l=Math.round(r*(.26+Math.random()*.36));return{id:t.nextId++,x:e,width:r,bodyHeight:i,roofHeight:a,wallColor:o.wall,roofColor:n?`#0d3624`:o.roof,chimneyOffsetX:l,chimneyW:s,chimneyH:c,isVip:n,delivered:!1,litFlash:0,smokeTimer:Math.random()*.35}},[]),I=(0,i.useCallback)(()=>{let e=P.current,{w:t}=T.current;e.houses=[],e.houseCountSpawned=0;let n=Math.max(360,t*.36);for(;n<t+320;){let t=F(n);e.houses.push(t),n+=t.width+64+Math.round(Math.random()*44)}},[F]),L=(0,i.useCallback)(()=>{let e=P.current;S({timeLeft:Math.max(0,e.timeLeft),delivered:e.delivered,score:e.score,streak:e.streak,maxStreak:e.maxStreak})},[]),R=(0,i.useCallback)(()=>{M.current(`ui_click`);let e=P.current;O.current=!1,j.current=A.current,v(j.current),k.current.up=!1,k.current.down=!1,b(null),e.timeLeft=o,e.elapsed=0,e.delivered=0,e.score=0,e.streak=0,e.maxStreak=0,e.sleighAltFrac=.23,e.dropCooldown=0,e.presents=[],e.particles=[],e.popups=[],e.hudSyncAccum=0,I(),D.current=`playing`,g(`playing`),L()},[I,L]),z=(0,i.useCallback)(()=>{if(D.current!==`playing`)return;let e=P.current;if(e.dropCooldown>0)return;let{w:t}=T.current,n=Math.max(120,Math.min(260,t*.2)),r=165+(1-e.timeLeft/o)*42,i=Math.max(96,r*.56);e.dropCooldown=c,M.current(`gift_drop`);let a=u[e.nextId%u.length];e.presents.push({id:e.nextId++,x:n-10,y:e.sleighY+14,prevY:e.sleighY+14,vx:i,vy:30,rotation:0,vRot:(Math.random()>.5?1:-1)*(1.8+Math.random()*1.4),boxColor:a.box,ribbonColor:a.ribbon,trailTimer:0});for(let t=0;t<6;t++)e.particles.push({x:n-10,y:e.sleighY+12,vx:-24+Math.random()*52,vy:-22+Math.random()*34,size:3,color:t%2==0?`#f4f7fb`:`#1ee683`,life:0,maxLife:.32,gravity:30,kind:`pixel`})},[]);(0,i.useEffect)(()=>{let e=e=>{let t=e.target;if(!t||t.tagName!==`INPUT`&&t.tagName!==`TEXTAREA`&&t.tagName!==`SELECT`&&!t.isContentEditable){if(D.current===`ready`||D.current===`finished`){if(!e.repeat&&(e.code===`Space`||e.key===` `||e.key===`Enter`)){if(t&&t.tagName===`BUTTON`&&t.closest(`[role="dialog"]`))return;e.preventDefault(),R()}}else e.code===`Space`||e.key===` `?(e.preventDefault(),e.repeat||z()):e.key===`ArrowUp`||e.key===`w`||e.key===`W`?(e.preventDefault(),k.current.up=!0):(e.key===`ArrowDown`||e.key===`s`||e.key===`S`)&&(e.preventDefault(),k.current.down=!0)}},t=e=>{e.key===`ArrowUp`||e.key===`w`||e.key===`W`?k.current.up=!1:(e.key===`ArrowDown`||e.key===`s`||e.key===`S`)&&(k.current.down=!1)},n=()=>{k.current.up=!1,k.current.down=!1,b(null)};return window.addEventListener(`keydown`,e),window.addEventListener(`keyup`,t),window.addEventListener(`blur`,n),()=>{window.removeEventListener(`keydown`,e),window.removeEventListener(`keyup`,t),window.removeEventListener(`blur`,n)}},[z,R]),(0,i.useEffect)(()=>{let e=C.current,t=w.current;if(!e||!t)return;let n=t.getContext(`2d`);if(!n)return;let r=Math.min(window.devicePixelRatio||1,2),i=()=>{let n=e.getBoundingClientRect(),i=Math.max(360,Math.round(n.width)),a=Math.max(300,Math.round(n.height));r=Math.min(window.devicePixelRatio||1,2),T.current={w:i,h:a},t.width=Math.round(i*r),t.height=Math.round(a*r)};i(),I();let a=new ResizeObserver(i);a.observe(e);let c=performance.now(),u=(e,t,n)=>{let r=P.current,i=n?[`#1ee683`,`#f4f7fb`,`#146641`,`#f4f7fb`]:[`#d62839`,`#f4f7fb`,`#1ee683`,`#f23f50`],a=n?26:16;for(let n=0;n<a;n++){let a=-Math.PI*(.12+Math.random()*.76),o=80+Math.random()*190;r.particles.push({x:e,y:t,vx:Math.cos(a)*o,vy:Math.sin(a)*o,size:n%3==0?5:4,color:i[n%i.length],life:0,maxLife:.55+Math.random()*.35,gravity:220,kind:`pixel`})}},d=(e,t)=>{let n=P.current;for(let r=0;r<10;r++){let i=-Math.PI*(.08+Math.random()*.84),a=35+Math.random()*88;n.particles.push({x:e+(Math.random()-.5)*14,y:t,vx:Math.cos(i)*a,vy:Math.sin(i)*a,size:Math.random()>.4?4:3,color:r%2==0?`#f4f7fb`:`#909cb0`,life:0,maxLife:.4+Math.random()*.22,gravity:165,kind:`pixel`})}},f=(e,t,n,r)=>{let i=Math.round(n*.06),a=Math.round(n*.24);for(let n=0;n<t;n+=10){let t=Math.sin(n*.0085+r*.65),o=Math.cos(n*.015-r*.42),s=Math.max(0,(t+o)*.5);if(s<=.12)continue;let c=Math.round(Math.sin(n*.006+r*.5)*18),l=Math.round(a*(.35+s*.65)),u=i+c;e.fillStyle=`rgba(20, 102, 65, ${(s*.16).toFixed(3)})`,e.fillRect(n,u,8,l),e.fillStyle=`rgba(30, 230, 131, ${(s*.11).toFixed(3)})`,e.fillRect(n,u+Math.round(l*.22),8,Math.round(l*.28))}},p=(e,t,n,r,i)=>{e.fillStyle=`#0c1018`,e.beginPath(),e.moveTo(0,n);for(let i=-260;i<=t+260;i+=260){let t=i-r;e.lineTo(t,n-95),e.lineTo(t+115,n-196),e.lineTo(t+190,n-140),e.lineTo(t+260,n-105)}e.lineTo(t,n),e.closePath(),e.fill();let a=r*1.45%220;for(let r=-220;r<=t+220;r+=220){let t=Math.round(r-a),i=t+110,o=n-156;e.fillStyle=`#121824`,e.beginPath(),e.moveTo(t-10,n),e.lineTo(i,o),e.lineTo(t+220+10,n),e.closePath(),e.fill(),e.fillStyle=`rgba(244, 247, 251, 0.22)`,e.beginPath(),e.moveTo(i,o),e.lineTo(i-24,o+34),e.lineTo(i-6,o+26),e.lineTo(i+8,o+36),e.lineTo(i+20,o+28),e.closePath(),e.fill()}let o=i%64;for(let r=-64;r<=t+64;r+=64){let t=Math.round(r-o),i=34+(Math.round(r/64)*19%3+3)%3*10;e.fillStyle=`#0b2218`,e.fillRect(t+10,n-i,4,8),e.fillRect(t+6,n-i+8,12,10),e.fillRect(t+2,n-i+18,20,12),e.fillRect(t-2,n-i+30,28,i),e.fillStyle=`rgba(244, 247, 251, 0.32)`,e.fillRect(t+10,n-i,4,3)}},m=(e,t,n,r)=>{e.save(),e.translate(Math.round(t),Math.round(n));let i=e.createRadialGradient(18,0,4,18,0,62);i.addColorStop(0,`rgba(244, 247, 251, 0.14)`),i.addColorStop(1,`rgba(244, 247, 251, 0)`),e.fillStyle=i,e.beginPath(),e.arc(18,0,62,0,Math.PI*2),e.fill(),e.fillStyle=`#f4f7fb`,e.fillRect(-34,14,52,3),e.fillRect(16,9,5,6),e.fillRect(19,5,4,5),e.fillRect(-22,8,3,6),e.fillRect(4,8,3,6),e.fillStyle=`#7a121e`,e.fillRect(-32,0,46,10),e.fillStyle=`#d62839`,e.fillRect(-30,-2,42,10),e.fillRect(-35,-9,10,9),e.fillRect(8,-7,6,7),e.fillStyle=`#f4f7fb`,e.fillRect(-30,-2,42,2),e.fillRect(-30,7,42,2),e.fillStyle=`#1d2433`,e.fillRect(-28,-16,15,14),e.fillStyle=`#1ee683`,e.fillRect(-26,-21,7,6),e.fillStyle=`#f4f7fb`,e.fillRect(-24,-21,2,6),e.fillStyle=`#f23f50`,e.fillRect(-18,-19,6,5),e.fillStyle=`#f4f7fb`,e.fillRect(-16,-19,2,5),e.fillStyle=`#d62839`,e.fillRect(-10,-13,12,11),e.fillStyle=`#f4f7fb`,e.fillRect(-5,-13,2,11),e.fillStyle=`#f4f7fb`,e.fillRect(-8,-21,9,8),e.fillStyle=`#07090d`,e.fillRect(-2,-19,2,2),e.fillStyle=`#f4f7fb`,e.fillRect(-9,-15,11,5),e.fillStyle=`#d62839`,e.fillRect(-9,-25,10,4),e.fillStyle=`#f4f7fb`,e.fillRect(-10,-22,12,2),e.fillRect(-12,-24,3,3),e.strokeStyle=`rgba(244, 247, 251, 0.78)`,e.lineWidth=1.5,e.beginPath(),e.moveTo(10,-4),e.quadraticCurveTo(28,5,44,-6),e.stroke();let a=Math.round(Math.sin(r*13)*3);e.fillStyle=`#1c2230`,e.fillRect(40+a,4,3,10),e.fillRect(46-a,4,3,9),e.fillRect(54-a,4,3,10),e.fillRect(59+a,4,3,9),e.fillStyle=`#f4f7fb`,e.fillRect(40+a,12,3,2),e.fillRect(54-a,12,3,2),e.fillStyle=`#2b3446`,e.fillRect(39,-6,23,10),e.fillRect(58,-15,6,10),e.fillRect(59,-18,12,7),e.fillStyle=`#909cb0`,e.fillRect(43,0,14,3),e.fillStyle=`#f4f7fb`,e.fillRect(36,-6,3,3),e.fillStyle=`#d62839`,e.fillRect(57,-8,8,3),e.fillStyle=`#1ee683`,e.fillRect(61,-6,3,3),e.fillStyle=`#f4f7fb`,e.fillRect(60,-24,2,6),e.fillRect(58,-26,2,3),e.fillRect(63,-25,2,4),e.fillStyle=`#07090d`,e.fillRect(65,-16,2,2);let o=.8+Math.sin(r*10)*.2,s=e.createRadialGradient(72,-14,1,72,-14,14);s.addColorStop(0,`rgba(242, 63, 80, ${(.95*o).toFixed(3)})`),s.addColorStop(1,`rgba(214, 40, 57, 0)`),e.fillStyle=s,e.beginPath(),e.arc(72,-14,14,0,Math.PI*2),e.fill(),e.fillStyle=`#f23f50`,e.fillRect(70,-16,4,4),e.fillStyle=`#f4f7fb`,e.fillRect(71,-15,1,1),e.restore()},h=(e,t,n,r)=>{let i=Math.round(t.x),a=Math.round(n-t.bodyHeight),o=Math.round(t.x+t.chimneyOffsetX),s=Math.round(a-t.chimneyH);if(t.isVip){let n=.65+Math.sin(r*6)*.25,i=e.createRadialGradient(o+t.chimneyW/2,s,4,o+t.chimneyW/2,s,44);i.addColorStop(0,`rgba(30, 230, 131, ${(.48*n).toFixed(3)})`),i.addColorStop(1,`rgba(20, 102, 65, 0)`),e.fillStyle=i,e.beginPath(),e.arc(o+t.chimneyW/2,s,44,0,Math.PI*2),e.fill()}e.fillStyle=t.isVip?`#146641`:`#d62839`,e.fillRect(o,s,t.chimneyW,t.chimneyH+16),e.fillStyle=t.isVip?`#0a3824`:`#7a121e`,e.fillRect(o+t.chimneyW-8,s,8,t.chimneyH+16),e.fillStyle=t.isVip?`#1ee683`:`#07090d`;for(let n=s+8;n<s+t.chimneyH+10;n+=8)e.fillRect(o,n,t.chimneyW,1);e.fillStyle=t.isVip?`#1ee683`:`#f23f50`,e.fillRect(o-4,s-4,t.chimneyW+8,8),e.fillStyle=`#07090d`,e.fillRect(o+2,s-2,t.chimneyW-4,4),e.fillStyle=`#f4f7fb`,e.fillRect(o-4,s-6,10,3),e.fillRect(o+t.chimneyW-6,s-6,10,3),t.isVip&&!t.delivered?(e.font=`bold 11px "Silkscreen", monospace`,e.textAlign=`center`,e.fillStyle=`#1ee683`,e.fillText(`VIP +50`,o+t.chimneyW/2,s-14),e.textAlign=`left`):t.delivered&&(e.font=`bold 12px "Silkscreen", monospace`,e.textAlign=`center`,e.fillStyle=`#1ee683`,e.fillText(`✓`,o+t.chimneyW/2,s-12),e.textAlign=`left`),e.fillStyle=t.wallColor,e.fillRect(i,a,t.width,t.bodyHeight),e.strokeStyle=`rgba(244, 247, 251, 0.14)`,e.lineWidth=1,e.strokeRect(i+.5,a+.5,t.width-1,t.bodyHeight-1),e.fillStyle=t.roofColor,e.beginPath(),e.moveTo(i-10,a+4),e.lineTo(i+t.width/2,a-t.roofHeight),e.lineTo(i+t.width+10,a+4),e.closePath(),e.fill(),e.strokeStyle=`#f4f7fb`,e.lineWidth=6,e.lineCap=`square`,e.beginPath(),e.moveTo(i-8,a+2),e.lineTo(i+t.width/2,a-t.roofHeight+2),e.lineTo(i+t.width+8,a+2),e.stroke();let c=t.width>168?3:2,l=(t.width-c*22)/(c+1);for(let n=0;n<c;n++){let r=Math.round(i+l*(n+1)+22*n),o=Math.round(a+20);if(t.delivered){let n=e.createRadialGradient(r+11,o+12,2,r+11,o+12,28+t.litFlash*16);n.addColorStop(0,t.isVip?`rgba(30, 230, 131, 0.55)`:`rgba(244, 247, 251, 0.45)`),n.addColorStop(1,`rgba(7, 9, 13, 0)`),e.fillStyle=n,e.beginPath(),e.arc(r+11,o+12,28+t.litFlash*16,0,Math.PI*2),e.fill()}e.fillStyle=`#07090d`,e.fillRect(r-2,o-2,26,28),e.fillStyle=t.delivered?t.isVip?`#1ee683`:`#f4f7fb`:`#1c2434`,e.fillRect(r,o,22,24),e.fillStyle=`#07090d`,e.fillRect(r+11-1,o,2,24),e.fillRect(r,o+12-1,22,2)}let u=Math.round(i+t.width/2-9),d=n-28;e.fillStyle=`#07090d`,e.fillRect(u,d,18,28),e.fillStyle=t.delivered?t.isVip?`#1ee683`:`#f4f7fb`:`#909cb0`,e.fillRect(u+13,d+14,3,3)},_=e=>{let t=Math.min(.05,(e-c)/1e3);c=e;let i=P.current,{w:a,h:v}=T.current,y=v-l,x=Math.max(120,Math.min(260,a*.2)),S=Math.max(540,v*1.15);i.elapsed+=t;let C=1-i.timeLeft/o,w=D.current===`playing`?165+C*42:48;i.mountainScroll=(i.mountainScroll+w*.2*t)%260,i.forestScroll=(i.forestScroll+w*.45*t)%64,D.current===`playing`&&(k.current.up&&(i.sleighAltFrac=Math.max(.13,i.sleighAltFrac-.36*t)),k.current.down&&(i.sleighAltFrac=Math.min(.42,i.sleighAltFrac+.36*t))),i.sleighY=Math.min(y-220,Math.max(66,v*i.sleighAltFrac))+Math.sin(i.elapsed*3.1)*7,i.sleighSparkTimer-=t,i.sleighSparkTimer<=0&&(i.sleighSparkTimer=.075,i.particles.push({x:x-32,y:i.sleighY+12+(Math.random()-.5)*6,vx:-w*.55,vy:(Math.random()-.5)*14,size:Math.random()>.5?3:2,color:Math.random()>.35?`#f4f7fb`:`#1ee683`,life:0,maxLife:.46,gravity:6,kind:`pixel`}));for(let e=i.houses.length-1;e>=0;e--){let n=i.houses[e];n.x-=w*t,n.litFlash>0&&(n.litFlash=Math.max(0,n.litFlash-t*1.8));let r=y-n.bodyHeight;n.smokeTimer-=t,n.smokeTimer<=0&&(n.smokeTimer=n.isVip?.26:.4,i.particles.push({x:n.x+n.chimneyOffsetX+n.chimneyW/2+(Math.random()-.5)*8,y:r-n.chimneyH-6,vx:-w*.34-Math.random()*14,vy:-26-Math.random()*16,size:n.isVip?7:8,color:n.isVip?`#1ee683`:`#f4f7fb`,life:0,maxLife:1.05,gravity:-6,kind:`smoke`})),n.x+n.width<-80&&i.houses.splice(e,1)}let A=0;for(let e of i.houses)e.x+e.width>A&&(A=e.x+e.width);for(;A<a+280;){let e=60+Math.round(Math.random()*48),t=F(A+e);i.houses.push(t),A=t.x+t.width}if(D.current===`playing`){if(i.dropCooldown=Math.max(0,i.dropCooldown-t),i.timeLeft-=t,i.timeLeft<=0)i.timeLeft=0,k.current.up=!1,k.current.down=!1,b(null),D.current=`finished`,g(`finished`),L(),O.current||(O.current=!0,N.current(i.delivered,i.score,i.delivered>=s));else{for(let e=i.presents.length-1;e>=0;e--){let n=i.presents[e];n.prevY=n.y,n.vy+=S*t,n.x+=n.vx*t,n.y+=n.vy*t,n.rotation+=n.vRot*t,n.trailTimer-=t,n.trailTimer<=0&&(n.trailTimer=.045,i.particles.push({x:n.x,y:n.y,vx:-20,vy:-8,size:2,color:`#f4f7fb`,life:0,maxLife:.24,gravity:0,kind:`pixel`}));let r=!1;for(let e of i.houses){let t=y-e.bodyHeight,a=e.x+e.chimneyOffsetX-6,o=e.x+e.chimneyOffsetX+e.chimneyW+6,s=t-e.chimneyH;if(n.x>=a&&n.x<=o&&n.vy>0&&n.prevY<=s+14&&n.y>=s-4){r=!0,M.current(`gift_score`),i.delivered+=1,i.streak+=1,i.streak>i.maxStreak&&(i.maxStreak=i.streak);let t=(e.isVip?50:20)+(i.streak>=3?5:0);i.score+=t,e.delivered=!0,e.litFlash=1;let n=e.x+e.chimneyOffsetX+e.chimneyW/2;u(n,s-2,e.isVip),i.popups.push({x:n,y:s-16,text:`+${t}`,subtext:e.isVip?`VIP CHIMNEY`:i.streak>=3?`STREAK x${i.streak}`:void 0,color:e.isVip?`#1ee683`:`#f4f7fb`,life:0,maxLife:.85}),L();break}}if(!r)for(let e of i.houses){let t=y-e.bodyHeight;if(n.x>=e.x-6&&n.x<=e.x+e.width+6){let a=e.x+e.width/2,o=Math.min(1,Math.abs(n.x-a)/(e.width/2+8)),s=t-e.roofHeight*(1-o);if(n.y>=s){r=!0,i.streak=0,M.current(`snowball_hit`),d(n.x,s),L();break}}}!r&&n.y>=y-4&&(r=!0,i.streak=0,M.current(`snowball_hit`),d(n.x,y-4),L()),(r||n.x>a+60)&&i.presents.splice(e,1)}i.hudSyncAccum+=t,i.hudSyncAccum>=.08&&(i.hudSyncAccum=0,L())}}for(let e=i.particles.length-1;e>=0;e--){let n=i.particles[e];n.life+=t,n.life>=n.maxLife?i.particles.splice(e,1):(n.x+=n.vx*t,n.y+=n.vy*t,n.vy+=n.gravity*t)}for(let e=i.popups.length-1;e>=0;e--){let n=i.popups[e];n.life+=t,n.life>=n.maxLife?i.popups.splice(e,1):n.y-=34*t}let j=null,I=0;if(D.current===`playing`){let e=x-10,t=i.sleighY+14,n=Math.max(96,w*.56),r=1/0;for(let o of i.houses){if(o.delivered)continue;let i=o.x+o.chimneyOffsetX;if(i+o.chimneyW<0||i>a+24)continue;let s=y-o.bodyHeight-o.chimneyH-t;if(s<=0)continue;let c=900+2*S*s,l=(-30+Math.sqrt(c))/S;if(l<=0)continue;let u=e+n*l,d=o.x-w*l,f=d+o.chimneyOffsetX-6,p=d+o.chimneyOffsetX+o.chimneyW+6;if(u>=f&&u<=p){let e=Math.abs(u-(f+p)*.5);e<r&&(r=e,j=o,I=l)}}}n.setTransform(r,0,0,r,0,0),n.fillStyle=`#07090d`,n.fillRect(0,0,a,v),f(n,a,v,i.elapsed);for(let e of i.stars){let t=.25+.65*(.5+.5*Math.sin(i.elapsed*e.speed+e.phase));n.fillStyle=`rgba(244, 247, 251, ${t.toFixed(2)})`,n.fillRect(Math.round(e.nx*a),Math.round(e.ny*v),e.size,e.size)}p(n,a,y,i.mountainScroll,i.forestScroll);for(let e of i.particles){if(e.kind!==`smoke`)continue;let t=e.life/e.maxLife,r=Math.max(0,(1-t)*.45),i=Math.round(e.size*(.8+t*1.1));n.save(),n.globalAlpha=r,n.fillStyle=e.color,n.fillRect(Math.round(e.x-i/2),Math.round(e.y-i/2),i,i),n.restore()}for(let e of i.houses)h(n,e,y,i.elapsed);if(j){let e=Math.round(y-j.bodyHeight),t=Math.round(j.x+j.chimneyOffsetX),r=Math.round(e-j.chimneyH),a=j.chimneyW,o=Math.floor(i.elapsed*9)%2==0?0:2,s=9+o,c=9+o,l=10+Math.round(o*.5),u=t-s,d=t+a+s,f=r-c,p=r+l;n.save(),n.fillStyle=`#07090d`,n.fillRect(u-1,f-1,12,4),n.fillRect(u-1,f-1,4,12),n.fillRect(d-10-1,f-1,12,4),n.fillRect(d-3,f-1,4,12),n.fillRect(u-1,p-3,12,4),n.fillRect(u-1,p-10-1,4,12),n.fillRect(d-10-1,p-3,12,4),n.fillRect(d-3,p-10-1,4,12),n.fillStyle=`#1ee683`,n.fillRect(u,f,10,2),n.fillRect(u,f,2,10),n.fillRect(d-10,f,10,2),n.fillRect(d-2,f,2,10),n.fillRect(u,p-2,10,2),n.fillRect(u,p-10,2,10),n.fillRect(d-10,p-2,10,2),n.fillRect(d-2,p-10,2,10),n.fillStyle=`#f4f7fb`,n.fillRect(u+2,f+2,2,2),n.fillRect(d-4,f+2,2,2),n.fillRect(u+2,p-4,2,2),n.fillRect(d-4,p-4,2,2),n.fillStyle=`rgba(30, 230, 131, 0.58)`,n.fillRect(t-2,r-2,a+4,2);let m=j.isVip?r-28:f-6;n.font=`bold 10px "Silkscreen", monospace`,n.textAlign=`center`,n.fillStyle=`#07090d`,n.fillText(`[ LOCK ]`,Math.round(t+a/2)+1,m+1),n.fillStyle=o===0?`#1ee683`:`#f4f7fb`,n.fillText(`[ LOCK ]`,Math.round(t+a/2),m),n.textAlign=`left`,n.restore()}if(n.fillStyle=`#151a24`,n.fillRect(0,y,a,v-y),n.fillStyle=`#f4f7fb`,n.fillRect(0,y,a,5),n.fillStyle=`#909cb0`,n.fillRect(0,y+5,a,2),D.current===`playing`){let e=Math.max(96,w*.56),t=j?6:5,r=j?Math.min(I*.88,.72):.55;for(let a=1;a<=t;a++){let o=a/t*r,s=x-10+e*o,c=i.sleighY+14+30*o+.5*S*o*o;if(c<y-12){if(j){let e=Math.max(.48,.94-a*.07);n.fillStyle=`rgba(30, 230, 131, ${e.toFixed(2)})`,n.fillRect(Math.round(s-2),Math.round(c-2),4,4),n.fillStyle=`rgba(244, 247, 251, 0.88)`,n.fillRect(Math.round(s-1),Math.round(c-1),2,2)}else n.fillStyle=`rgba(244, 247, 251, ${(.36-a*.05).toFixed(2)})`,n.fillRect(Math.round(s-1),Math.round(c-1),3,3)}}}for(let e of i.presents)n.save(),n.translate(Math.round(e.x),Math.round(e.y)),n.rotate(e.rotation),n.fillStyle=`#07090d`,n.fillRect(-9,-9,18,18),n.fillStyle=e.boxColor,n.fillRect(-7,-7,14,14),n.fillStyle=e.ribbonColor,n.fillRect(-2,-7,4,14),n.fillRect(-7,-2,14,4),n.fillRect(-4,-10,3,3),n.fillRect(1,-10,3,3),n.restore();m(n,x,i.sleighY,i.elapsed);for(let e of i.particles){if(e.kind!==`pixel`)continue;let t=Math.max(0,1-e.life/e.maxLife);n.save(),n.globalAlpha=t,n.fillStyle=e.color,n.fillRect(Math.round(e.x-e.size/2),Math.round(e.y-e.size/2),e.size,e.size),n.restore()}n.textAlign=`center`;for(let e of i.popups){let t=Math.max(0,1-e.life/e.maxLife);n.save(),n.globalAlpha=t,n.font=`bold 16px "Silkscreen", monospace`,n.fillStyle=`#07090d`,n.fillText(e.text,Math.round(e.x)+2,Math.round(e.y)+2),n.fillStyle=e.color,n.fillText(e.text,Math.round(e.x),Math.round(e.y)),e.subtext&&(n.font=`bold 10px "Silkscreen", monospace`,n.fillStyle=`#f4f7fb`,n.fillText(e.subtext,Math.round(e.x),Math.round(e.y-16))),n.restore()}n.textAlign=`left`,n.fillStyle=j?`rgba(30, 230, 131, 0.55)`:`rgba(244, 247, 251, 0.28)`,n.fillRect(18,18,18,2),n.fillRect(18,18,2,18),n.fillRect(a-18-18,18,18,2),n.fillRect(a-18-2,18,2,18),n.fillRect(18,v-18-2,18,2),n.fillRect(18,v-18-18,2,18),n.fillRect(a-18-18,v-18-2,18,2),n.fillRect(a-18-2,v-18-18,2,18),n.fillStyle=`rgba(244, 247, 251, 0.18)`;for(let e=Math.round(v*.14);e<=Math.round(v*.44);e+=16)n.fillRect(20,e,6,1);n.fillStyle=j?`#1ee683`:`#f4f7fb`,n.fillRect(20,Math.round(i.sleighY),12,2),E.current=requestAnimationFrame(_)};return E.current=requestAnimationFrame(_),()=>{a.disconnect(),E.current!==null&&cancelAnimationFrame(E.current)}},[F,I,L]);let B=Math.max(e,x.score),V=x.score>_&&x.score>0,H=p(x.delivered,x.score),U=x.delivered>=s,W=(0,a.jsxs)(`div`,{className:`ch-hud`,children:[(0,a.jsxs)(`div`,{className:`ch-hud-item`,children:[(0,a.jsx)(`span`,{className:`ch-hud-label`,children:`TIME`}),(0,a.jsxs)(`span`,{className:`ch-hud-val ch-hud-time`,style:{color:h===`playing`&&x.timeLeft<=8?`#f23f50`:`#f4f7fb`},children:[x.timeLeft.toFixed(1),`s`]})]}),(0,a.jsx)(`span`,{className:`ch-hud-div`,"aria-hidden":`true`}),(0,a.jsxs)(`div`,{className:`ch-hud-item`,children:[(0,a.jsx)(`span`,{className:`ch-hud-label`,children:`DELIVERED`}),(0,a.jsxs)(`span`,{className:`ch-hud-val`,style:{color:U?`#1ee683`:`#f4f7fb`},children:[x.delivered,`/`,s]})]}),(0,a.jsx)(`span`,{className:`ch-hud-div`,"aria-hidden":`true`}),(0,a.jsxs)(`div`,{className:`ch-hud-item`,children:[(0,a.jsx)(`span`,{className:`ch-hud-label`,children:`SCORE`}),(0,a.jsx)(`span`,{className:`ch-hud-val`,style:{color:`#f4f7fb`},children:x.score})]}),(0,a.jsx)(`span`,{className:`ch-hud-div ch-hud-secondary`,"aria-hidden":`true`}),(0,a.jsxs)(`div`,{className:`ch-hud-item ch-hud-secondary`,children:[(0,a.jsx)(`span`,{className:`ch-hud-label`,children:`STREAK`}),(0,a.jsxs)(`span`,{className:`ch-hud-val`,style:{color:x.streak>=3?`#1ee683`:`#909cb0`},children:[`x`,x.streak]})]}),(0,a.jsx)(`span`,{className:`ch-hud-div ch-hud-secondary`,"aria-hidden":`true`}),(0,a.jsxs)(`div`,{className:`ch-hud-item ch-hud-secondary`,children:[(0,a.jsx)(`span`,{className:`ch-hud-label`,children:`BEST`}),(0,a.jsx)(`span`,{className:`ch-hud-val`,style:{color:B>0?`#1ee683`:`#f4f7fb`},children:B})]})]});return(0,a.jsxs)(r,{title:`望远镜 · 烟囱空投`,subtitle:`45 秒高空派送 · 送达 5 个烟囱解锁驯鹿铃铛挂饰`,accent:`white`,onClose:n,rightSlot:W,children:[(0,a.jsx)(`style`,{children:`
        .ch-hud {
          display: flex;
          align-items: center;
          gap: 16px;
          font-family: var(--font-pixel);
        }
        .ch-hud-item {
          display: flex;
          align-items: baseline;
          gap: 6px;
        }
        .ch-hud-label {
          font-size: 10px;
          color: var(--c-mist);
        }
        .ch-hud-val {
          font-size: 14px;
        }
        .ch-hud-time {
          min-width: 48px;
        }
        .ch-hud-div {
          width: 1px;
          height: 16px;
          background: var(--c-line);
          flex-shrink: 0;
        }
        .ch-overlay {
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
        .ch-record-banner {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 16px;
          border: 1px solid #1ee683;
          background: rgba(20, 102, 65, 0.28);
          color: #1ee683;
          font-family: var(--font-pixel), var(--font-serif);
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.16em;
        }
        .ch-touch-alt {
          display: none;
          position: absolute;
          right: 16px;
          bottom: 26px;
          z-index: 4;
          flex-direction: column;
          gap: 8px;
        }
        .ch-touch-alt-btn {
          min-width: 78px;
          padding: 10px 12px;
          border: 2px solid rgba(244, 247, 251, 0.56);
          background: rgba(7, 9, 13, 0.78);
          color: #f4f7fb;
          font-family: var(--font-pixel), var(--font-serif);
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.08em;
          line-height: 1;
          cursor: pointer;
          user-select: none;
          -webkit-user-select: none;
          touch-action: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
        }
        .ch-touch-alt-btn.active {
          border-color: #1ee683;
          background: rgba(20, 102, 65, 0.56);
          color: #1ee683;
        }
        .ch-touch-hint {
          display: none;
        }
        .ch-brief-row {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          width: min(840px, 90vw);
          border-top: 1px solid var(--c-line);
          border-bottom: 1px solid var(--c-line);
        }
        .ch-brief-cell {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          padding: 20px 14px;
          border-right: 1px solid var(--c-line);
        }
        .ch-brief-cell:last-child {
          border-right: none;
        }
        .ch-stats-row {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          width: min(760px, 90vw);
          border-top: 1px solid var(--c-line);
          border-bottom: 1px solid var(--c-line);
        }
        .ch-stat-cell {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          padding: 18px 12px;
          border-right: 1px solid var(--c-line);
        }
        .ch-stat-cell:last-child {
          border-right: none;
        }
        @media (max-width: 780px), (pointer: coarse) {
          .ch-touch-alt {
            display: flex;
          }
          .ch-desktop-legend {
            display: none !important;
          }
          .ch-touch-hint {
            display: inline-flex;
          }
        }
        @media (max-width: 780px) {
          .ch-hud {
            gap: 10px;
          }
          .ch-hud-secondary {
            display: none !important;
          }
          .ch-overlay {
            gap: 18px;
            padding: 18px 16px;
          }
          .ch-brief-row {
            grid-template-columns: 1fr;
          }
          .ch-brief-cell {
            border-right: none;
            border-bottom: 1px solid var(--c-line);
            padding: 12px 10px;
            gap: 6px;
          }
          .ch-brief-cell:last-child {
            border-bottom: none;
          }
          .ch-stats-row {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .ch-stat-cell {
            border-bottom: 1px solid var(--c-line);
            padding: 14px 10px;
          }
          .ch-stat-cell:nth-child(2n) {
            border-right: none;
          }
          .ch-stat-cell:nth-last-child(-n+2) {
            border-bottom: none;
          }
        }
        @media (max-width: 560px) {
          .fs-stage[aria-label="望远镜 · 烟囱空投"] .fs-topbar {
            padding: 0 10px;
            gap: 8px;
            overflow: hidden;
          }
          .fs-stage[aria-label="望远镜 · 烟囱空投"] .fs-topbar > div:first-child {
            gap: 8px !important;
            overflow: hidden;
          }
          .fs-stage[aria-label="望远镜 · 烟囱空投"] .fs-back-btn {
            gap: 4px;
            font-size: 11px;
            white-space: nowrap;
            flex-shrink: 0;
          }
          .fs-stage[aria-label="望远镜 · 烟囱空投"] .fs-back-btn > span:first-child {
            font-size: 10px !important;
          }
          .fs-stage[aria-label="望远镜 · 烟囱空投"] .fs-title-block {
            gap: 5px;
            min-width: 0;
            overflow: hidden;
          }
          .fs-stage[aria-label="望远镜 · 烟囱空投"] .fs-title {
            font-size: 11.5px;
            letter-spacing: 0.04em;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .ch-hud {
            gap: 6px;
          }
          .ch-hud-item {
            flex-direction: column;
            align-items: flex-end;
            gap: 1px;
            line-height: 1.05;
          }
          .ch-hud-label {
            font-size: 7.5px;
          }
          .ch-hud-val {
            font-size: 11.5px;
          }
          .ch-hud-time {
            min-width: 36px;
            text-align: right;
          }
          .ch-hud-div {
            height: 20px;
          }
        }
      `}),(0,a.jsxs)(`div`,{ref:C,style:{position:`relative`,flex:1,minHeight:0,width:`100%`,height:`100%`,overflow:`hidden`,background:`#07090d`},children:[(0,a.jsx)(`canvas`,{ref:w,onPointerDown:e=>{D.current===`playing`&&(e.preventDefault(),z())},style:{width:`100%`,height:`100%`,display:`block`,cursor:h===`playing`?`crosshair`:`default`,touchAction:`none`}}),(0,a.jsx)(`div`,{"aria-hidden":`true`,style:{position:`absolute`,inset:0,pointerEvents:`none`,background:`radial-gradient(ellipse 78% 76% at 50% 50%, transparent 56%, rgba(7, 9, 13, 0.72) 100%)`}}),h===`playing`&&(0,a.jsxs)(`div`,{className:`ch-desktop-legend`,"aria-hidden":`true`,style:{position:`absolute`,left:28,bottom:30,pointerEvents:`none`,display:`flex`,alignItems:`center`,gap:16,fontFamily:`var(--font-pixel)`,fontSize:11,letterSpacing:`0.1em`,color:`rgba(244, 247, 251, 0.66)`,textShadow:`0 2px 0 #07090d`},children:[(0,a.jsx)(`span`,{children:`CLICK / SPACE 空投礼物`}),(0,a.jsx)(`span`,{style:{opacity:.35},children:`|`}),(0,a.jsx)(`span`,{children:`↑↓ / W S 调节飞行高度`})]}),h===`playing`&&(0,a.jsx)(`div`,{className:`ch-touch-hint`,"aria-hidden":`true`,style:{position:`absolute`,left:22,bottom:32,pointerEvents:`none`,fontFamily:`var(--font-pixel)`,fontSize:10,letterSpacing:`0.08em`,color:`rgba(244, 247, 251, 0.7)`,textShadow:`0 2px 0 #07090d`},children:`点击画面空投 · 瞄准 [ LOCK ]`}),h===`playing`&&(0,a.jsxs)(`div`,{className:`ch-touch-alt`,onPointerDown:e=>e.stopPropagation(),onClick:e=>e.stopPropagation(),children:[(0,a.jsxs)(`button`,{type:`button`,className:`ch-touch-alt-btn${y===`up`?` active`:``}`,"aria-label":`升高雪橇`,onPointerDown:e=>{e.stopPropagation(),e.preventDefault(),e.currentTarget.setPointerCapture(e.pointerId),k.current.up=!0,k.current.down=!1,b(`up`)},onPointerUp:e=>{e.stopPropagation(),k.current.up=!1,b(e=>e===`up`?null:e)},onPointerCancel:e=>{e.stopPropagation(),k.current.up=!1,b(e=>e===`up`?null:e)},onLostPointerCapture:()=>{k.current.up=!1,b(e=>e===`up`?null:e)},onClick:e=>e.stopPropagation(),children:[(0,a.jsx)(`span`,{children:`▲`}),(0,a.jsx)(`span`,{children:`升高`})]}),(0,a.jsxs)(`button`,{type:`button`,className:`ch-touch-alt-btn${y===`down`?` active`:``}`,"aria-label":`降低雪橇`,onPointerDown:e=>{e.stopPropagation(),e.preventDefault(),e.currentTarget.setPointerCapture(e.pointerId),k.current.down=!0,k.current.up=!1,b(`down`)},onPointerUp:e=>{e.stopPropagation(),k.current.down=!1,b(e=>e===`down`?null:e)},onPointerCancel:e=>{e.stopPropagation(),k.current.down=!1,b(e=>e===`down`?null:e)},onLostPointerCapture:()=>{k.current.down=!1,b(e=>e===`down`?null:e)},onClick:e=>e.stopPropagation(),children:[(0,a.jsx)(`span`,{children:`▼`}),(0,a.jsx)(`span`,{children:`降低`})]})]}),h===`ready`&&(0,a.jsxs)(`div`,{className:`ch-overlay`,style:{background:`rgba(7, 9, 13, 0.84)`},children:[(0,a.jsxs)(`div`,{style:{display:`flex`,flexDirection:`column`,alignItems:`center`,gap:12},children:[(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:12,letterSpacing:`0.26em`,color:`#f4f7fb`},children:`BALCONY TELESCOPE // 45.0 SEC AIRDROP`}),(0,a.jsx)(`h3`,{style:{margin:0,fontSize:`clamp(28px, 4.4vw, 48px)`,fontWeight:700,letterSpacing:`0.16em`,color:`#f4f7fb`},children:`望远镜 · 烟囱空投`}),(0,a.jsx)(`p`,{style:{margin:0,fontSize:14,color:`var(--c-mist)`,letterSpacing:`0.08em`},children:`透过阳台望远镜指挥圣诞雪橇，顺着抛物线把礼物精准投入雪村烟囱`})]}),(0,a.jsxs)(`div`,{className:`ch-brief-row`,children:[(0,a.jsxs)(`div`,{className:`ch-brief-cell`,children:[(0,a.jsx)(`span`,{"aria-hidden":`true`,style:{width:24,height:18,background:`#d62839`,borderTop:`3px solid #f4f7fb`,display:`inline-block`}}),(0,a.jsx)(`span`,{style:{fontSize:15,fontWeight:700,color:`#f4f7fb`,letterSpacing:`0.08em`},children:`绯红砖烟囱`}),(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:12,color:`#f23f50`},children:`+20 PTS · 精准投入`})]}),(0,a.jsxs)(`div`,{className:`ch-brief-cell`,children:[(0,a.jsx)(`span`,{"aria-hidden":`true`,style:{width:26,height:18,background:`#146641`,borderTop:`3px solid #1ee683`,display:`inline-block`}}),(0,a.jsx)(`span`,{style:{fontSize:15,fontWeight:700,color:`#f4f7fb`,letterSpacing:`0.08em`},children:`翡翠 VIP 烟囱`}),(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:12,color:`#1ee683`},children:`+50 PTS · 稀有高分`})]}),(0,a.jsxs)(`div`,{className:`ch-brief-cell`,children:[(0,a.jsx)(`span`,{"aria-hidden":`true`,style:{width:18,height:18,border:`2px solid #1ee683`,display:`inline-block`}}),(0,a.jsx)(`span`,{style:{fontSize:15,fontWeight:700,color:`#f4f7fb`,letterSpacing:`0.08em`},children:`锁定空投`}),(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:11,color:`#1ee683`},children:`[ LOCK ] 亮起即投 · ↑↓ 调高`})]})]}),(0,a.jsxs)(`div`,{style:{display:`flex`,flexDirection:`column`,alignItems:`center`,gap:10},children:[(0,a.jsx)(`button`,{type:`button`,className:`px-btn crimson`,onClick:R,style:{padding:`15px 54px`,fontSize:16,letterSpacing:`0.18em`},children:`起飞派送`}),(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:10,letterSpacing:`0.14em`,color:`var(--c-mist)`},children:`SPACE / ENTER 快速起飞`})]})]}),h===`finished`&&(0,a.jsxs)(`div`,{className:`ch-overlay`,style:{background:`rgba(7, 9, 13, 0.9)`},children:[V&&(0,a.jsx)(`div`,{className:`ch-record-banner`,children:`★ NEW RECORD · 刷新空投纪录 ★`}),(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:12,letterSpacing:`0.24em`,color:H.color,borderBottom:`2px solid ${H.color}`,paddingBottom:6},children:H.tag}),(0,a.jsx)(`h3`,{style:{margin:0,fontSize:`clamp(28px, 4.4vw, 50px)`,fontWeight:700,letterSpacing:`0.14em`,color:H.color},children:H.title}),(0,a.jsxs)(`div`,{className:`ch-stats-row`,children:[(0,a.jsxs)(`div`,{className:`ch-stat-cell`,children:[(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:10,color:`var(--c-mist)`},children:`DELIVERED`}),(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:28,color:U?`#1ee683`:`#f4f7fb`},children:x.delivered})]}),(0,a.jsxs)(`div`,{className:`ch-stat-cell`,children:[(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:10,color:`var(--c-mist)`},children:`SCORE`}),(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:28,color:`#f4f7fb`},children:x.score})]}),(0,a.jsxs)(`div`,{className:`ch-stat-cell`,children:[(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:10,color:`var(--c-mist)`},children:`MAX STREAK`}),(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:28,color:`#1ee683`},children:x.maxStreak})]}),(0,a.jsxs)(`div`,{className:`ch-stat-cell`,children:[(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:10,color:`var(--c-mist)`},children:`BEST SCORE`}),(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:28,color:V?`#1ee683`:`#f4f7fb`},children:B})]})]}),(0,a.jsx)(`div`,{style:{borderLeft:`3px solid ${U?`#1ee683`:`var(--c-mist)`}`,padding:`6px 18px`,fontSize:14,letterSpacing:`0.06em`,color:U?`#1ee683`:`var(--c-mist)`},children:U?`✓ 已成功送达 5 个以上烟囱 · 解锁圣诞树挂饰「驯鹿铃铛」`:`本趟送达 ${x.delivered} 个烟囱 · 再送达 ${s-x.delivered} 个即可解锁「驯鹿铃铛挂饰」`}),(0,a.jsxs)(`div`,{style:{display:`flex`,flexDirection:`column`,alignItems:`center`,gap:10,marginTop:6},children:[(0,a.jsxs)(`div`,{style:{display:`flex`,alignItems:`center`,flexWrap:`wrap`,justifyContent:`center`,gap:14},children:[(0,a.jsx)(`button`,{type:`button`,className:`px-btn crimson`,onClick:R,style:{padding:`13px 40px`,fontSize:15},children:`再飞一趟`}),(0,a.jsx)(`button`,{type:`button`,className:`px-btn ghost`,onClick:n,style:{padding:`13px 36px`,fontSize:15},children:`回到阳台`})]}),(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:10,letterSpacing:`0.14em`,color:`var(--c-mist)`},children:`SPACE / ENTER 再飞一趟`})]})]})]})]})};export{m as ChimneyDropModal};
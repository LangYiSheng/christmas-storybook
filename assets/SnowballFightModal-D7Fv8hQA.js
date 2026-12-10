import{_ as e,g as t,v as n}from"./index-D0Z0e64b.js";import{t as r}from"./FullscreenShell-esna2CU6.js";var i=n(e(),1),a=t(),o=680,s=360,c=30,l=8,u=.024,d=80,f=.22,p=.095;function m(e,t){let n=Math.max(.76,Math.min(1.22,Math.min(t/370,e/560)));return{horizonY:Math.round(t*.5),unitScale:n,lanes:{1:{baseY:Math.round(t*.495),ridgeY:Math.round(t*.525),scale:.84*n},2:{baseY:Math.round(t*.645),ridgeY:Math.round(t*.675),scale:.98*n},3:{baseY:Math.round(t*.795),ridgeY:Math.round(t*.828),scale:1.12*n}}}}function h(e,t){let n=Math.max(42,Math.round(e*t/4800)),r=Math.max(60,Math.round(t*.44)),i=[];for(let t=0;t<n;t+=1){let n=(t+1)*9301+49297,a=n*37%Math.max(20,e-16)+8,o=n*19%Math.max(20,r-12)+6;i.push({x:a,y:o,size:t%6==0?3:2,phase:t*1.37%(Math.PI*2),speed:1.4+t%4*.55,ice:t%3==0})}return i}function g(e,t){let n=Math.max(10,Math.round(e/54)),r=[],i=Math.max(44,Math.round(t*.19));for(let t=0;t<n;t+=1){let a=(t+.5)/n,o=((t*73+19)%17-8)*2,s=Math.round(a*e+o),c=.72+(t*29+7)%11*.055;r.push({x:s,h:Math.round(i*c),bright:t%2==0})}return r}function _(e,t){let n=Math.max(44,Math.round(e*t/4600)),r=[];for(let i=0;i<n;i+=1)r.push({x:Math.random()*e,y:Math.random()*t,speedY:18+Math.random()*32,drift:8+Math.random()*14,size:i%4==0?3:2,alpha:.42+Math.random()*.5,phase:Math.random()*Math.PI*2});return r}function v(e){return e>=5?3:e>=3?2:1}function y(e){if(e.lane===0)return 1;let t=.24,n=.22;if(e.age<t){let n=e.age/t;return 1-(1-n)*(1-n)}let r=e.lifetime-e.age;if(r<n){let e=Math.max(0,r/n);return e*e}return 1}function b(e,t,n,r,i,a,o,s,c){e.fillStyle=c,e.fillRect(Math.round(t+r*s),Math.round(n+i*s),Math.max(1,Math.round(a*s)),Math.max(1,Math.round(o*s)))}function x(e,t,n,r,i){let a=i?`#f4f7fb`:`#eef5fc`,o=i?`#146641`:`#0f3d28`;for(let i=0;i<4;i+=1){let s=n-r+r*.22*i,c=r*.34,l=(i+1)*(r*.145);for(let n=0;n<4;n+=1){let r=(n+1)/4,i=Math.max(4,Math.round(l*2*r/2)*2),u=Math.round(s+n/4*c),d=Math.max(2,Math.ceil(c/4)+1),f=Math.round(t-i/2);e.fillStyle=`#07090d`,e.fillRect(f-1,u-1,i+2,d+1),n===0?(e.fillStyle=a,e.fillRect(f,u,i,d)):n===1?(e.fillStyle=`#b8cde4`,e.fillRect(f,u,i,Math.max(1,Math.floor(d*.55))),e.fillStyle=o,e.fillRect(f,u+Math.floor(d*.55),i,Math.ceil(d*.45))):(e.fillStyle=n===2?o:`#0a2318`,e.fillRect(f,u,i,d),e.fillStyle=a,e.fillRect(f,u,2,Math.min(2,d)),e.fillRect(f+i-2,u,2,Math.min(2,d)))}}}function S(e,t,n,r,i,a,o,s){for(let c=0;c<t;c+=8){let t=r+Math.round(Math.sin(c*.013+s)*6+Math.cos(c*.027+s*1.4)*3);e.fillStyle=`#07090d`,e.fillRect(c,t-1,8,1),e.fillStyle=i,e.fillRect(c,t,8,5),e.fillStyle=a,e.fillRect(c,t+5,8,Math.max(0,n-(t+5))),e.fillStyle=o,e.fillRect(c,t+16,8,5)}}function C(e,t,n){let r=y(t),i=t.lane===0?t.y:t.baseY+(1-r)*(44*t.scale),a=Math.sin(n*8+t.phase)*(t.kind===`bell`?.13:.055);if(e.save(),e.translate(Math.round(t.x),Math.round(i)),e.rotate(a),t.kind===`gingerbread`){let n=2.4*t.scale;b(e,0,0,-1.5,7,3,8,n,`#07090d`),b(e,0,0,-.5,7,1,7,n,`#b8cde4`),b(e,0,0,-4,-9,8,7,n,`#07090d`),b(e,0,0,-5,-2,10,8,n,`#07090d`),b(e,0,0,-7,-2,14,3,n,`#07090d`),b(e,0,0,-4,5,3,4,n,`#07090d`),b(e,0,0,1,5,3,4,n,`#07090d`),b(e,0,0,-3,-8,6,6,n,`#d62839`),b(e,0,0,-4,-1,8,6,n,`#d62839`),b(e,0,0,-6,-1,12,2,n,`#d62839`),b(e,0,0,-3,5,2,3,n,`#d62839`),b(e,0,0,1,5,2,3,n,`#d62839`),b(e,0,0,-2,-8,4,1,n,`#f23f50`),b(e,0,0,-4,4,8,1,n,`#7a121e`),b(e,0,0,-6,-1,1,2,n,`#f4f7fb`),b(e,0,0,5,-1,1,2,n,`#f4f7fb`),b(e,0,0,-3,7,2,1,n,`#f4f7fb`),b(e,0,0,1,7,2,1,n,`#f4f7fb`),b(e,0,0,-2,-6,1,1,n,`#07090d`),b(e,0,0,1,-6,1,1,n,`#07090d`),b(e,0,0,-1,-4,2,1,n,`#f4f7fb`),b(e,0,0,-2,-1,4,1,n,`#1ee683`),b(e,0,0,-.5,1,1,1,n,`#f4f7fb`),b(e,0,0,-.5,3,1,1,n,`#1ee683`)}else if(t.kind===`gift`){let r=2.55*t.scale,i=Math.round(Math.sin(n*14+t.phase)*2),a=t.variant===0,o=a?`#d62839`:`#f4f7fb`,s=a?`#f23f50`:`#ffffff`,c=a?`#7a121e`:`#b8cde4`,l=a?`#f4f7fb`:`#d62839`,u=a?`#1ee683`:`#f23f50`;b(e,0,0,-11,-5+i*.5,6,5,r,`#07090d`),b(e,0,0,-10,-4+i*.5,4,3,r,`#f4f7fb`),b(e,0,0,-10,-2+i*.5,4,1,r,`#b8cde4`),b(e,0,0,5,-5+i*.5,6,5,r,`#07090d`),b(e,0,0,6,-4+i*.5,4,3,r,`#f4f7fb`),b(e,0,0,6,-2+i*.5,4,1,r,`#b8cde4`),b(e,0,0,-6,-5,12,11,r,`#07090d`),b(e,0,0,-5,-4,10,9,r,o),b(e,0,0,-5,-4,10,2,r,s),b(e,0,0,-5,3,10,2,r,c),b(e,0,0,-1,-4,2,9,r,l),b(e,0,0,-5,-1,10,2,r,l),b(e,0,0,-5,-8,10,3,r,`#07090d`),b(e,0,0,-4,-7,3,2,r,l),b(e,0,0,1,-7,3,2,r,l),b(e,0,0,-1,-7,2,2,r,u)}else if(t.kind===`bell`){let r=2.45*t.scale;e.fillStyle=`rgba(30, 230, 131, ${(.14+.1*Math.sin(n*12+t.phase)).toFixed(2)})`;let i=Math.round(10*r);e.fillRect(-i,-i,i*2,i*2);let a=Math.round(Math.sin(n*11+t.phase)*3);b(e,0,0,-9,-5+a*.4,2,2,r,`#f4f7fb`),b(e,0,0,8,-3-a*.4,2,2,r,`#1ee683`),b(e,0,0,-4,-6,8,4,r,`#07090d`),b(e,0,0,-5,-2,10,5,r,`#07090d`),b(e,0,0,-7,2,14,4,r,`#07090d`),b(e,0,0,-3,-5,6,4,r,`#146641`),b(e,0,0,-4,-1,8,4,r,`#1ee683`),b(e,0,0,-6,3,12,2,r,`#146641`),b(e,0,0,-5,3,10,1,r,`#1ee683`),b(e,0,0,-2,-4,2,6,r,`#f4f7fb`);let o=Math.round(Math.sin(n*16+t.phase));b(e,0,0,-1.5+o,5,3,3,r,`#07090d`),b(e,0,0,-1+o,5.5,2,2,r,`#f4f7fb`),b(e,0,0,-5,-9,10,3,r,`#07090d`),b(e,0,0,-4,-8,3,2,r,`#d62839`),b(e,0,0,1,-8,3,2,r,`#d62839`),b(e,0,0,-1,-8,2,2,r,`#f4f7fb`)}else{let r=2.45*t.scale;e.fillStyle=`rgba(214, 40, 57, ${(.16+.12*Math.sin(n*10+t.phase)).toFixed(2)})`;let i=Math.round(8.5*r);e.fillRect(-i,-i,i*2,i*2),b(e,0,0,-5,-6,10,11,r,`#07090d`),b(e,0,0,-7,-3,14,7,r,`#07090d`),b(e,0,0,-4,-5,8,9,r,`#1c222e`),b(e,0,0,-6,-2,12,5,r,`#1c222e`),b(e,0,0,-3,-4,4,2,r,`#343e52`),b(e,0,0,-5,2,2,2,r,`#d62839`),b(e,0,0,3,1,2,2,r,`#f23f50`),b(e,0,0,-1,3,3,1,r,`#d62839`),b(e,0,0,-4,-3,3,1,r,`#f4f7fb`),b(e,0,0,1,-3,3,1,r,`#f4f7fb`),b(e,0,0,-3,-2,2,2,r,`#d62839`),b(e,0,0,1,-2,2,2,r,`#d62839`),b(e,0,0,-2,-2,1,1,r,`#f4f7fb`),b(e,0,0,2,-2,1,1,r,`#f4f7fb`),b(e,0,0,-2,1,4,1,r,`#07090d`),e.font=`700 10px Silkscreen, monospace`,e.textAlign=`center`,e.fillStyle=`#07090d`,e.fillText(`-10`,1,Math.round(-8.5*r)+1),e.fillStyle=`#f23f50`,e.fillText(`-10`,0,Math.round(-8.5*r))}e.restore()}var w=()=>(0,a.jsxs)(`svg`,{width:`24`,height:`24`,viewBox:`0 0 16 16`,shapeRendering:`crispEdges`,className:`pixel-art`,"aria-hidden":`true`,children:[(0,a.jsx)(`rect`,{x:`5`,y:`1`,width:`6`,height:`5`,fill:`#d62839`}),(0,a.jsx)(`rect`,{x:`6`,y:`1`,width:`4`,height:`1`,fill:`#f23f50`}),(0,a.jsx)(`rect`,{x:`2`,y:`6`,width:`12`,height:`3`,fill:`#d62839`}),(0,a.jsx)(`rect`,{x:`4`,y:`6`,width:`8`,height:`6`,fill:`#d62839`}),(0,a.jsx)(`rect`,{x:`4`,y:`12`,width:`3`,height:`3`,fill:`#d62839`}),(0,a.jsx)(`rect`,{x:`9`,y:`12`,width:`3`,height:`3`,fill:`#d62839`}),(0,a.jsx)(`rect`,{x:`2`,y:`6`,width:`1`,height:`3`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`13`,y:`6`,width:`1`,height:`3`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`6`,y:`3`,width:`1`,height:`1`,fill:`#07090d`}),(0,a.jsx)(`rect`,{x:`9`,y:`3`,width:`1`,height:`1`,fill:`#07090d`}),(0,a.jsx)(`rect`,{x:`7`,y:`4`,width:`2`,height:`1`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`6`,y:`7`,width:`4`,height:`1`,fill:`#1ee683`}),(0,a.jsx)(`rect`,{x:`7`,y:`9`,width:`2`,height:`1`,fill:`#f4f7fb`})]}),T=()=>(0,a.jsxs)(`svg`,{width:`24`,height:`24`,viewBox:`0 0 16 16`,shapeRendering:`crispEdges`,className:`pixel-art`,"aria-hidden":`true`,children:[(0,a.jsx)(`rect`,{x:`1`,y:`6`,width:`2`,height:`3`,fill:`#eef5fc`}),(0,a.jsx)(`rect`,{x:`13`,y:`6`,width:`2`,height:`3`,fill:`#eef5fc`}),(0,a.jsx)(`rect`,{x:`3`,y:`5`,width:`10`,height:`9`,fill:`#d62839`}),(0,a.jsx)(`rect`,{x:`3`,y:`5`,width:`10`,height:`2`,fill:`#f23f50`}),(0,a.jsx)(`rect`,{x:`7`,y:`5`,width:`2`,height:`9`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`3`,y:`8`,width:`10`,height:`2`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`4`,y:`3`,width:`3`,height:`2`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`9`,y:`3`,width:`3`,height:`2`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`7`,y:`3`,width:`2`,height:`2`,fill:`#1ee683`})]}),E=()=>(0,a.jsxs)(`svg`,{width:`24`,height:`24`,viewBox:`0 0 16 16`,shapeRendering:`crispEdges`,className:`pixel-art`,"aria-hidden":`true`,children:[(0,a.jsx)(`rect`,{x:`4`,y:`2`,width:`3`,height:`2`,fill:`#d62839`}),(0,a.jsx)(`rect`,{x:`9`,y:`2`,width:`3`,height:`2`,fill:`#d62839`}),(0,a.jsx)(`rect`,{x:`7`,y:`2`,width:`2`,height:`2`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`5`,y:`4`,width:`6`,height:`3`,fill:`#146641`}),(0,a.jsx)(`rect`,{x:`4`,y:`7`,width:`8`,height:`3`,fill:`#1ee683`}),(0,a.jsx)(`rect`,{x:`2`,y:`10`,width:`12`,height:`2`,fill:`#146641`}),(0,a.jsx)(`rect`,{x:`6`,y:`5`,width:`2`,height:`5`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`7`,y:`12`,width:`2`,height:`2`,fill:`#f4f7fb`})]}),D=()=>(0,a.jsxs)(`svg`,{width:`24`,height:`24`,viewBox:`0 0 16 16`,shapeRendering:`crispEdges`,className:`pixel-art`,"aria-hidden":`true`,children:[(0,a.jsx)(`rect`,{x:`3`,y:`3`,width:`10`,height:`10`,fill:`#1c222e`}),(0,a.jsx)(`rect`,{x:`2`,y:`5`,width:`12`,height:`6`,fill:`#1c222e`}),(0,a.jsx)(`rect`,{x:`4`,y:`4`,width:`4`,height:`2`,fill:`#343e52`}),(0,a.jsx)(`rect`,{x:`4`,y:`6`,width:`3`,height:`1`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`9`,y:`6`,width:`3`,height:`1`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`5`,y:`7`,width:`2`,height:`2`,fill:`#d62839`}),(0,a.jsx)(`rect`,{x:`9`,y:`7`,width:`2`,height:`2`,fill:`#d62839`}),(0,a.jsx)(`rect`,{x:`6`,y:`7`,width:`1`,height:`1`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`10`,y:`7`,width:`1`,height:`1`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`4`,y:`11`,width:`2`,height:`1`,fill:`#f23f50`}),(0,a.jsx)(`rect`,{x:`10`,y:`10`,width:`2`,height:`2`,fill:`#d62839`})]}),O=({highScore:e,onFinish:t,onClose:n,playSfx:b})=>{let O=(0,i.useRef)(null),k=(0,i.useRef)(null),[A,j]=(0,i.useState)(`ready`),[M,N]=(0,i.useState)(0),[P,F]=(0,i.useState)(c),[I,L]=(0,i.useState)(0),[R,z]=(0,i.useState)(null),[B,V]=(0,i.useState)(e),H=Math.max(e,B),U=(0,i.useRef)(t),W=(0,i.useRef)(b),G=(0,i.useRef)(H);(0,i.useEffect)(()=>{U.current=t,W.current=b,G.current=H},[t,b,H]);let K=(0,i.useRef)({width:o,height:s,layout:m(o,s),phase:`ready`,score:0,combo:0,maxCombo:0,hits:0,shots:0,timeLeft:c,spawnTimer:.4,throwCooldown:0,hitStopTimer:0,nextId:1,shake:0,finishCalled:!1,targets:[],snowballs:[],particles:[],splats:[],shockRings:[],popups:[],stars:h(o,s),pines:g(o,s),flakes:_(o,s),pointer:{x:o/2,y:s/2,inside:!1,isTouch:!1},lastHudTimeTenths:300});(0,i.useEffect)(()=>{let e=O.current,t=k.current;if(!e||!t)return;let n=(e,n)=>{if(e<=0||n<=0)return;let r=Math.max(2,Math.round(n/380)),i=Math.max(320,Math.round(e/r)),a=Math.max(200,Math.round(n/r)),c=K.current;if(t.width===i&&t.height===a)return;let l=c.width||o,u=c.height||s,d=m(i,a);t.width=i,t.height=a,c.width=i,c.height=a,c.layout=d;let f=i/l,p=a/u;for(let e of c.targets)if(e.x*=f,e.lane===0)e.baseY*=p,e.y*=p,e.scale=d.unitScale;else{let t=d.lanes[e.lane];e.baseY=t.baseY,e.y=t.baseY,e.scale=t.scale,e.radius=Math.round((e.kind===`gingerbread`?23:21)*t.scale)}c.stars=h(i,a),c.pines=g(i,a),c.flakes=_(i,a),c.pointer.x=Math.min(i,c.pointer.x*f),c.pointer.y=Math.min(a,c.pointer.y*p)},r=e.getBoundingClientRect();n(r.width,r.height);let i=new ResizeObserver(e=>{for(let t of e)n(t.contentRect.width,t.contentRect.height)});return i.observe(e),()=>i.disconnect()},[]);let q=(0,i.useCallback)(e=>{let t=K.current,{width:n,height:r,layout:i}=t,a=t.targets.some(e=>e.kind===`coal`),o=Math.max(.9,Math.min(1.5,n/640)),s=t.phase===`playing`&&t.timeLeft<=l&&t.timeLeft>0,c;if(e)c=e;else if(s){let e=Math.random();c=e<.28?`gingerbread`:e<.62?`gift`:e<.9?`bell`:a?`gift`:`coal`}else{let e=Math.random();c=e<.45?`gingerbread`:e<.72?`gift`:e<.87?`bell`:!a&&t.timeLeft<27.5?`coal`:`gingerbread`}let u=t.nextId;if(t.nextId+=1,c===`gift`){let e=Math.random()<.5,a=Math.round(r*(.15+Math.random()*.16)),s=(105+Math.random()*44)*o;t.targets.push({id:u,kind:`gift`,lane:0,x:e?-26:n+26,y:a,baseY:a,vx:e?s:-s,age:0,lifetime:9,phase:Math.random()*Math.PI*2,scale:i.unitScale,points:25,radius:Math.round(25*i.unitScale),variant:Math.random()<.5?0:1});return}if(c===`bell`){let e=Math.random()<.5,a=Math.round(r*(.17+Math.random()*.2)),s=(168+Math.random()*52)*o;t.targets.push({id:u,kind:`bell`,lane:0,x:e?-24:n+24,y:a,baseY:a,vx:e?s:-s,age:0,lifetime:7,phase:Math.random()*Math.PI*2,scale:i.unitScale,points:40,radius:Math.round(24*i.unitScale),variant:0});return}let d=[1,2,3],f=d[Math.floor(Math.random()*d.length)],p=i.lanes[f],m=Math.min(84,Math.round(n*.11)),h=m+Math.random()*Math.max(40,n-m*2);for(let e=0;e<6;e+=1){let e=m+Math.random()*Math.max(40,n-m*2);if(!t.targets.some(t=>t.lane===f&&Math.abs(t.x-e)<86*i.unitScale)){h=e;break}}let g=Math.random()<.5?1:-1,_=c===`gingerbread`?g*(56+Math.random()*44)*p.scale*o:g*(16+Math.random()*14)*o;t.targets.push({id:u,kind:c,lane:f,x:h,y:p.baseY,baseY:p.baseY,vx:_,age:0,lifetime:c===`gingerbread`?2.4+Math.random()*.9:2.1+Math.random()*.6,phase:Math.random()*Math.PI*2,scale:p.scale,points:c===`gingerbread`?15:-10,radius:Math.round((c===`gingerbread`?23:21)*p.scale),variant:0})},[]),J=(0,i.useCallback)(()=>{let e=K.current;e.phase=`playing`,e.score=0,e.combo=0,e.maxCombo=0,e.hits=0,e.shots=0,e.timeLeft=c,e.spawnTimer=.32,e.throwCooldown=0,e.hitStopTimer=0,e.shake=0,e.finishCalled=!1,e.targets=[],e.snowballs=[],e.particles=[],e.splats=[],e.shockRings=[],e.popups=[],e.lastHudTimeTenths=300,q(`gingerbread`),q(`gift`),q(`gingerbread`),N(0),F(c),L(0),z(null),j(`playing`),W.current(`ui_click`)},[q]);(0,i.useEffect)(()=>{if(A!==`ready`&&A!==`finished`)return;let e=e=>{if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||e.key===`Escape`||e.code!==`Space`&&e.key!==` `&&e.key!==`Enter`)return;let t=e.target;t&&(t.tagName===`INPUT`||t.tagName===`TEXTAREA`||t.tagName===`SELECT`||t.isContentEditable||t.closest(`[data-sb-close="true"]`))||(e.preventDefault(),J())};return window.addEventListener(`keydown`,e),()=>window.removeEventListener(`keydown`,e)},[A,J]);let Y=e=>{let t=k.current;if(!t)return;let n=t.getBoundingClientRect();if(n.width<=0||n.height<=0)return;let r=K.current,i=e.pointerType===`touch`;r.pointer={x:(e.clientX-n.left)/n.width*r.width,y:(e.clientY-n.top)/n.height*r.height,inside:!i,isTouch:i}},X=()=>{K.current.pointer.inside=!1},Z=e=>{let t=K.current;if(t.phase!==`playing`||t.throwCooldown>0)return;let n=k.current;if(!n)return;let r=n.getBoundingClientRect();if(r.width<=0||r.height<=0)return;let i=Math.max(10,Math.min(t.width-10,(e.clientX-r.left)/r.width*t.width)),a=Math.max(10,Math.min(t.height-14,(e.clientY-r.top)/r.height*t.height)),o=e.pointerType===`touch`;t.pointer={x:i,y:a,inside:!o,isTouch:o};let s=t.width/2,c=t.height-8,l=Math.hypot(i-s,a-c),u=Math.min(t.height*.28,34+l*.14),d=o?6*t.layout.unitScale:0;t.snowballs.push({id:t.nextId,startX:s,startY:c,targetX:i,targetY:a,elapsed:0,duration:f,arcHeight:u,touchForgiveness:d}),t.nextId+=1,t.shots+=1,t.throwCooldown=p,W.current(`snowball_throw`)};(0,i.useEffect)(()=>{let e=0,t=performance.now(),n=(e,t,n,r,i=1)=>{let a=K.current;for(let o=0;o<n;o+=1){let s=Math.PI*2*o/n+(Math.random()-.5)*.48,c=(46+Math.random()*108)*i;a.particles.push({x:e,y:t,vx:Math.cos(s)*c,vy:Math.sin(s)*c-34,size:Math.random()<.42?4:2,color:r[o%r.length],life:0,maxLife:.34+Math.random()*.28,gravity:255})}},r=e=>{let t=K.current,r=e.targetX,i=e.targetY;n(r,i,10,[`#ffffff`,`#eef5fc`,`#b8cde4`],.92),t.splats.push({x:r,y:i,life:0,maxLife:.26,color:`#f4f7fb`});let a=-1,o=-1/0;for(let n=0;n<t.targets.length;n+=1){let s=t.targets[n],c=y(s);if(c<.35)continue;let l=s.lane===0?s.y:s.baseY+(1-c)*(44*s.scale),u=Math.hypot(r-s.x,i-l),d=s.kind===`coal`?0:e.touchForgiveness;if(u<=s.radius+14*t.layout.unitScale+d){let e=(s.kind===`coal`?-200:s.lane*20)-u;e>o&&(o=e,a=n)}}if(a===-1){t.combo>0&&(t.combo=0,L(0));return}let s=t.targets[a];if(t.targets.splice(a,1),s.kind===`coal`){t.combo=0,t.score=Math.max(0,t.score-10),t.shake=6,N(t.score),L(0),W.current(`snowball_hit`),n(r,i,14,[`#10141c`,`#343e52`,`#d62839`,`#f23f50`],1.15),t.popups.push({x:r,y:i-8,text:`-10`,subtext:`暴躁炭块`,color:`#f23f50`,life:0,maxLife:.95});return}t.combo+=1,t.hits+=1,t.combo>t.maxCombo&&(t.maxCombo=t.combo);let c=v(t.combo),l=s.points*c;if(t.score+=l,N(t.score),L(t.combo),W.current(`snowball_hit`),s.kind===`bell`||t.combo>=3){t.hitStopTimer=u;let e=s.kind===`bell`||c>=3;t.shockRings.push({x:r,y:i,life:0,maxLife:.3,maxRadius:Math.round((e?38:30)*t.layout.unitScale),primaryColor:e?`#1ee683`:`#f23f50`,secondaryColor:e?`#f4f7fb`:`#1ee683`})}s.kind===`bell`?(t.shake=4.2,n(r,i,16,[`#1ee683`,`#146641`,`#f4f7fb`,`#d62839`],1.24)):s.kind===`gift`?(t.shake=c>=3?3.4:2.1,n(r,i,14,[`#d62839`,`#f23f50`,`#f4f7fb`,`#1ee683`],1.1)):(t.shake=c>=3?3:1.6,n(r,i,12,[`#d62839`,`#f4f7fb`,`#eef5fc`,`#1ee683`],1));let d=c===3||s.kind===`bell`?`#1ee683`:c===2?`#f23f50`:`#f4f7fb`;t.popups.push({x:r,y:i-10,text:c>1?`+${l}!`:`+${l}`,subtext:c>1?`COMBO x${c}`:s.kind===`bell`?`BONUS`:void 0,color:d,life:0,maxLife:.92})},i=n=>{let a=Math.min(.05,Math.max(.001,(n-t)/1e3));t=n;let o=n/1e3,s=K.current,{width:u,height:f,layout:p}=s,m=a;s.hitStopTimer>0&&(a<=s.hitStopTimer?(s.hitStopTimer-=a,m=0):(m=a-s.hitStopTimer,s.hitStopTimer=0));let h=s.phase===`playing`&&s.timeLeft<=l&&s.timeLeft>0;if(m>0){let e=h?1.55:1,t=h?1.35:1;for(let n of s.flakes)n.y+=n.speedY*e*m,n.x+=Math.sin(o*1.4+n.phase)*n.drift*t*m,n.y>f+6&&(n.y=-6,n.x=Math.random()*u),n.x<-6&&(n.x=u+4),n.x>u+6&&(n.x=-4);if(s.shake>0&&(s.shake=Math.max(0,s.shake-m*26)),s.phase===`playing`){s.timeLeft=Math.max(0,s.timeLeft-m),s.throwCooldown=Math.max(0,s.throwCooldown-m);let e=Math.ceil(s.timeLeft*10);e!==s.lastHudTimeTenths&&(s.lastHudTimeTenths=e,F(e/10));let t=s.timeLeft<=l&&s.timeLeft>0,n=u>720?7:6,i=t?n+2:n;if(s.spawnTimer-=m,s.targets.filter(e=>e.kind!==`coal`).length<(t?3:2)&&s.targets.length<i)q(),s.spawnTimer=t?.3:.5;else if(s.spawnTimer<=0&&s.targets.length<i){if(q(),t){let e=1-s.timeLeft/l;s.spawnTimer=Math.max(.28,.38-e*.1)}else{let e=1-s.timeLeft/c;s.spawnTimer=Math.max(.46,.84-e*.32)}}for(let e=s.targets.length-1;e>=0;--e){let t=s.targets[e];if(t.age+=m,t.x+=t.vx*m,t.lane===0){let n=(t.kind===`gift`?20:14)*p.unitScale,r=t.kind===`gift`?3.2:5.2;t.y=t.baseY+Math.sin(t.age*r+t.phase)*n,t.kind===`bell`&&Math.random()<.45&&s.particles.push({x:t.x+(Math.random()-.5)*10,y:t.y+(Math.random()-.5)*10,vx:-t.vx*.14,vy:-10+Math.random()*20,size:2,color:Math.random()<.5?`#1ee683`:`#f4f7fb`,life:0,maxLife:.28,gravity:16}),(t.x<-56||t.x>u+56)&&s.targets.splice(e,1)}else{let n=Math.min(54,Math.round(u*.08));t.x<n&&t.vx<0&&(t.vx=-t.vx),t.x>u-n&&t.vx>0&&(t.vx=-t.vx),t.age>=t.lifetime&&s.targets.splice(e,1)}}for(let e=s.snowballs.length-1;e>=0;--e){let t=s.snowballs[e];t.elapsed+=m;let n=Math.min(1,t.elapsed/t.duration);if(Math.random()<.68){let e=t.startX+(t.targetX-t.startX)*n,r=t.startY+(t.targetY-t.startY)*n-Math.sin(Math.PI*n)*t.arcHeight;s.particles.push({x:e+(Math.random()-.5)*4,y:r+(Math.random()-.5)*4,vx:(Math.random()-.5)*14,vy:12+Math.random()*14,size:2,color:`#eef5fc`,life:0,maxLife:.18,gravity:36})}t.elapsed>=t.duration&&(s.snowballs.splice(e,1),r(t))}if(s.timeLeft<=0&&!s.finishCalled){s.finishCalled=!0,s.phase=`finished`,s.hitStopTimer=0;let e=s.score,t=e>=d,n=e>G.current&&e>0;e>G.current&&(G.current=e,V(e)),F(0),j(`finished`),z({score:e,hits:s.hits,shots:s.shots,maxCombo:s.maxCombo,isNewRecord:n,unlocked:t}),U.current(e,t)}}for(let e=s.particles.length-1;e>=0;--e){let t=s.particles[e];t.life+=m,t.vy+=t.gravity*m,t.x+=t.vx*m,t.y+=t.vy*m,t.life>=t.maxLife&&s.particles.splice(e,1)}for(let e=s.splats.length-1;e>=0;--e){let t=s.splats[e];t.life+=m,t.life>=t.maxLife&&s.splats.splice(e,1)}for(let e=s.shockRings.length-1;e>=0;--e){let t=s.shockRings[e];t.life+=m,t.life>=t.maxLife&&s.shockRings.splice(e,1)}for(let e=s.popups.length-1;e>=0;--e){let t=s.popups[e];t.life+=m,t.y-=38*m,t.life>=t.maxLife&&s.popups.splice(e,1)}}let g=s.phase===`playing`&&s.timeLeft<=l&&s.timeLeft>0,_=k.current?.getContext(`2d`);if(_){if(_.imageSmoothingEnabled=!1,_.save(),s.shake>.2){let e=Math.round((Math.random()-.5)*s.shake*2),t=Math.round((Math.random()-.5)*s.shake*2);_.translate(e,t)}let e=[`#07090d`,`#090c12`,`#0c1119`,`#101723`,`#151f2e`],t=Math.ceil(p.horizonY/e.length)+2;for(let n=0;n<e.length;n+=1)_.fillStyle=e[n],_.fillRect(0,n*t,u,t+2);_.fillStyle=`#151f2e`,_.fillRect(0,p.horizonY,u,f-p.horizonY);let n=Math.round(f*.14);for(let e=0;e<u;e+=14){let t=Math.round(n+Math.sin(e*.011+o*.55)*12);_.fillStyle=`rgba(30, 230, 131, 0.045)`,_.fillRect(e,t,14,18),_.fillStyle=`rgba(20, 102, 65, 0.065)`,_.fillRect(e,t+10,14,14)}for(let e of s.stars){let t=.28+.72*(.5+.5*Math.sin(o*e.speed+e.phase));_.fillStyle=e.ice?`rgba(184, 205, 228, ${t.toFixed(2)})`:`rgba(244, 247, 251, ${t.toFixed(2)})`,_.fillRect(e.x,e.y,e.size,e.size)}let r=Math.round(u-58),i=Math.round(Math.max(18,f*.065)),a=[`....ss....`,`..s###s...`,`.s###s....`,`.###s.....`,`s##s......`,`s##s......`,`.###s.....`,`.s####ss..`,`..s####s..`,`....sss...`];for(let e=0;e<a.length;e+=1){let t=a[e];for(let n=0;n<t.length;n+=1){let a=t[n];a===`#`?(_.fillStyle=`#f4f7fb`,_.fillRect(r+n*2,i+e*2,2,2)):a===`s`&&(_.fillStyle=`#bfd4ec`,_.fillRect(r+n*2,i+e*2,2,2))}}_.fillStyle=`rgba(244, 247, 251, 0.72)`,_.fillRect(r+16,i+2,2,2),_.fillRect(r-4,i+10,2,2),_.fillStyle=`rgba(191, 212, 236, 0.65)`,_.fillRect(r+18,i+12,2,2);for(let e=0;e<u;e+=12){let t=Math.round(26+Math.sin(e*.014)*14+Math.cos(e*.031)*7);_.fillStyle=`#0d141f`,_.fillRect(e,p.horizonY+8-t,12,t+18)}for(let e of s.pines)x(_,e.x,p.horizonY+14,e.h,e.bright);let c=Math.round(u*.5-18),l=p.horizonY-12;_.fillStyle=`#07090d`,_.fillRect(c,l,36,22),_.fillStyle=`#141a24`,_.fillRect(c+2,l+2,32,18),_.fillStyle=`#f4f7fb`,_.fillRect(c-4,l-4,44,5),_.fillStyle=`#d62839`,_.fillRect(c+8,l+7,6,6),_.fillRect(c+22,l+7,6,6);for(let e of s.targets)e.lane===0&&C(_,e,o);for(let e of s.targets)e.lane===1&&C(_,e,o);S(_,u,f,p.lanes[1].ridgeY,`#eef5fc`,`#c5d9ee`,`#a6c0dc`,.4);for(let e of s.targets)e.lane===2&&C(_,e,o);S(_,u,f,p.lanes[2].ridgeY,`#f4f7fb`,`#d8e7f6`,`#b8cde4`,2.1);for(let e of s.targets)e.lane===3&&C(_,e,o);S(_,u,f,p.lanes[3].ridgeY,`#ffffff`,`#eef5fc`,`#b8cde4`,4);let d=Math.round(u/2),m=f;_.fillStyle=`#07090d`,_.fillRect(d-30,m-18,60,18),_.fillRect(d-18,m-26,36,10),_.fillStyle=`#ffffff`,_.fillRect(d-28,m-16,16,14),_.fillRect(d-8,m-17,16,15),_.fillRect(d+12,m-16,16,14),_.fillRect(d-16,m-24,16,12),_.fillRect(d+1,m-24,15,12),_.fillStyle=`#b8cde4`,_.fillRect(d-28,m-6,56,4);for(let e of s.flakes)_.fillStyle=`rgba(244, 247, 251, ${e.alpha.toFixed(2)})`,_.fillRect(Math.round(e.x),Math.round(e.y),e.size,e.size);for(let e of s.splats){let t=e.life/e.maxLife,n=Math.round(5+t*16),r=Math.max(0,(1-t)*.9),i=Math.round(e.x),a=Math.round(e.y);_.globalAlpha=r,_.fillStyle=e.color,_.fillRect(i-n,a-n,n*2,2),_.fillRect(i-n,a+n-2,n*2,2),_.fillRect(i-n,a-n,2,n*2),_.fillRect(i+n-2,a-n,2,n*2)}_.globalAlpha=1;for(let e of s.shockRings){let t=e.life/e.maxLife,n=1-(1-t)*(1-t),r=Math.max(4,Math.round(6+n*e.maxRadius)),i=Math.max(0,1-t),a=Math.round(e.x),o=Math.round(e.y),s=t<.35?3:2,c=Math.max(2,Math.round(r*.28));_.save(),_.globalAlpha=i,_.fillStyle=e.primaryColor,_.fillRect(a-r+c,o-r,(r-c)*2,s),_.fillRect(a-r+c,o+r-s,(r-c)*2,s),_.fillRect(a-r,o-r+c,s,(r-c)*2),_.fillRect(a+r-s,o-r+c,s,(r-c)*2);let l=r-c;if(_.fillRect(a-l-s,o-l-s,s+1,s+1),_.fillRect(a+l-1,o-l-s,s+1,s+1),_.fillRect(a-l-s,o+l-1,s+1,s+1),_.fillRect(a+l-1,o+l-1,s+1,s+1),t<.72){let n=Math.max(3,Math.round(r*.64));_.globalAlpha=Math.max(0,(1-t/.72)*.9),_.fillStyle=e.secondaryColor,_.fillRect(a-n,o-n,n*2,2),_.fillRect(a-n,o+n-2,n*2,2),_.fillRect(a-n,o-n,2,n*2),_.fillRect(a+n-2,o-n,2,n*2);let i=r+3;_.fillRect(a-1,o-i-3,2,4),_.fillRect(a-1,o+i,2,4),_.fillRect(a-i-3,o-1,4,2),_.fillRect(a+i,o-1,4,2)}_.restore()}for(let e of s.particles)_.globalAlpha=Math.max(0,1-e.life/e.maxLife),_.fillStyle=e.color,_.fillRect(Math.round(e.x-e.size/2),Math.round(e.y-e.size/2),e.size,e.size);_.globalAlpha=1;for(let e of s.snowballs){let t=Math.min(1,e.elapsed/e.duration),n=e.startX+(e.targetX-e.startX)*t,r=e.startY+(e.targetY-e.startY)*t,i=r-Math.sin(Math.PI*t)*e.arcHeight,a=Math.max(5,Math.round((13-7*t)*p.unitScale));_.fillStyle=`rgba(7, 9, 13, 0.28)`,_.fillRect(Math.round(n-a*.7),Math.round(r+2),Math.round(a*1.4),3);let o=Math.round(n),s=Math.round(i);_.fillStyle=`#07090d`,_.fillRect(o-a,s-a+2,a*2,a*2-4),_.fillRect(o-a+2,s-a,a*2-4,a*2),_.fillStyle=`#ffffff`,_.fillRect(o-a+2,s-a+2,a*2-4,a*2-4),_.fillStyle=`#b8cde4`,_.fillRect(o-a+2,s+1,a*2-4,Math.max(2,a-3)),_.fillStyle=`#ffffff`,_.fillRect(o-Math.round(a*.4),s-Math.round(a*.5),3,3)}for(let e of s.popups){let t=Math.max(0,1-(e.life/e.maxLife)**1.8);_.save(),_.globalAlpha=t,_.textAlign=`center`,_.font=`700 15px Silkscreen, monospace`,_.fillStyle=`#07090d`,_.fillText(e.text,Math.round(e.x)+2,Math.round(e.y)+2),_.fillStyle=e.color,_.fillText(e.text,Math.round(e.x),Math.round(e.y)),e.subtext&&(_.font=`700 10px Silkscreen, "Noto Serif SC", monospace`,_.fillStyle=`#07090d`,_.fillText(e.subtext,Math.round(e.x)+1,Math.round(e.y)+14),_.fillStyle=e.color,_.fillText(e.subtext,Math.round(e.x),Math.round(e.y)+13)),_.restore()}if(s.phase===`playing`&&s.pointer.inside&&!s.pointer.isTouch){let e=Math.round(s.pointer.x),t=Math.round(s.pointer.y);_.fillStyle=`#07090d`,_.fillRect(e-11,t-2,8,4),_.fillRect(e+3,t-2,8,4),_.fillRect(e-2,t-11,4,8),_.fillRect(e-2,t+3,4,8),_.fillStyle=`#f4f7fb`,_.fillRect(e-10,t-1,6,2),_.fillRect(e+4,t-1,6,2),_.fillRect(e-1,t-10,2,6),_.fillRect(e-1,t+4,2,6),_.fillStyle=`#d62839`,_.fillRect(e-1,t-1,2,2)}if(_.restore(),g){let e=Math.floor(o*6)%3,t=[`#f23f50`,`#1ee683`,`#f4f7fb`],n=[`rgba(242, 63, 80, 0.2)`,`rgba(30, 230, 131, 0.2)`,`rgba(244, 247, 251, 0.16)`],r=t[e],i=t[(e+1)%3],a=`FINAL FRENZY // 冲刺加倍刷新`;_.save(),_.font=`700 ${u<400?9:10}px Silkscreen, "Noto Serif SC", monospace`;let s=Math.ceil(_.measureText(a).width),c=u<400?12:16,l=Math.min(u-16,s+c*2),d=Math.round((u-l)/2);_.fillStyle=n[e],_.fillRect(d-3,4,l+6,22),_.fillStyle=`rgba(7, 9, 13, 0.84)`,_.fillRect(d,6,l,18),_.fillStyle=r,_.fillRect(d,6,l,1),_.fillRect(d,23,l,1),_.fillRect(d,6,2,18),_.fillRect(d+l-2,6,2,18),_.fillStyle=i,_.fillRect(d+5,13,3,3),_.fillRect(d+l-8,13,3,3),_.textAlign=`center`,_.textBaseline=`middle`;let f=Math.round(u/2);_.fillStyle=`#07090d`,_.fillText(a,f+1,17),_.fillStyle=r,_.fillText(a,f,16),_.restore()}}e=window.requestAnimationFrame(i)};return e=window.requestAnimationFrame(i),()=>window.cancelAnimationFrame(e)},[q]);let Q=v(I),$=R&&R.shots>0?Math.round(R.hits/R.shots*100):0,ee=(0,a.jsxs)(`div`,{className:`sb-hud`,"aria-live":`polite`,children:[(0,a.jsxs)(`div`,{className:`sb-hud-item`,children:[(0,a.jsx)(`span`,{className:`sb-hud-key`,children:`TIME`}),(0,a.jsxs)(`span`,{className:`sb-hud-val${A===`playing`&&P<=5?` is-urgent`:A===`playing`&&P<=l?` is-crimson`:``}`,children:[P.toFixed(1),`s`]})]}),(0,a.jsx)(`span`,{className:`sb-hud-sep`,"aria-hidden":`true`}),(0,a.jsxs)(`div`,{className:`sb-hud-item`,children:[(0,a.jsx)(`span`,{className:`sb-hud-key`,children:`SCORE`}),(0,a.jsx)(`span`,{className:`sb-hud-val${M>=d?` is-emerald`:``}`,children:M})]}),(0,a.jsx)(`span`,{className:`sb-hud-sep sb-hud-secondary`,"aria-hidden":`true`}),(0,a.jsxs)(`div`,{className:`sb-hud-item sb-hud-secondary`,children:[(0,a.jsx)(`span`,{className:`sb-hud-key`,children:`COMBO`}),(0,a.jsxs)(`span`,{className:`sb-hud-val${Q===3?` is-emerald`:Q===2?` is-crimson`:``}${I>=3?` is-combo-hot`:I>0?` is-combo-punch`:``}`,children:[`x`,Q]},I>0?I:0)]}),(0,a.jsx)(`span`,{className:`sb-hud-sep sb-hud-secondary`,"aria-hidden":`true`}),(0,a.jsxs)(`div`,{className:`sb-hud-item sb-hud-secondary`,children:[(0,a.jsx)(`span`,{className:`sb-hud-key`,children:`BEST`}),(0,a.jsx)(`span`,{className:`sb-hud-val`,children:H})]}),A===`playing`&&(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(`span`,{className:`sb-hud-sep`,"aria-hidden":`true`}),(0,a.jsxs)(`button`,{type:`button`,className:`sb-hud-restart`,onClick:J,"aria-label":`重新开始`,children:[`↻`,(0,a.jsx)(`span`,{className:`sb-hud-restart-text`,children:` 重开`})]})]})]});return(0,a.jsxs)(r,{title:`雪夜打雪仗`,subtitle:`30 秒全屏雪球靶场 · 80 分解锁水晶雪花挂饰`,accent:`white`,onClose:n,rightSlot:ee,children:[(0,a.jsx)(`style`,{children:`
        /* Frameless Monospace Pixel Topbar Telemetry */
        .sb-hud {
          display: flex;
          align-items: center;
          gap: 14px;
          font-family: var(--font-pixel);
          white-space: nowrap;
        }
        .sb-hud-item {
          display: inline-flex;
          align-items: baseline;
          gap: 7px;
        }
        .sb-hud-key {
          font-size: 10.5px;
          letter-spacing: 0.12em;
          color: #909cb0;
        }
        .sb-hud-val {
          display: inline-block;
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.06em;
          color: #f4f7fb;
          min-width: 24px;
          transform-origin: center bottom;
        }
        .sb-hud-val.is-urgent {
          color: #f23f50;
          animation: sbUrgentBlink 0.55s steps(2, end) infinite;
        }
        .sb-hud-val.is-crimson {
          color: #f23f50;
        }
        .sb-hud-val.is-emerald {
          color: #1ee683;
        }
        .sb-hud-val.is-combo-punch {
          animation: sbComboPunch 0.22s steps(3, end);
        }
        .sb-hud-val.is-combo-hot {
          animation: sbComboHot 0.28s steps(3, end);
        }
        .sb-hud-sep {
          width: 1px;
          height: 14px;
          background: rgba(244, 247, 251, 0.2);
          display: inline-block;
          flex-shrink: 0;
        }
        .sb-hud-restart {
          background: transparent;
          border: none;
          border-bottom: 1.5px solid rgba(244, 247, 251, 0.35);
          padding: 2px 2px;
          color: rgba(244, 247, 251, 0.8);
          font-family: var(--font-serif);
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.08em;
          cursor: pointer;
          white-space: nowrap;
          transition: color 0.14s ease, border-color 0.14s ease;
        }
        .sb-hud-restart:hover {
          color: #f4f7fb;
          border-bottom-color: #d62839;
        }

        /* Full-Bleed Canvas Arena */
        .sb-arena {
          position: relative;
          flex: 1;
          min-height: 0;
          width: 100%;
          height: 100%;
          background: #07090d;
          overflow: hidden;
        }
        .sb-canvas {
          display: block;
          width: 100%;
          height: 100%;
          cursor: crosshair;
          touch-action: none;
        }

        /* Full-Bleed Transparent Dark Atmospheric Overlay (ZERO popup card box!) */
        .sb-veil {
          position: absolute;
          inset: 0;
          z-index: 10;
          background: linear-gradient(
            180deg,
            rgba(7, 9, 13, 0.62) 0%,
            rgba(7, 9, 13, 0.78) 54%,
            rgba(7, 9, 13, 0.88) 100%
          );
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 28px 32px;
          text-align: center;
          overflow-y: auto;
        }
        .sb-kicker {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-family: var(--font-pixel);
          font-size: 12px;
          letter-spacing: 0.2em;
          color: #909cb0;
          margin-bottom: 12px;
        }
        .sb-kicker.emerald {
          color: #1ee683;
        }
        .sb-record-banner {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 7px 16px;
          margin-bottom: 14px;
          background: rgba(20, 102, 65, 0.28);
          border: 2px solid #1ee683;
          border-radius: 0;
          box-shadow: 3px 3px 0 #146641;
          font-family: var(--font-pixel), var(--font-serif);
          font-size: 12.5px;
          font-weight: 700;
          letter-spacing: 0.14em;
          color: #1ee683;
          text-shadow: 0 2px 0 rgba(7, 9, 13, 0.92);
          animation: sbRecordEnter 0.28s steps(3, end), sbRecordPulse 0.9s steps(2, end) 0.28s infinite;
        }
        .sb-dot {
          width: 7px;
          height: 7px;
          display: inline-block;
          flex-shrink: 0;
        }
        .sb-headline {
          margin: 0 0 12px;
          font-family: var(--font-serif);
          font-size: clamp(32px, 4.6vw, 56px);
          font-weight: 700;
          letter-spacing: 0.2em;
          color: #f4f7fb;
          line-height: 1.15;
          text-shadow: 0 4px 0 rgba(7, 9, 13, 0.9);
        }
        .sb-lead {
          margin: 0 0 30px;
          max-width: 600px;
          font-family: var(--font-serif);
          font-size: 14px;
          line-height: 1.7;
          letter-spacing: 0.06em;
          color: rgba(244, 247, 251, 0.8);
        }
        .sb-lead strong {
          color: #1ee683;
          font-weight: 700;
        }

        /* Frameless Hairline-Separated Target Legend */
        .sb-legend {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          border-top: 1px solid rgba(244, 247, 251, 0.16);
          border-bottom: 1px solid rgba(244, 247, 251, 0.16);
          margin-bottom: 26px;
        }
        .sb-legend-cell {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px 24px;
          border-right: 1px solid rgba(244, 247, 251, 0.14);
        }
        .sb-legend-cell:last-child {
          border-right: none;
        }
        .sb-legend-meta {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 2px;
        }
        .sb-legend-pts {
          font-family: var(--font-pixel);
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.06em;
        }
        .sb-legend-name {
          font-family: var(--font-serif);
          font-size: 12px;
          letter-spacing: 0.08em;
          color: rgba(244, 247, 251, 0.78);
        }

        .sb-best-line {
          display: inline-flex;
          align-items: center;
          gap: 14px;
          margin-bottom: 24px;
          font-family: var(--font-pixel);
          font-size: 12px;
          letter-spacing: 0.14em;
          color: rgba(244, 247, 251, 0.78);
        }

        /* Finish Screen Giant Editorial Telemetry */
        .sb-final-score {
          display: flex;
          align-items: baseline;
          justify-content: center;
          gap: 12px;
          margin: 4px 0 18px;
        }
        .sb-final-num {
          font-family: var(--font-pixel);
          font-size: clamp(54px, 8vw, 88px);
          font-weight: 700;
          line-height: 1;
          letter-spacing: 0.04em;
          text-shadow: 0 5px 0 rgba(7, 9, 13, 0.9);
        }
        .sb-final-unit {
          font-family: var(--font-pixel);
          font-size: 16px;
          letter-spacing: 0.16em;
          color: #909cb0;
        }
        .sb-metrics-strip {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          border-top: 1px solid rgba(244, 247, 251, 0.16);
          border-bottom: 1px solid rgba(244, 247, 251, 0.16);
          margin-bottom: 22px;
        }
        .sb-metric-cell {
          display: inline-flex;
          align-items: baseline;
          gap: 8px;
          padding: 10px 20px;
          border-right: 1px solid rgba(244, 247, 251, 0.14);
          font-family: var(--font-pixel);
          font-size: 12px;
          letter-spacing: 0.1em;
        }
        .sb-metric-cell:last-child {
          border-right: none;
        }
        .sb-metric-label {
          color: #909cb0;
        }
        .sb-metric-val {
          color: #f4f7fb;
          font-weight: 700;
        }
        .sb-unlock-line {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 28px;
          font-family: var(--font-serif);
          font-size: 14px;
          font-weight: 600;
          letter-spacing: 0.08em;
          color: #f4f7fb;
        }
        .sb-cta-row {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 14px;
        }
        .sb-cta-btn {
          padding: 12px 34px;
          font-size: 15px;
          letter-spacing: 0.14em;
          border-radius: 0;
        }
        .sb-kbd-hint {
          margin-top: 12px;
          font-family: var(--font-pixel);
          font-size: 10.5px;
          letter-spacing: 0.14em;
          color: #909cb0;
        }

        @keyframes sbUrgentBlink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.45; }
        }
        @keyframes sbComboPunch {
          0% {
            transform: scale(1.24);
            color: #ffffff;
          }
          100% {
            transform: scale(1);
          }
        }
        @keyframes sbComboHot {
          0% {
            transform: scale(1.38) translateY(-1px);
            text-shadow: 2px 2px 0 rgba(7, 9, 13, 0.9);
          }
          50% {
            transform: scale(1.16);
          }
          100% {
            transform: scale(1);
            text-shadow: none;
          }
        }
        @keyframes sbRecordEnter {
          0% {
            transform: scale(1.14);
            background: rgba(30, 230, 131, 0.36);
            color: #f4f7fb;
          }
          100% {
            transform: scale(1);
          }
        }
        @keyframes sbRecordPulse {
          0%, 100% {
            border-color: #1ee683;
            color: #1ee683;
            box-shadow: 3px 3px 0 #146641;
          }
          50% {
            border-color: #f4f7fb;
            color: #f4f7fb;
            box-shadow: 3px 3px 0 #1ee683;
          }
        }

        @media (max-width: 780px) {
          .sb-hud {
            gap: 8px;
          }
          .sb-hud-key {
            font-size: 9.5px;
          }
          .sb-hud-val {
            font-size: 12px;
          }
          .sb-legend-cell {
            padding: 10px 14px;
          }
          .sb-metric-cell {
            padding: 8px 12px;
          }
        }

        @media (max-width: 640px) {
          .sb-hud-secondary {
            display: none;
          }
          .sb-hud {
            gap: 7px;
            max-width: 100%;
          }
          .sb-hud-item {
            gap: 4px;
          }
          .sb-hud-key {
            font-size: 9px;
            letter-spacing: 0.06em;
          }
          .sb-hud-val {
            font-size: 12px;
            min-width: 0;
            letter-spacing: 0.03em;
          }
          .sb-hud-restart {
            font-size: 11px;
            letter-spacing: 0.04em;
          }
          .fs-topbar:has(.sb-hud) {
            padding: 0 10px;
            gap: 8px;
          }
          .fs-topbar:has(.sb-hud) > div:first-child {
            gap: 8px !important;
          }
          .fs-topbar:has(.sb-hud) .fs-back-btn {
            font-size: 12px;
            gap: 5px;
            white-space: nowrap;
            flex-shrink: 0;
          }
          .fs-topbar:has(.sb-hud) .fs-title-block {
            gap: 6px;
            min-width: 0;
          }
          .fs-topbar:has(.sb-hud) .fs-title {
            font-size: 13px;
            letter-spacing: 0.06em;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .sb-veil {
            padding: 18px 16px;
          }
          .sb-lead {
            font-size: 13px;
            margin-bottom: 20px;
          }
          .sb-legend {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            width: 100%;
            max-width: 340px;
            margin-bottom: 20px;
          }
          .sb-legend-cell {
            padding: 10px 10px;
            border-right: 1px solid rgba(244, 247, 251, 0.14);
            border-bottom: 1px solid rgba(244, 247, 251, 0.14);
          }
          .sb-legend-cell:nth-child(2n) {
            border-right: none;
          }
          .sb-legend-cell:nth-last-child(-n + 2) {
            border-bottom: none;
          }
          .sb-record-banner {
            font-size: 11px;
            letter-spacing: 0.08em;
            padding: 6px 12px;
          }
          .sb-kbd-hint {
            display: none;
          }
        }

        @media (max-width: 460px) {
          .sb-hud-restart-text {
            display: none;
          }
          .fs-topbar:has(.sb-hud) .fs-back-btn span:last-child {
            display: none;
          }
        }
      `}),(0,a.jsxs)(`div`,{ref:O,className:`sb-arena`,children:[(0,a.jsx)(`canvas`,{ref:k,width:o,height:s,className:`sb-canvas pixel-art`,onPointerMove:Y,onPointerLeave:X,onPointerDown:Z}),A===`ready`&&(0,a.jsxs)(`div`,{className:`sb-veil`,children:[(0,a.jsxs)(`div`,{className:`sb-kicker`,children:[(0,a.jsx)(`span`,{className:`sb-dot`,style:{background:`#d62839`}}),(0,a.jsx)(`span`,{children:`SNOWBALL RANGE // 30S CHALLENGE`})]}),(0,a.jsx)(`h3`,{className:`sb-headline`,children:`雪夜打雪仗`}),(0,a.jsxs)(`p`,{className:`sb-lead`,children:[`点击或轻触靶场投掷抛物线雪球（提前预判更易命中）。`,(0,a.jsx)(`br`,{}),`连续命中触发 `,(0,a.jsx)(`strong`,{children:`COMBO x2 / x3`}),`，达到 `,(0,a.jsx)(`strong`,{children:`80 分`}),` 解锁「水晶雪花挂饰」，小心避开暴躁炭块。`]}),(0,a.jsxs)(`div`,{className:`sb-legend`,"aria-label":`目标分值说明`,children:[(0,a.jsxs)(`div`,{className:`sb-legend-cell`,children:[(0,a.jsx)(w,{}),(0,a.jsxs)(`div`,{className:`sb-legend-meta`,children:[(0,a.jsx)(`span`,{className:`sb-legend-pts`,style:{color:`#f23f50`},children:`+15`}),(0,a.jsx)(`span`,{className:`sb-legend-name`,children:`圣诞姜饼人`})]})]}),(0,a.jsxs)(`div`,{className:`sb-legend-cell`,children:[(0,a.jsx)(T,{}),(0,a.jsxs)(`div`,{className:`sb-legend-meta`,children:[(0,a.jsx)(`span`,{className:`sb-legend-pts`,style:{color:`#f4f7fb`},children:`+25`}),(0,a.jsx)(`span`,{className:`sb-legend-name`,children:`飞行礼盒`})]})]}),(0,a.jsxs)(`div`,{className:`sb-legend-cell`,children:[(0,a.jsx)(E,{}),(0,a.jsxs)(`div`,{className:`sb-legend-meta`,children:[(0,a.jsx)(`span`,{className:`sb-legend-pts`,style:{color:`#1ee683`},children:`+40`}),(0,a.jsx)(`span`,{className:`sb-legend-name`,children:`翡翠铃铛`})]})]}),(0,a.jsxs)(`div`,{className:`sb-legend-cell`,children:[(0,a.jsx)(D,{}),(0,a.jsxs)(`div`,{className:`sb-legend-meta`,children:[(0,a.jsx)(`span`,{className:`sb-legend-pts`,style:{color:`#d62839`},children:`-10`}),(0,a.jsx)(`span`,{className:`sb-legend-name`,children:`暴躁炭块`})]})]})]}),H>0&&(0,a.jsxs)(`div`,{className:`sb-best-line`,children:[(0,a.jsxs)(`span`,{children:[`BEST SCORE `,H]}),H>=d&&(0,a.jsx)(`span`,{style:{color:`#1ee683`},children:`// 水晶雪花挂饰已解锁`})]}),(0,a.jsx)(`div`,{className:`sb-cta-row`,children:(0,a.jsx)(`button`,{type:`button`,className:`px-btn crimson sb-cta-btn`,onClick:J,children:`开始打雪仗`})}),(0,a.jsx)(`div`,{className:`sb-kbd-hint`,children:`SPACE / ENTER · 开始挑战`})]}),A===`finished`&&R&&(0,a.jsxs)(`div`,{className:`sb-veil`,children:[R.isNewRecord?(0,a.jsx)(`div`,{className:`sb-record-banner`,role:`status`,children:`★ NEW RECORD · 刷新最高纪录 ★`}):(0,a.jsxs)(`div`,{className:`sb-kicker`,children:[(0,a.jsx)(`span`,{className:`sb-dot`,style:{background:`#d62839`}}),(0,a.jsx)(`span`,{children:`TIME UP // 30 秒靶场结算`})]}),(0,a.jsxs)(`div`,{className:`sb-final-score`,children:[(0,a.jsx)(`span`,{className:`sb-final-num`,style:{color:R.unlocked?`#1ee683`:`#f4f7fb`},children:R.score}),(0,a.jsx)(`span`,{className:`sb-final-unit`,children:`PTS`})]}),(0,a.jsxs)(`div`,{className:`sb-metrics-strip`,children:[(0,a.jsxs)(`div`,{className:`sb-metric-cell`,children:[(0,a.jsx)(`span`,{className:`sb-metric-label`,children:`HITS`}),(0,a.jsx)(`span`,{className:`sb-metric-val`,children:R.hits})]}),(0,a.jsxs)(`div`,{className:`sb-metric-cell`,children:[(0,a.jsx)(`span`,{className:`sb-metric-label`,children:`ACCURACY`}),(0,a.jsxs)(`span`,{className:`sb-metric-val`,children:[$,`%`]})]}),(0,a.jsxs)(`div`,{className:`sb-metric-cell`,children:[(0,a.jsx)(`span`,{className:`sb-metric-label`,children:`MAX COMBO`}),(0,a.jsx)(`span`,{className:`sb-metric-val`,children:R.maxCombo})]}),(0,a.jsxs)(`div`,{className:`sb-metric-cell`,children:[(0,a.jsx)(`span`,{className:`sb-metric-label`,children:`BEST`}),(0,a.jsx)(`span`,{className:`sb-metric-val`,children:H})]})]}),(0,a.jsxs)(`div`,{className:`sb-unlock-line`,children:[(0,a.jsx)(`span`,{className:`sb-dot`,style:{background:R.unlocked?`#1ee683`:`#d62839`}}),(0,a.jsx)(`span`,{style:{color:R.unlocked?`#1ee683`:`#f4f7fb`},children:R.unlocked?`恭喜达到 80 分！已解锁「水晶雪花挂饰」，自动挂上客厅圣诞树`:`距离解锁「水晶雪花挂饰」还差 ${Math.max(0,d-R.score)} 分 · 连击狙击翡翠铃铛可拿高分`})]}),(0,a.jsxs)(`div`,{className:`sb-cta-row`,children:[(0,a.jsx)(`button`,{type:`button`,className:`px-btn crimson sb-cta-btn`,onClick:J,children:`再来一局`}),(0,a.jsx)(`button`,{type:`button`,className:`px-btn ghost sb-cta-btn`,"data-sb-close":`true`,onClick:n,children:`返回小屋`})]}),(0,a.jsx)(`div`,{className:`sb-kbd-hint`,children:`SPACE / ENTER · 快速重开`})]})]})]})};export{O as SnowballFightModal};
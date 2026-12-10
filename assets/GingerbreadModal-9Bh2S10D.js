import{_ as e,g as t,v as n}from"./index-D0Z0e64b.js";import{t as r}from"./FullscreenShell-esna2CU6.js";var i=n(e(),1),a=t(),o=[{id:`gingerbread`,index:`01`,name:`经典姜饼人`,tagline:`圣诞夜标准轮廓`,perfectNote:`肉桂与姜香在零点刚刚凝结，酥脆得像炉火边的圣诞夜。`},{id:`tree`,index:`02`,name:`圣诞小松树`,tagline:`层叠松针切模`,perfectNote:`松针边缘刚好烤出利落脆壳，缀上白糖霜即刻点亮餐桌。`},{id:`dog`,index:`03`,name:`狗头饼干`,tagline:`灵魂斜眼垂耳款`,perfectNote:`招牌斜眼与垂耳刚好烤出金黄焦香，连客厅的小白狗都忍不住斜眼偷瞄。`},{id:`siamese`,index:`04`,name:`暹罗猫饼干`,tagline:`挖煤小猫焦边款`,perfectNote:`耳尖与脸颊刚好烤出挖煤焦色，连客厅的暹罗猫都直盯不放。`}],s=[{id:`smile`,label:`白糖霜笑脸`,swatch:`#f4f7fb`,bonus:5},{id:`sprinkles`,label:`红绿糖豆`,swatch:`#d62839`,bonus:5},{id:`scarf`,label:`圣诞红围巾`,swatch:`#f23f50`,bonus:5},{id:`snowflake`,label:`雪花糖霜`,swatch:`#1ee683`,bonus:5}],c=[{id:`choose`,code:`01`,label:`模具`},{id:`baking`,code:`02`,label:`控温`},{id:`decorate`,code:`03`,label:`糖霜`},{id:`result`,code:`04`,label:`出炉`}],l=37,u=63,d=[{left:13,bottom:16,size:3,delay:0,duration:1.55,driftX:-6,variant:`primary`},{left:22,bottom:18,size:4,delay:.42,duration:1.8,driftX:4,variant:`snow`},{left:31,bottom:14,size:3,delay:.88,duration:1.45,driftX:-4,variant:`accent`},{left:39,bottom:20,size:3,delay:.22,duration:1.7,driftX:5,variant:`primary`},{left:48,bottom:15,size:4,delay:1.05,duration:1.6,driftX:-3,variant:`snow`},{left:57,bottom:19,size:3,delay:.56,duration:1.5,driftX:6,variant:`accent`},{left:66,bottom:16,size:4,delay:.14,duration:1.85,driftX:-5,variant:`primary`},{left:75,bottom:18,size:3,delay:.74,duration:1.48,driftX:4,variant:`snow`},{left:83,bottom:15,size:3,delay:1.18,duration:1.68,driftX:-6,variant:`accent`},{left:89,bottom:17,size:4,delay:.34,duration:1.58,driftX:3,variant:`primary`}];async function f(e,t){if(!e)return!1;let n=e.cloneNode(!0);n.removeAttribute(`style`),n.removeAttribute(`class`),n.setAttribute(`xmlns`,`http://www.w3.org/2000/svg`),n.setAttribute(`width`,`512`),n.setAttribute(`height`,`512`),n.setAttribute(`viewBox`,`0 0 32 32`),n.setAttribute(`shape-rendering`,`crispEdges`);let r=new XMLSerializer().serializeToString(n),i=new Blob([r],{type:`image/svg+xml;charset=utf-8`}),a=URL.createObjectURL(i);try{let e=await new Promise((e,t)=>{let n=new Image;n.decoding=`async`,n.onload=()=>e(n),n.onerror=()=>t(Error(`Failed to load serialized cookie SVG`)),n.src=a}),n=document.createElement(`canvas`);n.width=512,n.height=512;let r=n.getContext(`2d`);if(!r)return!1;r.imageSmoothingEnabled=!1,r.clearRect(0,0,512,512),r.drawImage(e,0,0,512,512);let i=`christmas_cookie_${t}.png`,o=await new Promise(e=>{n.toBlob(t=>e(t),`image/png`)}),s=document.createElement(`a`);if(s.download=i,o){let e=URL.createObjectURL(o);s.href=e,document.body.appendChild(s),s.click(),document.body.removeChild(s),window.setTimeout(()=>URL.revokeObjectURL(e),1500)}else s.href=n.toDataURL(`image/png`),document.body.appendChild(s),s.click(),document.body.removeChild(s);return!0}finally{URL.revokeObjectURL(a)}}function p(e,t,n){return Math.max(t,Math.min(n,e))}function m(e,t,n){return Math.round(e+(t-e)*p(n,0,1))}function h(e,t,n){let r=parseInt(e.slice(1),16),i=parseInt(t.slice(1),16);return`rgb(${m(r>>16&255,i>>16&255,n)}, ${m(r>>8&255,i>>8&255,n)}, ${m(r&255,i&255,n)})`}function g(e,t){if(t)return{base:`#1e222b`,light:`#323846`,shade:`#12151c`,outline:`#05070a`,earDark:`#0f1218`};if(e<=50){let t=e/50;return{base:h(`#dde3ec`,`#be6d38`,t),light:h(`#f1f5fa`,`#da8e59`,t),shade:h(`#b8c3d4`,`#8f4920`,t),outline:h(`#637087`,`#3c1b0c`,t),earDark:h(`#9aa7bc`,`#5c2c14`,t)}}let n=p((e-50)/42,0,1);return{base:h(`#be6d38`,`#232630`,n),light:h(`#da8e59`,`#383d4d`,n),shade:h(`#8f4920`,`#13161d`,n),outline:h(`#3c1b0c`,`#07090d`,n),earDark:h(`#5c2c14`,`#11141a`,n)}}function _(e){let t=[];for(let n=0;n<e.length;n+=1){let r=e[n],i=0;for(;i<r.length;){let e=r[i];if(e===`.`){i+=1;continue}let a=i;for(;i<r.length&&r[i]===e;)i+=1;t.push({x:a,y:n,w:i-a,ch:e})}}return t}var v=_(`................................,................................,................................,............OOOOOOOO............,..OOOOO...OOLLLLLLLLOO..........,.OLLLLLOOOLLBBBBBBBBLLOO........,.OLBBBBBOOBBBBBBBBBBBBBLO.......,.OBBBBBBBOBBBBBBBBBBBBBBSO......,.OBBBBBBBBBBBBBBBBBBBBBBBSO.....,.OBBBBBBBBBBBBBBBBBBBBBBBBSO....,.OBBBBBBBBBBBBBBBBBBBBBBBBBSO...,.OBBSSSBBBBBBBBBBBBBBBBBBBBBSO..,..OOEOOBBBBBBBBBBBBBBBBBBBBBBSO.,....OOBBBBBBBBBBBBBBBBBBBBBBBBO.,.....OBBBBBBBBBBBBBBBBBBBOBBBBO.,.....OBBBBBBBBBBBBBBBBBBBOOBBSO.,.....OBBBBBBBBBBBBBBBBBBBBOSSO..,.....OBBBBBBBBBBBBBBBBBBBBOOO...,.....OBBBBBBBBBBBBBBBBBBSO......,.....OBBBBBBBBBBBBBBBBBBSO......,.....OBBNNNNBBBBBBBBBBBSSO......,.....OBNNNNNNBBBBBBBBBSSO.......,.....OBBNNNNBBBBBBBBSSOO........,......OBBBBBBBBBBBSSOO..........,.......OBBSSSSBBSSOO............,........OOSSSSSSOO..............,..........OOOOOO................,................................,................................,................................,................................,................................`.split(`,`)),y=_(`................................,................................,................................,................................,................................,................................,................................,................................,................................,................................,................................,.......KKKK.....................,......KWWKKK.....KKKK...........,......KWWKKKK...KWWKKK..........,......KWWKKKK...KWWKKKK.........,......KWWKKKK...KWWKKKK.........,.......KKKKK....KWWKKKK.........,.................KKKKK..........,................................,................................,................................,................................,................................,................................,................................,................................,................................,................................,................................,................................,................................,................................`.split(`,`)),b=({mold:e,heat:t,burnt:n,toppings:r,size:i=160,showSmoke:o=!1,svgRef:s,className:c})=>{let l=g(t,n),u=!n&&r.smile,d=!n&&r.sprinkles,f=!n&&r.scarf,p=!n&&r.snowflake,m={"--gb-cookie-size":`${i}px`};return(0,a.jsxs)(`div`,{className:c?`gb-cookie-wrap ${c}`:`gb-cookie-wrap`,style:m,children:[o&&(0,a.jsx)(`div`,{"aria-hidden":`true`,style:{position:`absolute`,inset:0,pointerEvents:`none`,overflow:`visible`},children:[0,1,2,3,4,5].map(e=>(0,a.jsx)(`span`,{className:`gb-smoke-puff`,style:{left:`${20+e*12}%`,top:`${12+e%3*8}%`,animationDelay:`${e*.34}s`,width:e%2==0?14:10,height:e%2==0?14:10}},e))}),(0,a.jsxs)(`svg`,{ref:s,xmlns:`http://www.w3.org/2000/svg`,width:`100%`,height:`100%`,viewBox:`0 0 32 32`,shapeRendering:`crispEdges`,className:`pixel-art`,style:{filter:n?`drop-shadow(0 0 18px rgba(214, 40, 57, 0.22))`:`drop-shadow(0 10px 24px rgba(0, 0, 0, 0.72))`},children:[e===`gingerbread`&&(0,a.jsxs)(`g`,{children:[(0,a.jsx)(`rect`,{x:`11`,y:`3`,width:`10`,height:`1`,fill:l.outline}),(0,a.jsx)(`rect`,{x:`10`,y:`4`,width:`12`,height:`8`,fill:l.outline}),(0,a.jsx)(`rect`,{x:`4`,y:`12`,width:`24`,height:`5`,fill:l.outline}),(0,a.jsx)(`rect`,{x:`9`,y:`17`,width:`14`,height:`5`,fill:l.outline}),(0,a.jsx)(`rect`,{x:`8`,y:`22`,width:`6`,height:`7`,fill:l.outline}),(0,a.jsx)(`rect`,{x:`18`,y:`22`,width:`6`,height:`7`,fill:l.outline}),(0,a.jsx)(`rect`,{x:`11`,y:`4`,width:`10`,height:`8`,fill:l.base}),(0,a.jsx)(`rect`,{x:`5`,y:`13`,width:`22`,height:`3`,fill:l.base}),(0,a.jsx)(`rect`,{x:`10`,y:`12`,width:`12`,height:`10`,fill:l.base}),(0,a.jsx)(`rect`,{x:`9`,y:`22`,width:`4`,height:`6`,fill:l.base}),(0,a.jsx)(`rect`,{x:`19`,y:`22`,width:`4`,height:`6`,fill:l.base}),(0,a.jsx)(`rect`,{x:`12`,y:`5`,width:`7`,height:`1`,fill:l.light}),(0,a.jsx)(`rect`,{x:`11`,y:`6`,width:`2`,height:`3`,fill:l.light}),(0,a.jsx)(`rect`,{x:`6`,y:`13`,width:`4`,height:`1`,fill:l.light}),(0,a.jsx)(`rect`,{x:`20`,y:`13`,width:`5`,height:`1`,fill:l.shade}),(0,a.jsx)(`rect`,{x:`20`,y:`16`,width:`2`,height:`5`,fill:l.shade}),(0,a.jsx)(`rect`,{x:`12`,y:`25`,width:`1`,height:`3`,fill:l.shade}),(0,a.jsx)(`rect`,{x:`22`,y:`25`,width:`1`,height:`3`,fill:l.shade}),!n&&(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(`rect`,{x:`6`,y:`13`,width:`1`,height:`3`,fill:`#f4f7fb`,opacity:`0.75`}),(0,a.jsx)(`rect`,{x:`25`,y:`13`,width:`1`,height:`3`,fill:`#f4f7fb`,opacity:`0.75`})]})]}),e===`tree`&&(0,a.jsxs)(`g`,{children:[(0,a.jsx)(`rect`,{x:`15`,y:`2`,width:`2`,height:`2`,fill:l.outline}),(0,a.jsx)(`rect`,{x:`13`,y:`4`,width:`6`,height:`3`,fill:l.outline}),(0,a.jsx)(`rect`,{x:`11`,y:`7`,width:`10`,height:`4`,fill:l.outline}),(0,a.jsx)(`rect`,{x:`9`,y:`11`,width:`14`,height:`5`,fill:l.outline}),(0,a.jsx)(`rect`,{x:`6`,y:`16`,width:`20`,height:`5`,fill:l.outline}),(0,a.jsx)(`rect`,{x:`4`,y:`21`,width:`24`,height:`4`,fill:l.outline}),(0,a.jsx)(`rect`,{x:`13`,y:`25`,width:`6`,height:`5`,fill:l.outline}),(0,a.jsx)(`rect`,{x:`15`,y:`3`,width:`2`,height:`2`,fill:l.base}),(0,a.jsx)(`rect`,{x:`14`,y:`5`,width:`4`,height:`3`,fill:l.base}),(0,a.jsx)(`rect`,{x:`12`,y:`8`,width:`8`,height:`3`,fill:l.base}),(0,a.jsx)(`rect`,{x:`10`,y:`12`,width:`12`,height:`4`,fill:l.base}),(0,a.jsx)(`rect`,{x:`7`,y:`17`,width:`18`,height:`4`,fill:l.base}),(0,a.jsx)(`rect`,{x:`5`,y:`22`,width:`22`,height:`2`,fill:l.base}),(0,a.jsx)(`rect`,{x:`14`,y:`25`,width:`4`,height:`4`,fill:l.shade}),(0,a.jsx)(`rect`,{x:`14`,y:`6`,width:`2`,height:`1`,fill:l.light}),(0,a.jsx)(`rect`,{x:`12`,y:`9`,width:`3`,height:`1`,fill:l.light}),(0,a.jsx)(`rect`,{x:`10`,y:`13`,width:`4`,height:`1`,fill:l.light}),(0,a.jsx)(`rect`,{x:`7`,y:`18`,width:`5`,height:`1`,fill:l.light}),(0,a.jsx)(`rect`,{x:`19`,y:`19`,width:`5`,height:`2`,fill:l.shade}),(0,a.jsx)(`rect`,{x:`21`,y:`22`,width:`5`,height:`2`,fill:l.shade})]}),e===`dog`&&(0,a.jsxs)(`g`,{children:[v.map((e,t)=>{let r=e.ch===`O`?l.outline:e.ch===`L`?l.light:e.ch===`S`?l.shade:e.ch===`E`?l.earDark:e.ch===`N`?n?`#05070a`:u?`#0e0a0a`:l.outline:l.base;return(0,a.jsx)(`rect`,{x:e.x,y:e.y,width:e.w,height:1,fill:r},t)}),!n&&(0,a.jsx)(`rect`,{x:`8`,y:`20`,width:`1`,height:`1`,fill:`#8c807e`,opacity:`0.85`})]}),e===`siamese`&&(0,a.jsxs)(`g`,{children:[(0,a.jsx)(`rect`,{x:`7`,y:`4`,width:`5`,height:`6`,fill:l.outline}),(0,a.jsx)(`rect`,{x:`20`,y:`4`,width:`5`,height:`6`,fill:l.outline}),(0,a.jsx)(`rect`,{x:`7`,y:`8`,width:`18`,height:`10`,fill:l.outline}),(0,a.jsx)(`rect`,{x:`9`,y:`18`,width:`14`,height:`10`,fill:l.outline}),(0,a.jsx)(`rect`,{x:`23`,y:`21`,width:`5`,height:`6`,fill:l.outline}),(0,a.jsx)(`rect`,{x:`25`,y:`18`,width:`3`,height:`4`,fill:l.outline}),(0,a.jsx)(`rect`,{x:`8`,y:`5`,width:`3`,height:`4`,fill:l.earDark}),(0,a.jsx)(`rect`,{x:`21`,y:`5`,width:`3`,height:`4`,fill:l.earDark}),(0,a.jsx)(`rect`,{x:`8`,y:`9`,width:`16`,height:`8`,fill:l.base}),(0,a.jsx)(`rect`,{x:`10`,y:`18`,width:`12`,height:`9`,fill:l.base}),(0,a.jsx)(`rect`,{x:`22`,y:`22`,width:`5`,height:`4`,fill:l.earDark}),(0,a.jsx)(`rect`,{x:`26`,y:`19`,width:`1`,height:`4`,fill:l.earDark}),(0,a.jsx)(`rect`,{x:`12`,y:`11`,width:`8`,height:`5`,fill:l.earDark,opacity:`0.6`}),(0,a.jsx)(`rect`,{x:`9`,y:`10`,width:`3`,height:`1`,fill:l.light}),(0,a.jsx)(`rect`,{x:`11`,y:`20`,width:`3`,height:`4`,fill:l.light}),(0,a.jsx)(`rect`,{x:`11`,y:`25`,width:`3`,height:`2`,fill:l.earDark}),(0,a.jsx)(`rect`,{x:`18`,y:`25`,width:`3`,height:`2`,fill:l.earDark})]}),n&&(0,a.jsx)(`g`,{children:e===`dog`?(0,a.jsxs)(a.Fragment,{children:[y.map((e,t)=>(0,a.jsx)(`rect`,{x:e.x,y:e.y,width:e.w,height:1,fill:e.ch===`W`?`#f4f7fb`:`#05070a`},t)),(0,a.jsx)(`rect`,{x:`7`,y:`17`,width:`1`,height:`2`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`22`,y:`19`,width:`1`,height:`1`,fill:`#f23f50`}),(0,a.jsx)(`rect`,{x:`16`,y:`23`,width:`1`,height:`1`,fill:`#d62839`})]}):(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(`rect`,{x:`13`,y:`18`,width:`1`,height:`3`,fill:`#05070a`}),(0,a.jsx)(`rect`,{x:`14`,y:`20`,width:`2`,height:`1`,fill:`#05070a`}),(0,a.jsx)(`rect`,{x:`18`,y:`16`,width:`1`,height:`2`,fill:`#05070a`}),(0,a.jsx)(`rect`,{x:`12`,y:`8`,width:`2`,height:`1`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`13`,y:`9`,width:`1`,height:`1`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`18`,y:`8`,width:`2`,height:`1`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`18`,y:`9`,width:`1`,height:`1`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`11`,y:`10`,width:`1`,height:`2`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`14`,y:`12`,width:`4`,height:`1`,fill:`#909cb0`}),(0,a.jsx)(`rect`,{x:`13`,y:`13`,width:`1`,height:`1`,fill:`#909cb0`}),(0,a.jsx)(`rect`,{x:`18`,y:`13`,width:`1`,height:`1`,fill:`#909cb0`}),(0,a.jsx)(`rect`,{x:`16`,y:`21`,width:`1`,height:`1`,fill:`#f23f50`}),(0,a.jsx)(`rect`,{x:`20`,y:`15`,width:`1`,height:`1`,fill:`#d62839`})]})}),!n&&!u&&(0,a.jsx)(`g`,{children:e===`dog`?y.map((e,t)=>(0,a.jsx)(`rect`,{x:e.x,y:e.y,width:e.w,height:1,fill:e.ch===`W`?l.light:l.earDark},t)):(0,a.jsxs)(`g`,{opacity:`0.55`,children:[(0,a.jsx)(`rect`,{x:13,y:e===`tree`?11:e===`siamese`?12:7,width:1,height:1,fill:`#07090d`}),(0,a.jsx)(`rect`,{x:18,y:e===`tree`?11:e===`siamese`?12:7,width:1,height:1,fill:`#07090d`})]})}),u&&(0,a.jsx)(`g`,{children:e===`tree`?(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(`rect`,{x:`13`,y:`10`,width:`2`,height:`2`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`17`,y:`10`,width:`2`,height:`2`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`14`,y:`11`,width:`1`,height:`1`,fill:`#07090d`}),(0,a.jsx)(`rect`,{x:`18`,y:`11`,width:`1`,height:`1`,fill:`#07090d`}),(0,a.jsx)(`rect`,{x:`12`,y:`12`,width:`1`,height:`1`,fill:`#f23f50`}),(0,a.jsx)(`rect`,{x:`19`,y:`12`,width:`1`,height:`1`,fill:`#f23f50`}),(0,a.jsx)(`rect`,{x:`14`,y:`13`,width:`4`,height:`1`,fill:`#f4f7fb`})]}):e===`dog`?(0,a.jsx)(a.Fragment,{children:y.map((e,t)=>(0,a.jsx)(`rect`,{x:e.x,y:e.y,width:e.w,height:1,fill:e.ch===`W`?`#f4f7fb`:`#07090d`},t))}):e===`siamese`?(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(`rect`,{x:`12`,y:`11`,width:`2`,height:`2`,fill:`#1ee683`}),(0,a.jsx)(`rect`,{x:`18`,y:`11`,width:`2`,height:`2`,fill:`#1ee683`}),(0,a.jsx)(`rect`,{x:`13`,y:`11`,width:`1`,height:`1`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`19`,y:`11`,width:`1`,height:`1`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`11`,y:`13`,width:`1`,height:`1`,fill:`#f23f50`}),(0,a.jsx)(`rect`,{x:`20`,y:`13`,width:`1`,height:`1`,fill:`#f23f50`}),(0,a.jsx)(`rect`,{x:`15`,y:`13`,width:`2`,height:`1`,fill:`#f23f50`}),(0,a.jsx)(`rect`,{x:`14`,y:`14`,width:`1`,height:`1`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`17`,y:`14`,width:`1`,height:`1`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`15`,y:`15`,width:`2`,height:`1`,fill:`#f4f7fb`})]}):(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(`rect`,{x:`12`,y:`7`,width:`2`,height:`2`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`18`,y:`7`,width:`2`,height:`2`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`13`,y:`8`,width:`1`,height:`1`,fill:`#07090d`}),(0,a.jsx)(`rect`,{x:`19`,y:`8`,width:`1`,height:`1`,fill:`#07090d`}),(0,a.jsx)(`rect`,{x:`11`,y:`9`,width:`1`,height:`1`,fill:`#f23f50`}),(0,a.jsx)(`rect`,{x:`20`,y:`9`,width:`1`,height:`1`,fill:`#f23f50`}),(0,a.jsx)(`rect`,{x:`13`,y:`10`,width:`1`,height:`1`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`14`,y:`11`,width:`4`,height:`1`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`18`,y:`10`,width:`1`,height:`1`,fill:`#f4f7fb`})]})}),d&&(0,a.jsx)(`g`,{children:e===`tree`?(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(`rect`,{x:`15`,y:`3`,width:`2`,height:`2`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`13`,y:`8`,width:`2`,height:`2`,fill:`#d62839`}),(0,a.jsx)(`rect`,{x:`18`,y:`14`,width:`2`,height:`2`,fill:`#1ee683`}),(0,a.jsx)(`rect`,{x:`11`,y:`17`,width:`2`,height:`2`,fill:`#f23f50`}),(0,a.jsx)(`rect`,{x:`20`,y:`18`,width:`2`,height:`2`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`9`,y:`22`,width:`2`,height:`2`,fill:`#d62839`}),(0,a.jsx)(`rect`,{x:`16`,y:`21`,width:`2`,height:`2`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`22`,y:`22`,width:`2`,height:`2`,fill:`#1ee683`})]}):e===`dog`?(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(`rect`,{x:`13`,y:`6`,width:`2`,height:`2`,fill:`#d62839`}),(0,a.jsx)(`rect`,{x:`18`,y:`7`,width:`2`,height:`2`,fill:`#1ee683`}),(0,a.jsx)(`rect`,{x:`4`,y:`8`,width:`1`,height:`2`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`27`,y:`13`,width:`1`,height:`2`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`17`,y:`21`,width:`2`,height:`1`,fill:`#1ee683`}),(0,a.jsx)(`rect`,{x:`21`,y:`19`,width:`2`,height:`1`,fill:`#f23f50`})]}):(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(`rect`,{x:`15`,y:`16`,width:`2`,height:`2`,fill:`#d62839`}),(0,a.jsx)(`rect`,{x:`15`,y:`19`,width:`2`,height:`2`,fill:`#1ee683`}),(0,a.jsx)(`rect`,{x:`12`,y:`18`,width:`1`,height:`1`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`19`,y:`18`,width:`1`,height:`1`,fill:`#1ee683`}),(0,a.jsx)(`rect`,{x:`13`,y:`21`,width:`1`,height:`1`,fill:`#f23f50`}),(0,a.jsx)(`rect`,{x:`18`,y:`21`,width:`1`,height:`1`,fill:`#f4f7fb`})]})}),f&&(0,a.jsx)(`g`,{children:e===`tree`?(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(`rect`,{x:`9`,y:`15`,width:`14`,height:`2`,fill:`#d62839`}),(0,a.jsx)(`rect`,{x:`11`,y:`15`,width:`2`,height:`2`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`15`,y:`15`,width:`2`,height:`2`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`19`,y:`15`,width:`2`,height:`2`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`19`,y:`17`,width:`3`,height:`4`,fill:`#d62839`}),(0,a.jsx)(`rect`,{x:`19`,y:`20`,width:`3`,height:`1`,fill:`#1ee683`})]}):e===`dog`?(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(`rect`,{x:`9`,y:`25`,width:`10`,height:`2`,fill:`#d62839`}),(0,a.jsx)(`rect`,{x:`11`,y:`25`,width:`1`,height:`2`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`14`,y:`25`,width:`1`,height:`2`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`17`,y:`25`,width:`1`,height:`2`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`19`,y:`24`,width:`2`,height:`2`,fill:`#d62839`}),(0,a.jsx)(`rect`,{x:`20`,y:`25`,width:`1`,height:`1`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`21`,y:`23`,width:`1`,height:`2`,fill:`#d62839`}),(0,a.jsx)(`rect`,{x:`22`,y:`22`,width:`1`,height:`2`,fill:`#d62839`}),(0,a.jsx)(`rect`,{x:`16`,y:`27`,width:`3`,height:`2`,fill:`#d62839`}),(0,a.jsx)(`rect`,{x:`16`,y:`28`,width:`1`,height:`1`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`16`,y:`29`,width:`3`,height:`1`,fill:`#1ee683`})]}):e===`siamese`?(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(`rect`,{x:`9`,y:`16`,width:`14`,height:`3`,fill:`#d62839`}),(0,a.jsx)(`rect`,{x:`11`,y:`16`,width:`2`,height:`3`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`15`,y:`16`,width:`2`,height:`3`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`19`,y:`16`,width:`2`,height:`3`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`18`,y:`19`,width:`3`,height:`4`,fill:`#d62839`}),(0,a.jsx)(`rect`,{x:`18`,y:`22`,width:`3`,height:`1`,fill:`#1ee683`})]}):(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(`rect`,{x:`10`,y:`12`,width:`12`,height:`3`,fill:`#d62839`}),(0,a.jsx)(`rect`,{x:`12`,y:`12`,width:`2`,height:`3`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`16`,y:`12`,width:`2`,height:`3`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`20`,y:`12`,width:`1`,height:`3`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`18`,y:`15`,width:`3`,height:`5`,fill:`#d62839`}),(0,a.jsx)(`rect`,{x:`18`,y:`17`,width:`3`,height:`1`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`18`,y:`19`,width:`3`,height:`1`,fill:`#1ee683`})]})}),p&&(0,a.jsxs)(`g`,{children:[(0,a.jsx)(`rect`,{x:`5`,y:`6`,width:`1`,height:`3`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`4`,y:`7`,width:`3`,height:`1`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`26`,y:`5`,width:`1`,height:`3`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`25`,y:`6`,width:`3`,height:`1`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`27`,y:`24`,width:`1`,height:`3`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`26`,y:`25`,width:`3`,height:`1`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`4`,y:`23`,width:`1`,height:`1`,fill:`#1ee683`}),(0,a.jsx)(`rect`,{x:`11`,y:`5`,width:`1`,height:`1`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`20`,y:`5`,width:`1`,height:`1`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`16`,y:`14`,width:`1`,height:`1`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`11`,y:`23`,width:`1`,height:`1`,fill:`#f4f7fb`}),(0,a.jsx)(`rect`,{x:`20`,y:`23`,width:`1`,height:`1`,fill:`#f4f7fb`})]})]})]})},x=({highScore:e,onFinish:t,onClose:n,playSfx:m})=>{let[h,g]=(0,i.useState)(`choose`),[_,v]=(0,i.useState)(`gingerbread`),[y,x]=(0,i.useState)(8),[S,C]=(0,i.useState)(`perfect`),[w,T]=(0,i.useState)(50),[E,D]=(0,i.useState)(0),[O,k]=(0,i.useState)(0),[A,j]=(0,i.useState)({smile:!0,sprinkles:!1,scarf:!1,snowflake:!1}),[M,N]=(0,i.useState)(!1),[P,F]=(0,i.useState)(`idle`),I=(0,i.useRef)(8),L=(0,i.useRef)(null),R=(0,i.useRef)(!1),z=(0,i.useRef)(null),B=(0,i.useRef)(null),V=(0,i.useRef)(null),H=o.find(e=>e.id===_)??o[0],U=(0,i.useCallback)(()=>{L.current!==null&&(cancelAnimationFrame(L.current),L.current=null)},[]);(0,i.useEffect)(()=>()=>{U(),z.current!==null&&window.clearTimeout(z.current),B.current!==null&&window.clearTimeout(B.current)},[U]),(0,i.useEffect)(()=>{if(h!==`baking`){U();return}let e=null,t=n=>{e===null&&(e=n);let r=(n-e)/1e3,i=4+(.5-.5*Math.cos(r*2.05+.35))*92;I.current=i,x(i),L.current=requestAnimationFrame(t)};return L.current=requestAnimationFrame(t),()=>{U()}},[h,U]);let W=(0,i.useCallback)(()=>{m(`ui_click`),R.current=!1,I.current=8,x(8),F(`idle`),B.current!==null&&(window.clearTimeout(B.current),B.current=null),j({smile:!0,sprinkles:!1,scarf:!1,snowflake:!1}),g(`baking`)},[m]),G=(0,i.useCallback)(()=>{if(h!==`baking`)return;U();let e=I.current;T(e),e>=u?(C(`burnt`),D(0),k(0),F(`idle`),m(`oven_burn`),N(!0),z.current!==null&&window.clearTimeout(z.current),z.current=window.setTimeout(()=>{N(!1)},480),R.current||(R.current=!0,t(0,!1,!0)),g(`result`)):(m(`oven_ding`),e>=l?(C(`perfect`),D(100)):(C(`underbaked`),D(50)),g(`decorate`))},[h,U,m,t]),K=(0,i.useCallback)(()=>{m(`ui_click`),U(),R.current=!1,x(8),F(`idle`),B.current!==null&&(window.clearTimeout(B.current),B.current=null),g(`choose`)},[m,U]),q=(0,i.useCallback)(async()=>{if(P!==`saving`){m(`ui_click`),F(`saving`);try{await f(V.current,_)?(m(`oven_ding`),F(`saved`),B.current!==null&&window.clearTimeout(B.current),B.current=window.setTimeout(()=>{F(`idle`)},2e3)):F(`idle`)}catch{F(`idle`)}}},[m,_,P]);(0,i.useEffect)(()=>{let e=e=>{if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||e.code!==`Space`&&e.key!==` `&&e.key!==`Enter`)return;let t=e.target;if(!t?.closest(`.fs-back-btn`)){if(h===`choose`)e.preventDefault(),W();else if(h===`baking`)e.preventDefault(),G();else if(h===`result`){if(t?.closest(`[data-gb-action="secondary"]`))return;e.preventDefault(),K()}}};return window.addEventListener(`keydown`,e),()=>window.removeEventListener(`keydown`,e)},[h,W,G,K]);let J=e=>{m(`ui_click`),j(t=>({...t,[e]:!t[e]}))},Y=s.reduce((e,t)=>e+(A[t.id]?t.bonus:0),0),X=()=>{let e=E+Y;k(e),F(`idle`),m(`oven_ding`),R.current||(R.current=!0,t(e,S===`perfect`,!1)),g(`result`)},Z=y<l?`underbaked`:y<u?`perfect`:`burnt`,Q=Math.round(145+y*1.15),ee=h===`baking`?.9+Math.min(y/100,.75)*.2:1,te=c.findIndex(e=>e.id===h),$=Math.max(e,O),ne=(0,a.jsxs)(`div`,{style:{display:`flex`,alignItems:`center`,gap:18},children:[(0,a.jsx)(`div`,{className:`gb-steps-hud`,style:{display:`flex`,alignItems:`center`,gap:14,fontFamily:`var(--font-pixel)`,fontSize:11,letterSpacing:`0.08em`},children:c.map((e,t)=>{let n=e.id===h;return(0,a.jsxs)(i.Fragment,{children:[(0,a.jsxs)(`span`,{style:{color:n?`#f4f7fb`:t<te?`#1ee683`:`rgba(144, 156, 176, 0.48)`,borderBottom:n?`2px solid #d62839`:`2px solid transparent`,paddingBottom:2},children:[e.code,` `,e.label]}),t<c.length-1&&(0,a.jsx)(`span`,{style:{color:`rgba(244, 247, 251, 0.18)`},children:`/`})]},e.id)})}),(0,a.jsx)(`span`,{className:`gb-steps-divider`,"aria-hidden":`true`,style:{width:1,height:18,background:`var(--c-line)`}}),(0,a.jsxs)(`div`,{style:{display:`flex`,alignItems:`baseline`,gap:8,fontFamily:`var(--font-pixel)`},children:[(0,a.jsx)(`span`,{style:{fontSize:10,color:`var(--c-mist)`,letterSpacing:`0.1em`},children:`BEST`}),(0,a.jsx)(`span`,{style:{fontSize:14,color:$>0?`#1ee683`:`#f4f7fb`},children:$})]})]});return(0,a.jsxs)(r,{title:`姜饼人烘焙坊`,subtitle:`精准控温烤出完美圣诞姜饼 · 烤糊触发黑炭隐藏彩蛋`,accent:`red`,onClose:n,rightSlot:ne,children:[(0,a.jsx)(`style`,{children:`
        @keyframes gbSmokeRise {
          0% { transform: translate(-50%, 0) scale(0.75); opacity: 0.85; }
          60% { opacity: 0.5; }
          100% { transform: translate(-50%, -62px) scale(1.7); opacity: 0; }
        }
        @keyframes gbCoilPulse {
          0%, 100% { opacity: 0.55; }
          50% { opacity: 1; }
        }
        @keyframes gbHeatSparkRise {
          0% {
            transform: translate(0, 0);
            opacity: 0;
          }
          18% {
            opacity: var(--gb-spark-peak, 0.88);
          }
          72% {
            opacity: var(--gb-spark-mid, 0.58);
          }
          100% {
            transform: translate(var(--gb-spark-dx, 0px), -148px);
            opacity: 0;
          }
        }
        @keyframes gbPerfectFramePulse {
          0%, 100% {
            box-shadow: inset 0 0 0 2px rgba(30, 230, 131, 0.34), 0 0 10px rgba(30, 230, 131, 0.24);
          }
          50% {
            box-shadow: inset 0 0 0 4px rgba(30, 230, 131, 0.92), 0 0 20px rgba(30, 230, 131, 0.52);
          }
        }
        .gb-cookie-wrap {
          position: relative;
          width: var(--gb-cookie-mobile-size, var(--gb-cookie-size, 160px));
          height: var(--gb-cookie-mobile-size, var(--gb-cookie-size, 160px));
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }
        .gb-stage-root {
          flex: 1;
          min-height: 0;
          width: 100%;
          background: #07090d;
          display: flex;
          flex-direction: column;
          align-items: center;
          position: relative;
          overflow-y: auto;
          overflow-x: hidden;
        }
        .gb-phase-inner {
          width: 100%;
          margin: auto 0;
          padding: 28px 24px 36px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .gb-result-screen {
          flex: 1;
          width: 100%;
          min-height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 28px 24px 36px;
          text-align: center;
        }
        .gb-result-inner {
          margin: auto 0;
          width: 100%;
          max-width: 760px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 22px;
        }
        .gb-result-actions {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 14px;
          margin-top: 6px;
          width: 100%;
        }
        .gb-smoke-puff {
          position: absolute;
          background: rgba(244, 247, 251, 0.78);
          box-shadow: 4px -4px 0 rgba(144, 156, 176, 0.42);
          animation: gbSmokeRise 1.75s steps(8, end) infinite;
        }
        .gb-heat-spark {
          position: absolute;
          pointer-events: none;
          animation-name: gbHeatSparkRise;
          animation-timing-function: steps(8, end);
          animation-iteration-count: infinite;
        }
        .gb-oven-cavity.perfect-pulse {
          animation: gbPerfectFramePulse 0.72s steps(2, end) infinite;
        }
        .gb-coil-bar {
          animation: gbCoilPulse 1.1s steps(2, end) infinite;
        }
        .gb-oven-frame {
          position: relative;
          width: min(580px, 88vw);
          height: clamp(224px, 35vh, 316px);
          border: 2px solid #f4f7fb;
          padding: 10px;
          background: #0b0e14;
          cursor: pointer;
        }
        .gb-rail-labels {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          font-family: var(--font-pixel);
          font-size: 10px;
          letter-spacing: 0.1em;
          line-height: 1.2;
        }
        .gb-decorate-stage {
          width: 264px;
          height: 248px;
          display: grid;
          place-items: center;
        }
        .gb-mold-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          width: min(1040px, 92vw);
          border-top: 1px solid var(--c-line);
          border-bottom: 1px solid var(--c-line);
        }
        .gb-mold-btn {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 14px;
          padding: 34px 16px 30px;
          background: transparent;
          border: none;
          border-right: 1px solid var(--c-line);
          color: var(--c-white);
          cursor: pointer;
          transition: background 0.16s ease;
        }
        .gb-mold-btn:last-child {
          border-right: none;
        }
        .gb-mold-btn:hover {
          background: rgba(244, 247, 251, 0.04);
        }
        .gb-mold-btn.selected {
          background: rgba(214, 40, 57, 0.08);
          box-shadow: inset 0 3px 0 #d62839, inset 0 -3px 0 #d62839;
        }
        .gb-topping-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          width: min(860px, 92vw);
          border-top: 1px solid var(--c-line);
          border-bottom: 1px solid var(--c-line);
        }
        .gb-topping-btn {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 20px 12px;
          background: transparent;
          border: none;
          border-right: 1px solid var(--c-line);
          color: var(--c-mist);
          cursor: pointer;
          transition: background 0.14s ease, color 0.14s ease;
        }
        .gb-topping-btn:last-child {
          border-right: none;
        }
        .gb-topping-btn:hover {
          background: rgba(244, 247, 251, 0.04);
          color: var(--c-white);
        }
        .gb-topping-btn.active {
          background: rgba(30, 230, 131, 0.08);
          color: var(--c-white);
          box-shadow: inset 0 2px 0 #1ee683, inset 0 -2px 0 #1ee683;
        }
        @media (max-width: 760px) {
          .gb-steps-hud,
          .gb-steps-divider {
            display: none !important;
          }
          .gb-mold-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .gb-mold-btn {
            padding: 20px 10px;
            border-bottom: 1px solid var(--c-line);
          }
          .gb-mold-btn:nth-child(2n) {
            border-right: none;
          }
          .gb-topping-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .gb-topping-btn {
            border-bottom: 1px solid var(--c-line);
          }
          .gb-topping-btn:nth-child(2n) {
            border-right: none;
          }
        }
        @media (max-width: 640px) {
          .gb-phase-inner {
            padding: 18px 14px 28px;
          }
          .gb-result-screen {
            padding: 20px 16px 30px;
          }
          .gb-result-inner {
            gap: 16px;
          }
          .gb-cookie-choose {
            --gb-cookie-mobile-size: 92px;
          }
          .gb-cookie-oven {
            --gb-cookie-mobile-size: 132px;
          }
          .gb-cookie-decorate {
            --gb-cookie-mobile-size: 158px;
          }
          .gb-cookie-result {
            --gb-cookie-mobile-size: 164px;
          }
          .gb-mold-grid {
            width: min(100%, 362px);
          }
          .gb-mold-btn {
            gap: 8px;
            padding: 14px 8px;
          }
          .gb-oven-frame {
            width: min(100%, 362px);
            height: 204px;
            padding: 8px;
          }
          .gb-rail-labels {
            font-size: 8.5px;
            letter-spacing: 0.03em;
          }
          .gb-decorate-stage {
            width: 196px;
            height: 178px;
          }
          .gb-topping-grid {
            width: min(100%, 362px);
          }
          .gb-topping-btn {
            padding: 14px 8px;
            gap: 6px;
          }
          .gb-result-actions {
            gap: 10px;
          }
          .gb-result-actions .px-btn {
            padding: 11px 18px !important;
            font-size: 13.5px !important;
            letter-spacing: 0.08em !important;
          }
        }
      `}),(0,a.jsxs)(`div`,{className:`gb-stage-root`,children:[h===`choose`&&(0,a.jsxs)(`div`,{className:`gb-phase-inner`,style:{gap:`clamp(18px, 3.2vh, 34px)`},children:[(0,a.jsxs)(`div`,{style:{textAlign:`center`,display:`flex`,flexDirection:`column`,gap:10},children:[(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:11,letterSpacing:`0.24em`,color:`#d62839`},children:`STEP 01 // SELECT COOKIE MOLD`}),(0,a.jsx)(`h3`,{style:{margin:0,fontSize:`clamp(20px, 2.8vw, 32px)`,fontWeight:700,letterSpacing:`0.16em`,color:`#f4f7fb`},children:`挑选你的圣诞姜饼模具`})]}),(0,a.jsx)(`div`,{className:`gb-mold-grid`,role:`radiogroup`,"aria-label":`选择饼干模具`,children:o.map(e=>{let t=_===e.id;return(0,a.jsxs)(`button`,{type:`button`,role:`radio`,"aria-checked":t,className:`gb-mold-btn${t?` selected`:``}`,onClick:()=>{m(`ui_click`),v(e.id)},children:[(0,a.jsxs)(`div`,{style:{display:`flex`,alignItems:`center`,gap:8,fontFamily:`var(--font-pixel)`,fontSize:11,letterSpacing:`0.14em`,color:t?`#f23f50`:`var(--c-mist)`},children:[t&&(0,a.jsx)(`span`,{"aria-hidden":`true`,style:{width:6,height:6,background:`#d62839`,display:`inline-block`}}),(0,a.jsxs)(`span`,{children:[`MOLD `,e.index]})]}),(0,a.jsx)(b,{mold:e.id,heat:48,burnt:!1,toppings:{smile:!0,sprinkles:!1,scarf:t,snowflake:!1},size:136,className:`gb-cookie-choose`}),(0,a.jsxs)(`div`,{style:{textAlign:`center`,display:`flex`,flexDirection:`column`,gap:4},children:[(0,a.jsx)(`span`,{style:{fontSize:`clamp(14px, 1.8vw, 16px)`,fontWeight:700,letterSpacing:`0.1em`,color:t?`#f4f7fb`:`rgba(244, 247, 251, 0.78)`},children:e.name}),(0,a.jsx)(`span`,{style:{fontSize:11.5,color:`var(--c-mist)`,letterSpacing:`0.04em`},children:e.tagline})]})]},e.id)})}),(0,a.jsxs)(`div`,{style:{display:`flex`,flexDirection:`column`,alignItems:`center`,gap:12,textAlign:`center`},children:[(0,a.jsx)(`button`,{type:`button`,className:`px-btn crimson`,onClick:W,style:{padding:`14px 52px`,fontSize:16,letterSpacing:`0.18em`},children:`放入烤箱`}),(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:10.5,color:`var(--c-mist)`,letterSpacing:`0.08em`,lineHeight:1.5,maxWidth:`92vw`},children:`SPACE / ENTER START · PERFECT ZONE UNLOCKS ORNAMENT · SCORCH ZONE TRIGGERS EASTER EGG`})]})]}),h===`baking`&&(0,a.jsxs)(`div`,{className:`gb-phase-inner`,style:{gap:`clamp(16px, 2.8vh, 28px)`},children:[(0,a.jsxs)(`div`,{style:{width:`min(580px, 92vw)`,display:`flex`,alignItems:`baseline`,justifyContent:`space-between`,flexWrap:`wrap`,gap:8,borderBottom:`1px solid var(--c-line)`,paddingBottom:10},children:[(0,a.jsxs)(`div`,{style:{display:`flex`,alignItems:`center`,gap:10},children:[(0,a.jsx)(`span`,{"aria-hidden":`true`,style:{width:8,height:8,background:Z===`perfect`?`#1ee683`:Z===`burnt`?`#f23f50`:`#909cb0`,display:`inline-block`}}),(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:`clamp(10.5px, 1.5vw, 12px)`,letterSpacing:`0.12em`,color:Z===`perfect`?`#1ee683`:Z===`burnt`?`#f23f50`:`#f4f7fb`},children:Z===`perfect`?`PERFECT WINDOW · 完美火候`:Z===`burnt`?`SCORCH ALERT · 即将烤糊！`:`PREHEATING · 升温定型中`})]}),(0,a.jsxs)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:16,letterSpacing:`0.08em`,color:Z===`burnt`?`#f23f50`:Z===`perfect`?`#1ee683`:`#f4f7fb`},children:[Q,`°C`]})]}),(0,a.jsxs)(`div`,{className:`gb-oven-frame`,onClick:G,children:[[`top-left`,`top-right`,`bottom-left`,`bottom-right`].map(e=>{let t=Z===`perfect`?`#1ee683`:Z===`burnt`?`#f23f50`:`#f4f7fb`;return(0,a.jsx)(`span`,{"aria-hidden":`true`,style:{position:`absolute`,top:e.startsWith(`top`)?3:void 0,bottom:e.startsWith(`bottom`)?3:void 0,left:e.endsWith(`left`)?3:void 0,right:e.endsWith(`right`)?3:void 0,width:4,height:4,background:t}},e)}),(0,a.jsxs)(`div`,{className:Z===`perfect`?`gb-oven-cavity perfect-pulse`:`gb-oven-cavity`,style:{position:`relative`,width:`100%`,height:`100%`,border:`2px solid ${Z===`perfect`?`#1ee683`:Z===`burnt`?`#f23f50`:`#d62839`}`,background:Z===`burnt`?`radial-gradient(circle at 50% 55%, rgba(214, 40, 57, 0.28) 0%, #07090d 76%)`:Z===`perfect`?`radial-gradient(circle at 50% 55%, rgba(30, 230, 131, 0.18) 0%, #07090d 76%)`:`radial-gradient(circle at 50% 55%, rgba(214, 40, 57, 0.12) 0%, #07090d 76%)`,display:`flex`,flexDirection:`column`,alignItems:`center`,justifyContent:`center`,overflow:`hidden`},children:[(0,a.jsx)(`div`,{"aria-hidden":`true`,style:{position:`absolute`,inset:0,pointerEvents:`none`,zIndex:1},children:d.map((e,t)=>{let n=Z===`perfect`?e.variant===`snow`?`#f4f7fb`:`#1ee683`:e.variant===`snow`?`#f4f7fb`:`#f23f50`,r=Z===`perfect`?.95:Z===`burnt`?.92:.52+y/100*.28,i={left:`${e.left}%`,bottom:`${e.bottom}px`,width:`${e.size}px`,height:`${e.size}px`,backgroundColor:n,boxShadow:Z===`perfect`?`0 0 6px ${n}`:`0 0 0 1px rgba(7, 9, 13, 0.55)`,animationDelay:`${e.delay}s`,animationDuration:`${Z===`burnt`?e.duration*.78:e.duration}s`,"--gb-spark-dx":`${e.driftX}px`,"--gb-spark-peak":String(r),"--gb-spark-mid":String((r*.62).toFixed(2))};return(0,a.jsx)(`span`,{className:`gb-heat-spark`,style:i},t)})}),Z===`perfect`&&(0,a.jsxs)(`div`,{"aria-hidden":`true`,style:{position:`absolute`,inset:8,pointerEvents:`none`,zIndex:3},children:[(0,a.jsx)(`span`,{style:{position:`absolute`,top:0,left:0,width:10,height:10,borderTop:`2px solid #1ee683`,borderLeft:`2px solid #1ee683`}}),(0,a.jsx)(`span`,{style:{position:`absolute`,top:0,right:0,width:10,height:10,borderTop:`2px solid #1ee683`,borderRight:`2px solid #1ee683`}}),(0,a.jsx)(`span`,{style:{position:`absolute`,bottom:0,left:0,width:10,height:10,borderBottom:`2px solid #1ee683`,borderLeft:`2px solid #1ee683`}}),(0,a.jsx)(`span`,{style:{position:`absolute`,bottom:0,right:0,width:10,height:10,borderBottom:`2px solid #1ee683`,borderRight:`2px solid #1ee683`}}),(0,a.jsx)(`span`,{style:{position:`absolute`,right:6,bottom:18,padding:`2px 6px`,background:`#07090d`,border:`1px solid #1ee683`,color:`#1ee683`,fontFamily:`var(--font-pixel)`,fontSize:9,letterSpacing:`0.12em`},children:`SWEET SPOT`})]}),(0,a.jsx)(`div`,{className:`gb-coil-bar`,"aria-hidden":`true`,style:{position:`absolute`,top:12,left:24,right:24,height:4,display:`grid`,gridTemplateColumns:`repeat(12, 1fr)`,gap:8,zIndex:2},children:Array.from({length:12}).map((e,t)=>(0,a.jsx)(`span`,{style:{background:Z===`perfect`?`#1ee683`:Z===`burnt`?`#f23f50`:`#d62839`,opacity:.45+y/100*.55}},t))}),(0,a.jsx)(`div`,{style:{transform:`scale(${ee.toFixed(3)})`,transition:`transform 0.08s linear`,zIndex:2},children:(0,a.jsx)(b,{mold:_,heat:y,burnt:!1,toppings:{smile:!1,sprinkles:!1,scarf:!1,snowflake:!1},size:184,className:`gb-cookie-oven`,showSmoke:y>=69})}),(0,a.jsx)(`div`,{"aria-hidden":`true`,style:{position:`absolute`,bottom:24,left:`14%`,right:`14%`,height:4,background:`#222938`,borderTop:`2px solid rgba(244, 247, 251, 0.25)`,zIndex:2}}),(0,a.jsx)(`div`,{className:`gb-coil-bar`,"aria-hidden":`true`,style:{position:`absolute`,bottom:10,left:24,right:24,height:3,display:`grid`,gridTemplateColumns:`repeat(12, 1fr)`,gap:8,zIndex:2},children:Array.from({length:12}).map((e,t)=>(0,a.jsx)(`span`,{style:{background:Z===`perfect`?`#1ee683`:Z===`burnt`?`#f23f50`:`#d62839`,opacity:.35+y/100*.65}},t))})]})]}),(0,a.jsxs)(`div`,{style:{width:`min(880px, 92vw)`,display:`flex`,flexDirection:`column`,gap:10},children:[(0,a.jsxs)(`div`,{className:`gb-rail-labels`,children:[(0,a.jsx)(`span`,{style:{color:`#909cb0`,textAlign:`left`},children:`SLATE // UNBAKED`}),(0,a.jsx)(`span`,{style:{color:`#1ee683`,textAlign:`center`},children:`PERFECT ZONE`}),(0,a.jsx)(`span`,{style:{color:`#f23f50`,textAlign:`right`},children:`SCORCH // CHARCOAL`})]}),(0,a.jsxs)(`div`,{style:{position:`relative`,width:`100%`,height:24,display:`flex`,border:`2px solid rgba(244, 247, 251, 0.45)`,background:`#10141c`},children:[(0,a.jsx)(`div`,{style:{width:`${l}%`,height:`100%`,background:`#1c2331`,borderRight:`2px solid #07090d`}}),(0,a.jsx)(`div`,{style:{width:`26%`,height:`100%`,background:`#146641`,boxShadow:`inset 0 3px 0 #1ee683, inset 0 -3px 0 #1ee683`,borderRight:`2px solid #07090d`}}),(0,a.jsx)(`div`,{style:{width:`37%`,height:`100%`,background:`#5e0f1a`,boxShadow:`inset 0 3px 0 #d62839, inset 0 -3px 0 #d62839`}}),(0,a.jsxs)(`div`,{"aria-hidden":`true`,style:{position:`absolute`,top:-10,bottom:-10,left:`${p(y,0,100)}%`,width:4,transform:`translateX(-50%)`,background:`#f4f7fb`,boxShadow:`0 0 0 2px #07090d`,pointerEvents:`none`},children:[(0,a.jsx)(`span`,{style:{position:`absolute`,top:-4,left:-3,width:10,height:4,background:`#f4f7fb`}}),(0,a.jsx)(`span`,{style:{position:`absolute`,bottom:-4,left:-3,width:10,height:4,background:`#f4f7fb`}})]})]})]}),(0,a.jsx)(`button`,{type:`button`,className:`px-btn ${Z===`perfect`?`emerald`:`crimson`}`,onClick:G,style:{padding:`14px 36px`,fontSize:`clamp(14px, 2vw, 16px)`,letterSpacing:`0.12em`,maxWidth:`92vw`},children:`按 SPACE / ENTER 或点击立刻出炉`})]}),h===`decorate`&&(0,a.jsxs)(`div`,{className:`gb-phase-inner`,style:{gap:`clamp(16px, 2.8vh, 28px)`},children:[(0,a.jsxs)(`div`,{style:{textAlign:`center`,display:`flex`,flexDirection:`column`,gap:8},children:[(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:`clamp(10.5px, 1.5vw, 12px)`,letterSpacing:`0.16em`,color:S===`perfect`?`#1ee683`:`#909cb0`},children:S===`perfect`?`PERFECT BAKE · +100 BASE  //  TOTAL ${E+Y} PTS`:`SOFT BAKE · +50 BASE  //  TOTAL ${E+Y} PTS`}),(0,a.jsxs)(`h3`,{style:{margin:0,fontSize:`clamp(19px, 2.5vw, 28px)`,fontWeight:700,letterSpacing:`0.14em`,color:`#f4f7fb`},children:[`为刚出炉的`,H.name,`点缀糖霜`]})]}),(0,a.jsx)(`div`,{className:`gb-decorate-stage`,style:{background:S===`perfect`?`radial-gradient(circle, rgba(30, 230, 131, 0.14) 0%, transparent 68%)`:`radial-gradient(circle, rgba(244, 247, 251, 0.08) 0%, transparent 68%)`},children:(0,a.jsx)(b,{mold:_,heat:w,burnt:!1,toppings:A,size:224,className:`gb-cookie-decorate`})}),(0,a.jsx)(`div`,{className:`gb-topping-grid`,role:`group`,"aria-label":`选择糖霜装饰`,children:s.map(e=>{let t=A[e.id];return(0,a.jsxs)(`button`,{type:`button`,"aria-pressed":t,className:`gb-topping-btn${t?` active`:``}`,onClick:()=>J(e.id),children:[(0,a.jsxs)(`div`,{style:{display:`flex`,alignItems:`center`,gap:8},children:[(0,a.jsx)(`span`,{"aria-hidden":`true`,style:{width:10,height:10,background:t?e.swatch:`transparent`,border:`2px solid ${t?e.swatch:`rgba(244, 247, 251, 0.35)`}`,display:`inline-block`,flexShrink:0}}),(0,a.jsx)(`span`,{style:{fontSize:`clamp(13.5px, 1.8vw, 15px)`,fontWeight:700,letterSpacing:`0.06em`},children:e.label})]}),(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:11,letterSpacing:`0.1em`,color:t?`#1ee683`:`rgba(144, 156, 176, 0.6)`},children:t?`ON · +${e.bonus}`:`OFF · +${e.bonus}`})]},e.id)})}),(0,a.jsx)(`button`,{type:`button`,className:`px-btn emerald`,onClick:X,style:{padding:`14px 52px`,fontSize:16,letterSpacing:`0.18em`},children:`装盒完成`})]}),h===`result`&&S===`burnt`&&(0,a.jsx)(`div`,{className:`gb-result-screen${M?` anim-shake`:``}`,style:{background:`radial-gradient(circle at 50% 42%, rgba(214, 40, 57, 0.2) 0%, rgba(16, 20, 28, 0.55) 38%, #07090d 74%)`},children:(0,a.jsxs)(`div`,{className:`gb-result-inner`,children:[(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:`clamp(10.5px, 1.5vw, 12px)`,letterSpacing:`0.2em`,color:`#f23f50`,borderBottom:`2px solid #d62839`,paddingBottom:6},children:`HIDDEN EASTER EGG // CHARCOAL COOKIE`}),(0,a.jsx)(b,{mold:_,heat:96,burnt:!0,toppings:{smile:!1,sprinkles:!1,scarf:!1,snowflake:!1},size:236,className:`gb-cookie-result`,svgRef:V,showSmoke:!0}),(0,a.jsxs)(`p`,{style:{margin:0,maxWidth:680,fontSize:`clamp(18px, 3vw, 30px)`,fontWeight:700,lineHeight:1.5,letterSpacing:`0.08em`,color:`#f4f7fb`},children:[`“它烤成了一块委屈的`,(0,a.jsx)(`span`,{style:{color:`#f23f50`},children:`黑炭姜饼`}),`… 连客厅里的小狗闻了都扭头就跑！”`]}),(0,a.jsx)(`span`,{style:{fontSize:13,color:`var(--c-mist)`,letterSpacing:`0.06em`,lineHeight:1.6},children:`已触发隐藏彩蛋记录 · 下次试着在翡翠绿区出炉解锁圣诞树挂饰`}),(0,a.jsxs)(`div`,{className:`gb-result-actions`,children:[(0,a.jsx)(`button`,{type:`button`,"data-gb-action":`secondary`,className:`px-btn emerald`,disabled:P===`saving`,onClick:e=>{e.detail>0&&e.currentTarget.blur(),q()},style:{padding:`13px 26px`,fontSize:14.5,letterSpacing:`0.1em`},children:P===`saving`?`导出贴纸中…`:P===`saved`?`✓ 已保存 512×512 贴纸`:`下载像素饼干贴纸 (PNG)`}),(0,a.jsx)(`button`,{type:`button`,className:`px-btn crimson`,onClick:K,style:{padding:`13px 34px`,fontSize:15},children:`再烤一炉`}),(0,a.jsx)(`button`,{type:`button`,"data-gb-action":`secondary`,className:`px-btn ghost`,onClick:n,style:{padding:`13px 30px`,fontSize:15},children:`回到厨房`})]})]})}),h===`result`&&S!==`burnt`&&(0,a.jsx)(`div`,{className:`gb-result-screen`,style:{background:S===`perfect`?`radial-gradient(circle at 50% 40%, rgba(30, 230, 131, 0.14) 0%, #07090d 68%)`:`radial-gradient(circle at 50% 40%, rgba(244, 247, 251, 0.08) 0%, #07090d 68%)`},children:(0,a.jsxs)(`div`,{className:`gb-result-inner`,children:[(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:`clamp(10.5px, 1.5vw, 12px)`,letterSpacing:`0.2em`,color:S===`perfect`?`#1ee683`:`#909cb0`},children:S===`perfect`?`PERFECT GIFT BOX // 完美出炉`:`WARM GIFT BOX // 柔和出炉`}),(0,a.jsx)(b,{mold:_,heat:w,burnt:!1,toppings:A,size:224,className:`gb-cookie-result`,svgRef:V}),(0,a.jsxs)(`div`,{style:{display:`flex`,alignItems:`baseline`,gap:16},children:[(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:`clamp(34px, 5vw, 52px)`,color:S===`perfect`?`#1ee683`:`#f4f7fb`,lineHeight:1},children:O}),(0,a.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:14,color:`var(--c-mist)`,letterSpacing:`0.12em`},children:`PTS`})]}),(0,a.jsx)(`p`,{style:{margin:0,maxWidth:540,fontSize:`clamp(13.5px, 1.8vw, 15px)`,lineHeight:1.7,color:`rgba(244, 247, 251, 0.88)`,letterSpacing:`0.05em`},children:S===`perfect`?H.perfectNote:`${H.name}烤得软糯清甜，但还没达到酥脆焦香的黄金临界点。`}),(0,a.jsx)(`div`,{style:{borderLeft:`3px solid ${S===`perfect`?`#1ee683`:`var(--c-mist)`}`,padding:`6px 14px`,fontSize:12.5,letterSpacing:`0.06em`,lineHeight:1.55,textAlign:`left`,color:S===`perfect`?`#1ee683`:`var(--c-mist)`},children:S===`perfect`?`已解锁圣诞树挂饰「糖霜姜饼人」 · 已挂至客厅圣诞树`:`提示：让白色指针停在翡翠绿区出炉即可解锁「糖霜姜饼人挂饰」`}),(0,a.jsxs)(`div`,{className:`gb-result-actions`,children:[(0,a.jsx)(`button`,{type:`button`,"data-gb-action":`secondary`,className:`px-btn emerald`,disabled:P===`saving`,onClick:e=>{e.detail>0&&e.currentTarget.blur(),q()},style:{padding:`13px 26px`,fontSize:14.5,letterSpacing:`0.1em`},children:P===`saving`?`导出贴纸中…`:P===`saved`?`✓ 已保存 512×512 贴纸`:`下载像素饼干贴纸 (PNG)`}),(0,a.jsx)(`button`,{type:`button`,className:`px-btn crimson`,onClick:K,style:{padding:`13px 34px`,fontSize:15},children:`再烤一炉`}),(0,a.jsx)(`button`,{type:`button`,"data-gb-action":`secondary`,className:`px-btn ghost`,onClick:n,style:{padding:`13px 30px`,fontSize:15},children:`回到厨房`})]})]})})]})]})};export{x as GingerbreadModal};
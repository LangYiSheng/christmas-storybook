import{_ as e,g as t,m as n,u as r,v as i}from"./index-D0Z0e64b.js";import{t as a}from"./FullscreenShell-esna2CU6.js";var o=i(e(),1),s=t(),c=[{key:`warm`,label:`🎄 冬夜老友模板`,sublabel:`通用温暖圣诞短笺 · 填入好友称呼即可发送`,accent:`#d62839`,body:`圣诞快乐！外面的雪已经积得很厚了，快推门进来烤烤火——壁炉、热可可和亮闪闪的圣诞树都早已为你准备好啦。

谢谢你这一年的陪伴和无数开心瞬间，祝你新的一年万事顺意、天天开心，永远热忱闪亮！`,from:`在雪夜小屋等你过节的好朋友`,wish:`圣诞快乐！愿星光、雪花与好运永远偏爱我们！`},{key:`squad`,label:`🎮 开黑战友模板`,sublabel:`通用组队开黑祝福 · 适合群里每一位游戏搭子`,accent:`#1ee683`,body:`圣诞快乐！今年一起通宵开黑、语音互坑的日子真的太爽了——快滑进电竞房热身练枪，桌边还有一堆好玩的小彩蛋等你翻！

祝你新的一年把把顺手、排位连胜永不掉线，现实里也一路绿灯、暴富暴开心！`,from:`永远等你上线组队的好兄弟`,wish:`圣诞快乐！今晚别鸽，准时上线开黑！`}];function l(e){try{let t=document.createElement(`textarea`);t.value=e,t.setAttribute(`readonly`,``),t.style.position=`fixed`,t.style.top=`-9999px`,t.style.left=`-9999px`,document.body.appendChild(t),t.select(),t.setSelectionRange(0,e.length);let n=document.execCommand(`copy`);return document.body.removeChild(t),n}catch{return!1}}var u=({letter:e,initialMode:t=`read`,onClose:i,playSfx:u})=>{let[d,f]=(0,o.useState)(t),[p,m]=(0,o.useState)(t);t!==d&&(f(t),m(t));let[h,g]=(0,o.useState)(!1),[_,v]=(0,o.useState)(!1),[y,b]=(0,o.useState)(null),[x,S]=(0,o.useState)(``),[C,w]=(0,o.useState)(``),[T,E]=(0,o.useState)(``),[D,O]=(0,o.useState)(``),[k,A]=(0,o.useState)(null);(0,o.useEffect)(()=>{if(!k)return;let e=window.setTimeout(()=>A(null),3200);return()=>window.clearTimeout(e)},[k]);let j=()=>{h||_||(u(`paper_open`),v(!0),window.setTimeout(()=>{g(!0),v(!1)},240))},M=e=>{u(`ui_click`);let t=c.find(t=>t.key===e);b(e),A(null),t&&(w(t.body),E(t.from),O(t.wish))},N=()=>{u(`ui_click`),b(null),S(``),w(``),E(``),O(``),A(null)},P=e=>t=>{A(null),e(t.target.value)},{shareUrl:F,displayUrl:I,linkKind:L}=(0,o.useMemo)(()=>{let e=typeof window<`u`?`${window.location.origin}${window.location.pathname}`:``,t=x.trim(),r=C.trim(),i=T.trim(),a=D.trim();if(t&&r){let o=`${e}?card=${n({to:t,body:r,from:i||`想给你一个惊喜的朋友`,...a?{wish:a}:{}})}`;return{shareUrl:o,displayUrl:o,linkKind:`custom`}}return t?{shareUrl:`${e}?to=${encodeURIComponent(t)}`,displayUrl:`${e}?to=${t}`,linkKind:`quick_to`}:{shareUrl:``,displayUrl:``,linkKind:`empty`}},[x,C,T,D]),R=async()=>{if(!F)return;u(`globe_chime`);let e=!1;if(navigator.clipboard&&typeof navigator.clipboard.writeText==`function`)try{await navigator.clipboard.writeText(F),e=!0}catch{e=l(F)}else e=l(F);A(e?`已复制！直接发微信给 TA 吧`:`未能自动剪贴，请手动选中上方链接复制`)},z=!!(x.trim()||C.trim()),B=(0,o.useMemo)(()=>{let e=x.trim(),t=C.trim(),n=T.trim(),i=D.trim();if(t){let r=e||`远道而来的好朋友`,a=t.split(/\n+/).map(e=>e.trim()).filter(Boolean);return{id:`draft_preview`,name:r,nickname:`${r} · 专属圣诞信`,badgeText:`实时预览 · 私人火漆定制`,greeting:e?`致亲爱的 ${e}：`:`致推开这扇木门的好朋友：`,paragraphs:a.length>0?a:[t],signature:n||`想给你一个惊喜的朋友`,finaleWish:i||`${r}，圣诞快乐！愿你所愿皆成真！`}}let a=e||r.name;return{...r,id:`draft_preview`,name:a,nickname:`${a} · 圣诞贵宾`,badgeText:`实时预览 · 圣诞特别邀请函`,greeting:e?`致推开木门的好朋友 ${e}：`:r.greeting,signature:n||r.signature,finaleWish:i||(e?`${e}，圣诞快乐！愿冬夜的星光与好运常伴左右！`:r.finaleWish)}},[x,C,T,D]),V=p===`preview`,H=p===`read`&&h||V,U=V?B:e,W=p===`read`?(0,s.jsx)(`button`,{type:`button`,className:H?`px-btn ink letter-top-btn`:`px-btn ghost letter-top-btn`,onClick:()=>{u(`ui_click`),m(`generator`)},children:`定制好友链接 →`}):V?(0,s.jsx)(`button`,{type:`button`,className:`px-btn ink letter-top-btn`,onClick:()=>{u(`ui_click`),m(`generator`)},children:`← 返回编辑链接`}):(0,s.jsx)(`button`,{type:`button`,className:`px-btn ghost letter-top-btn`,onClick:()=>{u(`ui_click`),m(`read`)},children:`← 返回圣诞信`}),G={width:`100%`,border:`none`,borderBottom:`1.5px solid rgba(244, 247, 251, 0.35)`,background:`transparent`,color:`#f4f7fb`,fontFamily:`var(--font-serif)`,fontSize:15,lineHeight:1.7,padding:`10px 0 8px`,outline:`none`,borderRadius:0},K={display:`flex`,alignItems:`baseline`,justifyContent:`space-between`,gap:10,fontSize:12,fontWeight:700,color:`#909cb0`,letterSpacing:`0.12em`,marginBottom:4};return(0,s.jsxs)(a,{title:p===`read`?`圣诞专属信`:V?`信件实时预览`:`定制好友链接`,subtitle:p===`read`?e.nickname:V?`${B.nickname} · 核对排版后再复制分享`:`零后端 URL 加密生成，发给谁就只属于谁`,accent:`red`,theme:H?`white`:`dark`,onClose:i,rightSlot:W,children:[(0,s.jsx)(`style`,{children:`
        .letter-top-btn {
          padding: 6px 14px;
          font-size: 12.5px;
          letter-spacing: 0.08em;
        }
        .letter-editorial-input {
          transition: border-bottom-color 0.16s ease;
        }
        .letter-editorial-input::placeholder {
          color: rgba(144, 156, 176, 0.45);
        }
        .letter-editorial-input:focus {
          border-bottom-color: #d62839 !important;
        }
        .letter-wax-btn {
          transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.22s ease;
        }
        .letter-wax-btn:hover .letter-wax-seal {
          transform: scale(1.07);
          background: #f23f50 !important;
        }
        .letter-wax-btn:active .letter-wax-seal {
          transform: scale(0.96);
        }
        .letter-sealed-stage {
          flex: 1;
          min-height: 100%;
          width: 100%;
          background: #07090d;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: clamp(28px, 6vh, 64px) 20px;
          gap: 28px;
        }
        .letter-dateline {
          display: flex;
          align-items: center;
          gap: 12px;
          font-family: var(--font-pixel);
          font-size: 11px;
          letter-spacing: 0.22em;
          color: #909cb0;
        }
        .letter-envelope-btn {
          position: relative;
          width: min(580px, 100%);
          min-height: clamp(300px, 42vh, 360px);
          padding: 0;
          border: 2px solid #f4f7fb;
          border-radius: 0;
          background: #f4f7fb;
          color: #07090d;
          cursor: pointer;
          overflow: hidden;
          text-align: left;
          box-shadow: 0 28px 80px rgba(0, 0, 0, 0.78);
        }
        .letter-env-top {
          position: relative;
          z-index: 2;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding: 28px 28px 0;
          gap: 16px;
        }
        .letter-env-recipient {
          border-left: 3px solid #d62839;
          padding-left: 12px;
          min-width: 0;
          flex: 1 1 auto;
        }
        .letter-env-dispatch {
          font-family: var(--font-pixel);
          font-size: 10px;
          letter-spacing: 0.14em;
          color: #5a6475;
        }
        .letter-env-to {
          margin-top: 4px;
          font-family: var(--font-serif);
          font-size: clamp(16px, 2.2vw, 20px);
          font-weight: 700;
          color: #07090d;
          letter-spacing: 0.06em;
          line-height: 1.35;
          word-break: break-word;
          overflow-wrap: anywhere;
        }
        .letter-env-stamp-group {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }
        .letter-env-postmark {
          text-align: right;
          font-family: var(--font-pixel);
          font-size: 9.5px;
          line-height: 1.5;
          letter-spacing: 0.1em;
          color: #d62839;
          border-top: 1px solid #d62839;
          border-bottom: 1px solid #d62839;
          padding: 4px 6px;
          white-space: nowrap;
        }
        .letter-env-pine-stamp {
          width: 42px;
          height: 48px;
          background: #146641;
          border: 2px solid #07090d;
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }
        .letter-env-seal-wrap {
          position: relative;
          z-index: 3;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 48px 0 42px;
        }
        .letter-wax-seal {
          width: 96px;
          height: 96px;
        }
        .letter-env-bottom {
          position: relative;
          z-index: 2;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          padding: 0 28px 20px;
          font-family: var(--font-pixel);
          font-size: 10px;
          letter-spacing: 0.12em;
          color: #5a6475;
        }
        .letter-sealed-footer {
          width: min(580px, 100%);
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          padding-top: 4px;
        }
        .letter-paper-article {
          max-width: 660px;
          width: 100%;
          margin: 0 auto;
          padding: clamp(44px, 7.5vh, 88px) 24px clamp(56px, 8vh, 96px);
        }
        .letter-paper-hairline {
          display: flex;
          align-items: center;
          margin: 24px 0 40px;
        }
        .letter-paper-paragraphs {
          display: flex;
          flex-direction: column;
          gap: 22px;
          font-family: var(--font-serif);
          font-size: clamp(15.5px, 1.8vw, 17px);
          line-height: 2.05;
          color: #161c26;
          letter-spacing: 0.02em;
        }
        .letter-paper-actions {
          margin-top: 56px;
          padding-top: 24px;
          border-top: 1px solid rgba(7, 9, 13, 0.14);
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 16px;
        }
        .letter-gen-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.15fr) 1px minmax(0, 0.85fr);
          gap: 0 44px;
          width: 100%;
          max-width: 1180px;
          margin: 0 auto;
          padding: clamp(28px, 5vh, 52px) clamp(20px, 4vw, 48px) 56px;
          align-items: start;
        }
        .letter-gen-divider {
          width: 1px;
          align-self: stretch;
          background: rgba(244, 247, 251, 0.16);
        }
        .letter-gen-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }
        @media (max-width: 880px) {
          .letter-gen-grid {
            grid-template-columns: minmax(0, 1fr);
            gap: 32px 0;
          }
          .letter-gen-divider {
            width: 100%;
            height: 1px;
          }
        }
        @media (max-width: 560px) {
          .letter-sealed-stage {
            padding: 20px 14px 28px;
            gap: 18px;
          }
          .letter-dateline {
            font-size: 9.5px;
            letter-spacing: 0.14em;
            gap: 8px;
          }
          .letter-envelope-btn {
            min-height: 292px;
          }
          .letter-env-top {
            padding: 20px 16px 0;
            gap: 10px;
          }
          .letter-env-recipient {
            border-left-width: 2.5px;
            padding-left: 9px;
          }
          .letter-env-dispatch {
            font-size: 8.5px;
            letter-spacing: 0.1em;
          }
          .letter-env-to {
            margin-top: 3px;
            font-size: 14.5px;
            letter-spacing: 0.03em;
          }
          .letter-env-stamp-group {
            gap: 6px;
          }
          .letter-env-postmark {
            font-size: 8px;
            line-height: 1.4;
            letter-spacing: 0.06em;
            padding: 3px 4px;
          }
          .letter-env-pine-stamp {
            width: 32px;
            height: 38px;
          }
          .letter-env-pine-stamp svg {
            width: 16px;
            height: 20px;
          }
          .letter-env-seal-wrap {
            padding: 34px 0 30px;
          }
          .letter-wax-seal {
            width: 84px;
            height: 84px;
          }
          .letter-env-bottom {
            padding: 0 16px 18px;
            font-size: 9px;
            letter-spacing: 0.08em;
            flex-wrap: wrap;
            gap: 6px 10px;
          }
          .letter-sealed-footer {
            flex-direction: column;
            align-items: flex-start;
            gap: 10px;
          }
          .letter-paper-article {
            padding: 28px 18px 44px;
          }
          .letter-paper-hairline {
            margin: 18px 0 28px;
          }
          .letter-paper-paragraphs {
            font-size: 15px;
            line-height: 1.95;
            gap: 18px;
          }
          .letter-paper-actions {
            margin-top: 36px;
            gap: 12px;
          }
          .letter-paper-actions .px-btn {
            flex: 1 1 140px;
            padding: 10px 14px;
            font-size: 13px;
          }
          .letter-gen-grid {
            padding: 20px 16px 40px;
            gap: 24px 0;
          }
          .letter-gen-actions {
            gap: 10px;
          }
          .letter-gen-actions .px-btn {
            padding: 10px 12px;
            font-size: 13px;
          }
        }
      `}),p===`read`&&!h?(0,s.jsxs)(`div`,{className:`letter-sealed-stage`,children:[(0,s.jsxs)(`div`,{className:`letter-dateline`,children:[(0,s.jsx)(`span`,{style:{width:6,height:6,background:`#d62839`,display:`inline-block`}}),(0,s.jsx)(`span`,{children:`NOIR WINTER POST // DEC 25`}),(0,s.jsx)(`span`,{style:{width:6,height:6,background:`#146641`,display:`inline-block`}})]}),(0,s.jsxs)(`button`,{type:`button`,onClick:j,className:`letter-wax-btn letter-envelope-btn`,"aria-label":`点击拆信`,style:{transform:_?`scale(1.035) translateY(-8px)`:`scale(1)`,opacity:_?.45:1},children:[(0,s.jsx)(`div`,{"aria-hidden":`true`,style:{position:`absolute`,top:0,left:0,right:0,height:7,background:`repeating-linear-gradient(135deg, #d62839 0 14px, #f4f7fb 14px 26px, #146641 26px 40px, #f4f7fb 40px 52px)`}}),(0,s.jsx)(`div`,{"aria-hidden":`true`,style:{position:`absolute`,bottom:0,left:0,right:0,height:7,background:`repeating-linear-gradient(135deg, #d62839 0 14px, #f4f7fb 14px 26px, #146641 26px 40px, #f4f7fb 40px 52px)`}}),(0,s.jsxs)(`svg`,{viewBox:`0 0 580 210`,preserveAspectRatio:`none`,"aria-hidden":`true`,style:{position:`absolute`,top:7,left:0,width:`100%`,height:`58%`,pointerEvents:`none`,transformOrigin:`top center`,transition:`transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)`,transform:_?`scaleY(0.16)`:`scaleY(1)`},children:[(0,s.jsx)(`polygon`,{points:`0,0 580,0 290,178`,fill:`#eaf0f7`,stroke:`rgba(7, 9, 13, 0.24)`,strokeWidth:`1.5`}),(0,s.jsx)(`polyline`,{points:`18,8 290,164 562,8`,fill:`none`,stroke:`rgba(214, 40, 57, 0.3)`,strokeWidth:`1`,strokeDasharray:`4 4`})]}),(0,s.jsxs)(`div`,{className:`letter-env-top`,children:[(0,s.jsxs)(`div`,{className:`letter-env-recipient`,children:[(0,s.jsx)(`div`,{className:`letter-env-dispatch`,children:`PRIVATE DISPATCH`}),(0,s.jsxs)(`div`,{className:`letter-env-to`,children:[`TO: `,e.name]})]}),(0,s.jsxs)(`div`,{className:`letter-env-stamp-group`,children:[(0,s.jsxs)(`div`,{className:`letter-env-postmark`,children:[`DEC 25`,(0,s.jsx)(`br`,{}),`SNOW CABIN`]}),(0,s.jsx)(`div`,{className:`letter-env-pine-stamp`,children:(0,s.jsxs)(`svg`,{viewBox:`0 0 12 14`,width:`20`,height:`24`,shapeRendering:`crispEdges`,"aria-hidden":`true`,children:[(0,s.jsx)(`rect`,{x:`5`,y:`1`,width:`2`,height:`2`,fill:`#d62839`}),(0,s.jsx)(`rect`,{x:`4`,y:`3`,width:`4`,height:`2`,fill:`#f4f7fb`}),(0,s.jsx)(`rect`,{x:`3`,y:`5`,width:`6`,height:`2`,fill:`#1ee683`}),(0,s.jsx)(`rect`,{x:`2`,y:`7`,width:`8`,height:`2`,fill:`#f4f7fb`}),(0,s.jsx)(`rect`,{x:`1`,y:`9`,width:`10`,height:`2`,fill:`#1ee683`}),(0,s.jsx)(`rect`,{x:`5`,y:`11`,width:`2`,height:`2`,fill:`#07090d`})]})})]})]}),(0,s.jsx)(`div`,{className:`letter-env-seal-wrap`,children:(0,s.jsxs)(`div`,{className:`letter-wax-seal`,style:{background:`#d62839`,color:`#f4f7fb`,clipPath:`polygon(18% 0%, 82% 0%, 100% 18%, 100% 82%, 82% 100%, 18% 100%, 0% 82%, 0% 18%)`,display:`flex`,flexDirection:`column`,alignItems:`center`,justifyContent:`center`,gap:3,boxShadow:`inset 0 0 0 4px #7a121e`,transition:`transform 0.18s ease, background 0.16s ease`,transform:_?`scale(1.14)`:`scale(1)`},children:[(0,s.jsx)(`span`,{style:{fontFamily:`var(--font-serif)`,fontSize:22,fontWeight:700,letterSpacing:`0.16em`,paddingLeft:`0.16em`,lineHeight:1.1},children:`拆信`}),(0,s.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:9,letterSpacing:`0.14em`,opacity:.85},children:`OPEN`})]})}),(0,s.jsxs)(`div`,{className:`letter-env-bottom`,children:[(0,s.jsx)(`span`,{children:e.badgeText||`圣诞特别邀请函`}),(0,s.jsx)(`span`,{style:{color:`#d62839`},children:`CLICK SEAL TO UNSEAL`})]})]}),(0,s.jsxs)(`div`,{className:`letter-sealed-footer`,children:[(0,s.jsx)(`span`,{style:{fontSize:12.5,color:`#909cb0`,letterSpacing:`0.06em`},children:`轻点中央圣诞红火漆印，展开全屏雪白棉纸信笺`}),(0,s.jsx)(`button`,{type:`button`,onClick:()=>{u(`ui_click`),m(`generator`)},style:{background:`transparent`,border:`none`,borderBottom:`1px solid rgba(244, 247, 251, 0.35)`,padding:`2px 0`,color:`#f4f7fb`,fontFamily:`var(--font-serif)`,fontSize:13,letterSpacing:`0.06em`,cursor:`pointer`},children:`我也要给朋友写一封 →`})]})]}):H?(0,s.jsx)(`div`,{style:{flex:1,width:`100%`,background:`#f4f7fb`,color:`#07090d`},children:(0,s.jsxs)(`article`,{className:`letter-paper-article`,children:[(0,s.jsxs)(`div`,{style:{display:`flex`,alignItems:`center`,justifyContent:`space-between`,flexWrap:`wrap`,gap:14},children:[(0,s.jsxs)(`div`,{style:{display:`inline-flex`,alignItems:`center`,gap:8,padding:`6px 12px`,border:`1.5px solid #d62839`,color:`#d62839`,fontFamily:`var(--font-pixel)`,fontSize:10.5,letterSpacing:`0.14em`,fontWeight:700},children:[(0,s.jsx)(`span`,{style:{width:6,height:6,background:`#d62839`,display:`inline-block`}}),(0,s.jsx)(`span`,{children:`DEC 25 · SNOW CABIN`})]}),U.badgeText&&(0,s.jsxs)(`span`,{style:{display:`inline-flex`,alignItems:`center`,gap:8,padding:`6px 12px`,background:`#07090d`,color:`#f4f7fb`,fontSize:12,fontWeight:700,letterSpacing:`0.1em`},children:[(0,s.jsx)(`span`,{style:{width:6,height:6,background:`#1ee683`,display:`inline-block`}}),(0,s.jsx)(`span`,{children:U.badgeText})]})]}),(0,s.jsxs)(`div`,{"aria-hidden":`true`,className:`letter-paper-hairline`,children:[(0,s.jsx)(`span`,{style:{width:28,height:3,background:`#146641`,flexShrink:0}}),(0,s.jsx)(`span`,{style:{flex:1,height:2,background:`#d62839`}})]}),(0,s.jsx)(`h3`,{style:{margin:`0 0 28px`,fontFamily:`var(--font-serif)`,fontSize:`clamp(22px, 3vw, 28px)`,fontWeight:700,lineHeight:1.4,color:`#07090d`,letterSpacing:`0.04em`},children:U.greeting}),(0,s.jsx)(`div`,{className:`letter-paper-paragraphs`,children:U.paragraphs.map((e,t)=>(0,s.jsx)(`p`,{style:{margin:0},children:e},t))}),(0,s.jsxs)(`div`,{style:{marginTop:52,paddingTop:24,borderTop:`1px solid rgba(7, 9, 13, 0.14)`,textAlign:`right`},children:[(0,s.jsxs)(`div`,{style:{fontFamily:`var(--font-serif)`,fontSize:17,fontWeight:700,color:`#07090d`,letterSpacing:`0.06em`},children:[`—— `,U.signature]}),(0,s.jsx)(`div`,{style:{marginTop:8,fontFamily:`var(--font-pixel)`,fontSize:10,letterSpacing:`0.18em`,color:`#d62839`},children:`MERRY CHRISTMAS // WINTER CABIN 2026`})]}),V&&(0,s.jsxs)(`div`,{style:{marginTop:28,padding:`12px 14px`,borderLeft:`3px solid #146641`,background:`#eaf0f7`},children:[(0,s.jsx)(`div`,{style:{fontFamily:`var(--font-pixel)`,fontSize:9.5,letterSpacing:`0.14em`,color:`#146641`},children:`FINALE WISH // 阳台烟花结语预览`}),(0,s.jsx)(`div`,{style:{marginTop:6,fontFamily:`var(--font-serif)`,fontSize:13.5,lineHeight:1.6,color:`#07090d`,fontWeight:600},children:U.finaleWish})]}),(0,s.jsx)(`div`,{className:`letter-paper-actions`,children:V?(0,s.jsxs)(s.Fragment,{children:[(0,s.jsx)(`button`,{type:`button`,className:`px-btn ink`,onClick:()=>{u(`ui_click`),m(`generator`)},children:`← 返回编辑链接`}),F?(0,s.jsx)(`button`,{type:`button`,className:`px-btn crimson`,onClick:R,children:`复制专属链接`}):(0,s.jsx)(`button`,{type:`button`,className:`px-btn crimson`,onClick:()=>{u(`ui_click`),m(`generator`)},children:`补充称呼生成链接 →`})]}):(0,s.jsxs)(s.Fragment,{children:[(0,s.jsx)(`button`,{type:`button`,className:`px-btn ink`,onClick:()=>{u(`paper_open`),i()},children:`收起返回小屋`}),(0,s.jsx)(`button`,{type:`button`,className:`px-btn crimson`,onClick:()=>{u(`ui_click`),m(`generator`)},children:`我也要给朋友写一封 →`})]})}),V&&k&&(0,s.jsx)(`div`,{role:`status`,style:{marginTop:18,borderLeft:`3px solid #146641`,paddingLeft:12,color:`#146641`,fontSize:13.5,fontWeight:700,letterSpacing:`0.04em`},children:k})]})}):(0,s.jsx)(`div`,{style:{flex:1,width:`100%`,background:`#07090d`,color:`#f4f7fb`},children:(0,s.jsxs)(`div`,{className:`letter-gen-grid`,children:[(0,s.jsxs)(`section`,{style:{display:`flex`,flexDirection:`column`,gap:28},children:[(0,s.jsxs)(`div`,{children:[(0,s.jsxs)(`div`,{style:{display:`flex`,alignItems:`center`,justifyContent:`space-between`,gap:12,marginBottom:14},children:[(0,s.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:11,letterSpacing:`0.16em`,color:`#909cb0`},children:`01 / QUICK TEMPLATES · 通用祝福模板`}),(y||x||C||T||D)&&(0,s.jsx)(`button`,{type:`button`,onClick:N,style:{background:`transparent`,border:`none`,borderBottom:`1px solid rgba(244, 247, 251, 0.35)`,color:`#909cb0`,fontFamily:`var(--font-serif)`,fontSize:12,padding:`2px 0`,cursor:`pointer`},children:`清空重填`})]}),(0,s.jsx)(`div`,{style:{display:`grid`,gridTemplateColumns:`repeat(auto-fit, minmax(220px, 1fr))`,gap:12},children:c.map(e=>{let t=y===e.key;return(0,s.jsxs)(`button`,{type:`button`,onClick:()=>M(e.key),style:{padding:`12px 14px`,borderRadius:0,border:t?`1.5px solid ${e.accent}`:`1px solid rgba(244, 247, 251, 0.2)`,borderLeft:`4px solid ${t?e.accent:`rgba(244, 247, 251, 0.25)`}`,background:t?`#10141c`:`transparent`,color:`#f4f7fb`,textAlign:`left`,cursor:`pointer`,transition:`border-color 0.15s ease, background 0.15s ease`},children:[(0,s.jsx)(`div`,{style:{fontFamily:`var(--font-serif)`,fontSize:13.5,fontWeight:700,color:t?e.accent:`#f4f7fb`,letterSpacing:`0.03em`},children:e.label}),(0,s.jsx)(`div`,{style:{marginTop:5,fontSize:11.5,color:`#909cb0`},children:e.sublabel})]},e.key)})})]}),(0,s.jsxs)(`div`,{style:{display:`flex`,flexDirection:`column`,gap:22},children:[(0,s.jsxs)(`div`,{children:[(0,s.jsxs)(`label`,{htmlFor:`letter-gen-to`,style:K,children:[(0,s.jsxs)(`span`,{children:[`朋友称呼 `,(0,s.jsx)(`span`,{style:{color:`#d62839`},children:`*`})]}),(0,s.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:10},children:`RECIPIENT`})]}),(0,s.jsx)(`input`,{id:`letter-gen-to`,type:`text`,className:`letter-editorial-input`,value:x,onChange:P(S),placeholder:`例如：阿泽 / 小明 / 最靠谱的搭子`,style:G})]}),(0,s.jsxs)(`div`,{children:[(0,s.jsxs)(`label`,{htmlFor:`letter-gen-body`,style:K,children:[(0,s.jsxs)(`span`,{children:[`祝福正文 `,(0,s.jsx)(`span`,{style:{color:`#d62839`},children:`*`})]}),(0,s.jsx)(`span`,{style:{fontWeight:400,fontSize:11.5},children:`换行自动分段`})]}),(0,s.jsx)(`textarea`,{id:`letter-gen-body`,rows:4,className:`letter-editorial-input`,value:C,onChange:P(w),placeholder:`写下你想对 TA 说的圣诞祝福…
空行或换行会自动排版成棉纸段落`,style:{...G,resize:`vertical`,minHeight:110}})]}),(0,s.jsxs)(`div`,{style:{display:`grid`,gridTemplateColumns:`repeat(auto-fit, minmax(200px, 1fr))`,gap:24},children:[(0,s.jsxs)(`div`,{children:[(0,s.jsxs)(`label`,{htmlFor:`letter-gen-from`,style:K,children:[(0,s.jsx)(`span`,{children:`落款`}),(0,s.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:10},children:`FROM`})]}),(0,s.jsx)(`input`,{id:`letter-gen-from`,type:`text`,className:`letter-editorial-input`,value:T,onChange:P(E),placeholder:`例如：永远等你五排的好兄弟`,style:G})]}),(0,s.jsxs)(`div`,{children:[(0,s.jsxs)(`label`,{htmlFor:`letter-gen-wish`,style:K,children:[(0,s.jsx)(`span`,{children:`烟花结语`}),(0,s.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:10},children:`FINALE`})]}),(0,s.jsx)(`input`,{id:`letter-gen-wish`,type:`text`,className:`letter-editorial-input`,value:D,onChange:P(O),placeholder:`例如：圣诞快乐！新的一年排位连胜！`,style:G})]})]})]})]}),(0,s.jsx)(`div`,{className:`letter-gen-divider`,"aria-hidden":`true`}),(0,s.jsxs)(`section`,{style:{display:`flex`,flexDirection:`column`,gap:24},children:[(0,s.jsxs)(`div`,{style:{display:`flex`,alignItems:`center`,justifyContent:`space-between`,flexWrap:`wrap`,gap:10},children:[(0,s.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:11,letterSpacing:`0.16em`,color:`#909cb0`},children:`02 / LIVE SHAREABLE URL`}),(0,s.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:10,letterSpacing:`0.1em`,padding:`3px 8px`,border:`1px solid ${L===`custom`?`#d62839`:L===`quick_to`?`#1ee683`:`rgba(244, 247, 251, 0.25)`}`,color:L===`custom`?`#f23f50`:L===`quick_to`?`#1ee683`:`#909cb0`},children:L===`custom`?`ENCRYPTED ?card=`:L===`quick_to`?`QUICK ?to=`:`WAITING`})]}),(0,s.jsx)(`div`,{style:{borderTop:`1px solid rgba(244, 247, 251, 0.2)`,borderBottom:`1px solid rgba(244, 247, 251, 0.2)`,padding:`18px 0`},children:(0,s.jsx)(`div`,{style:{fontFamily:`ui-monospace, SFMono-Regular, Menlo, monospace`,fontSize:12.5,lineHeight:1.75,wordBreak:`break-all`,color:I?`#1ee683`:`rgba(244, 247, 251, 0.32)`,minHeight:72,userSelect:`text`,WebkitUserSelect:`text`},children:I||`输入朋友称呼，并选用上方模板或自由填写祝福正文，专属加密链接将在此实时生成…`})}),(0,s.jsxs)(`div`,{className:`letter-gen-actions`,children:[(0,s.jsx)(`button`,{type:`button`,className:`px-btn crimson`,disabled:!F,onClick:R,style:{flex:`1 1 155px`,opacity:F?1:.38,cursor:F?`pointer`:`not-allowed`},children:`复制专属链接`}),z&&(0,s.jsx)(`button`,{type:`button`,className:`px-btn emerald`,onClick:()=>{u(`paper_open`),m(`preview`)},style:{flex:`1 1 155px`},children:`预览这封信 →`}),F?(0,s.jsx)(`a`,{href:F,target:`_blank`,rel:`noopener noreferrer`,className:`px-btn ghost`,style:{flex:z?`1 1 100%`:`1 1 150px`,textDecoration:`none`},onClick:()=>u(`ui_click`),children:`新标签页预览`}):(0,s.jsx)(`span`,{className:`px-btn ghost`,style:{flex:z?`1 1 100%`:`1 1 150px`,opacity:.35,pointerEvents:`none`},children:`新标签页预览`})]}),k&&(0,s.jsx)(`div`,{role:`status`,style:{borderLeft:`3px solid #1ee683`,paddingLeft:12,color:`#1ee683`,fontSize:13.5,fontWeight:700,letterSpacing:`0.04em`},children:k}),(0,s.jsxs)(`div`,{style:{marginTop:4,paddingTop:18,borderTop:`1px solid rgba(244, 247, 251, 0.12)`,display:`flex`,flexDirection:`column`,gap:10,fontSize:12.5,lineHeight:1.75,color:`#909cb0`},children:[(0,s.jsx)(`div`,{children:`所有文字均通过 Base64URL 直接编码在网址参数中，无需任何后端数据库，发送给微信好友点开即可直接看到你的定制信封、阳台烟花结语与专属明信片。`}),x.trim()&&!C.trim()&&(0,s.jsxs)(`div`,{style:{color:`#f4f7fb`},children:[`提示：当前生成快捷称呼短链 `,(0,s.jsxs)(`code`,{style:{color:`#1ee683`},children:[`?to=`,x.trim()]}),`，补充「祝福正文」或点击左侧模板即可升级为完整自定义信件。`]})]})]})]})})]})};export{u as LetterModal};
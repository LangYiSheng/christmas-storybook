import{_ as e,a as t,f as n,g as r,i,n as a,o,r as s,s as c,t as l,v as u}from"./index-D0Z0e64b.js";import{t as d}from"./FullscreenShell-esna2CU6.js";var f=u(e(),1),p=r();function m(e,t){if(!t)return 0;let n=e.findIndex(e=>e.id===t);return n>=0?n:0}var h=({initialMemoryId:e,onClose:r,playSfx:u})=>{let[h,g]=(0,f.useState)(()=>t()),_=(0,f.useMemo)(()=>[...n,...h],[h]),[v,ee]=(0,f.useState)(e),[y,b]=(0,f.useState)(()=>m([...n,...h],e));e!==v&&(ee(e),b(m(_,e)));let[x,S]=(0,f.useState)(!1),[C,w]=(0,f.useState)(!1),[T,E]=(0,f.useState)(null),[D,O]=(0,f.useState)(!1),[k,A]=(0,f.useState)(null),[j,M]=(0,f.useState)(!1),[N,P]=(0,f.useState)(!1),[F,I]=(0,f.useState)(null),[L,R]=(0,f.useState)(``),[z,B]=(0,f.useState)(``),[V,H]=(0,f.useState)(``),[U,W]=(0,f.useState)(`#d62839`),G=(0,f.useRef)(null),K=(0,f.useRef)(null),q=_.length,J=q>0?Math.min(y,q-1):0,Y=_[J]??_[0],X=h.length>=6,Z=(0,f.useCallback)(()=>{q<=1||(u(`paper_open`),b(e=>(e-1+q)%q))},[u,q]),Q=(0,f.useCallback)(()=>{q<=1||(u(`paper_open`),b(e=>(e+1)%q))},[u,q]),te=e=>{e!==J&&(u(`paper_open`),b(e))};(0,f.useEffect)(()=>{let e=e=>{if(C)return;let t=e.target;t instanceof HTMLInputElement||t instanceof HTMLTextAreaElement||t instanceof HTMLElement&&t.isContentEditable||(e.key===`ArrowLeft`?(e.preventDefault(),Z()):e.key===`ArrowRight`&&(e.preventDefault(),Q()))};return window.addEventListener(`keydown`,e),()=>window.removeEventListener(`keydown`,e)},[C,Z,Q]),(0,f.useEffect)(()=>{if(!T)return;let e=window.setTimeout(()=>E(null),3400);return()=>window.clearTimeout(e)},[T]);let ne=()=>{A(null),I(null),P(!1),R(``),B(``),H(``),W(`#d62839`),G.current&&(G.current.value=``)},re=()=>{u(`ui_click`),C?(w(!1),I(null)):(I(null),w(!0))},$=async e=>{I(null),M(!0);try{let t=await o(e);A(t),u(`paper_open`)}catch(e){A(null),I(e instanceof Error?e.message:`照片转换失败，请换一张 JPG / PNG / WebP 再试`)}finally{M(!1)}},ie=e=>{let t=e.target.files?.[0];t&&$(t)},ae=e=>{e.preventDefault(),e.stopPropagation(),P(!1);let t=e.dataTransfer.files?.[0];t&&$(t)},oe=()=>{if(!k||j)return;if(X){I(`最多可保存 6 张自定义像素回忆，请先删除一张旧回忆后再钉上冰箱。`);return}let e=a({image:k.dataUrl,title:L,date:z,caption:V,magnetColor:U,existingCount:h.length}),t=[...h,e],r=c(t);r.ok?(g(t),b(n.length+t.length-1),ne(),w(!1),u(`ornament_unlock`),E({tone:`emerald`,text:`已将「${e.title}」钉上冰箱回忆墙（本地持久化保存）`})):I(r.error??`保存失败，请稍后再试`)},se=()=>{if(!Y||!Y.isCustom)return;let e=Y.title,t=h.filter(e=>e.id!==Y.id),r=c(t);if(!r.ok){E({tone:`crimson`,text:r.error??`删除时写入本地存储失败，请稍后重试`});return}g(t);let i=n.length+t.length;b(e=>Math.max(0,Math.min(e,i-1))),u(`ui_click`),E({tone:`crimson`,text:`已从冰箱门取下自定义回忆「${e}」`})},ce=async()=>{if(Y&&!D){O(!0),u(`globe_chime`);try{await s(Y),E({tone:`emerald`,text:`已导出拍立得 PNG（${Y.title}）`})}catch{E({tone:`crimson`,text:`导出失败，请右键左侧像素照片另存为 PNG`})}finally{O(!1)}}},le=e=>{if(C||e.touches.length!==1)return;let t=e.touches[0];K.current={x:t.clientX,y:t.clientY}},ue=e=>{if(C||!K.current)return;let t=K.current;K.current=null;let n=e.changedTouches[0];if(!n)return;let r=n.clientX-t.x,i=n.clientY-t.y;Math.abs(r)>=44&&Math.abs(r)>Math.abs(i)*1.25&&(r<0?Q():Z())};if(!Y)return null;let de=(0,p.jsxs)(`div`,{className:`darkroom-topbar-slot`,children:[(0,p.jsx)(`button`,{type:`button`,className:`darkroom-upload-trigger${C?` active`:``}`,onClick:re,children:C?`← 返回观展`:`+ 上传合照转像素`}),(0,p.jsx)(`span`,{className:`darkroom-topbar-sep`,"aria-hidden":`true`}),(0,p.jsxs)(`div`,{className:`darkroom-counter`,"aria-label":`回忆计数`,children:[(0,p.jsx)(`span`,{style:{fontSize:15,color:`#1ee683`,fontWeight:700},children:String(J+1).padStart(2,`0`)}),(0,p.jsxs)(`span`,{style:{fontSize:11,color:`#909cb0`},children:[`/ `,String(q).padStart(2,`0`)]})]})]});return(0,p.jsxs)(d,{title:`冰箱像素回忆展`,subtitle:`一起开黑、互坑和过节的 16-bit 名场面 · 支持本地照片即时转像素`,accent:`green`,onClose:r,rightSlot:de,children:[(0,p.jsx)(`style`,{children:`
        .darkroom-topbar-slot {
          display: inline-flex;
          align-items: center;
          gap: 14px;
        }
        .darkroom-topbar-sep {
          width: 1px;
          height: 16px;
          background: rgba(244, 247, 251, 0.2);
          display: inline-block;
        }
        .darkroom-upload-trigger {
          background: transparent;
          border: 1.5px solid #1ee683;
          border-radius: 0;
          padding: 5px 12px;
          color: #1ee683;
          font-family: var(--font-serif);
          font-size: 12.5px;
          font-weight: 700;
          letter-spacing: 0.08em;
          cursor: pointer;
          white-space: nowrap;
          transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease;
        }
        .darkroom-upload-trigger:hover {
          background: #1ee683;
          color: #07090d;
        }
        .darkroom-upload-trigger.active {
          border-color: rgba(244, 247, 251, 0.42);
          color: #f4f7fb;
        }
        .darkroom-upload-trigger.active:hover {
          background: #f4f7fb;
          color: #07090d;
        }
        .darkroom-counter {
          display: inline-flex;
          align-items: baseline;
          gap: 6px;
          font-family: var(--font-pixel);
          letter-spacing: 0.14em;
        }

        .darkroom-stage {
          flex: 1;
          min-height: 100%;
          width: 100%;
          background: #07090d;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          padding: clamp(22px, 4.5vh, 48px) clamp(16px, 4vw, 48px);
        }
        .darkroom-layout {
          width: 100%;
          max-width: 1200px;
          margin: auto 0;
          display: grid;
          grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.85fr);
          gap: clamp(26px, 4.5vw, 64px);
          align-items: center;
        }
        .darkroom-art-rail {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: clamp(10px, 2.2vw, 28px);
          touch-action: pan-y;
        }
        .darkroom-arrow {
          width: clamp(42px, 5vw, 62px);
          height: clamp(84px, 16vh, 136px);
          background: transparent;
          border: none;
          border-top: 1px solid rgba(244, 247, 251, 0.16);
          border-bottom: 1px solid rgba(244, 247, 251, 0.16);
          color: rgba(244, 247, 251, 0.72);
          font-family: var(--font-pixel);
          font-size: 20px;
          cursor: pointer;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          transition: color 0.15s ease, border-color 0.15s ease, background 0.15s ease;
        }
        .darkroom-arrow:hover {
          color: #f4f7fb;
          border-color: #1ee683;
          background: rgba(244, 247, 251, 0.04);
        }
        .darkroom-arrow:active {
          color: #1ee683;
        }
        .darkroom-num-btn {
          position: relative;
          background: transparent;
          border: none;
          border-top: 2px solid transparent;
          padding: 10px 4px 6px;
          cursor: pointer;
          font-family: var(--font-pixel);
          font-size: 13px;
          letter-spacing: 0.14em;
          transition: color 0.14s ease, border-color 0.14s ease;
        }
        .darkroom-num-btn:hover {
          color: #f4f7fb !important;
        }
        .darkroom-custom-pip {
          display: inline-block;
          width: 4px;
          height: 4px;
          background: #1ee683;
          margin-left: 4px;
          vertical-align: top;
        }
        .darkroom-action-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
          padding-top: 12px;
          border-top: 1px solid rgba(244, 247, 251, 0.14);
        }
        .darkroom-inline-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          padding: 7px 14px;
          border-radius: 0;
          border: 1.5px solid rgba(244, 247, 251, 0.34);
          background: transparent;
          color: #f4f7fb;
          font-family: var(--font-serif);
          font-size: 12.5px;
          font-weight: 700;
          letter-spacing: 0.08em;
          cursor: pointer;
          transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease;
        }
        .darkroom-inline-btn:hover:not(:disabled) {
          background: #f4f7fb;
          border-color: #f4f7fb;
          color: #07090d;
        }
        .darkroom-inline-btn.danger {
          border-color: rgba(214, 40, 57, 0.62);
          color: #f23f50;
        }
        .darkroom-inline-btn.danger:hover:not(:disabled) {
          background: #d62839;
          border-color: #d62839;
          color: #f4f7fb;
        }
        .darkroom-inline-btn:disabled {
          opacity: 0.48;
          cursor: not-allowed;
        }

        /* Inline Noir Darkroom Composer */
        .darkroom-dropzone {
          width: min(480px, 100%);
          aspect-ratio: 4 / 3;
          border: 1.5px dashed rgba(244, 247, 251, 0.28);
          background: #10141c;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 14px;
          padding: 24px;
          text-align: center;
          cursor: pointer;
          transition: border-color 0.15s ease, background 0.15s ease;
        }
        .darkroom-dropzone:hover,
        .darkroom-dropzone.drag-active {
          border-color: #1ee683;
          background: #0b1812;
        }
        .darkroom-field-label {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-family: var(--font-pixel);
          font-size: 10.5px;
          letter-spacing: 0.12em;
          color: #909cb0;
          margin-bottom: 6px;
        }
        .darkroom-input,
        .darkroom-textarea {
          width: 100%;
          border-radius: 0;
          border: 1px solid rgba(244, 247, 251, 0.22);
          background: #10141c;
          color: #f4f7fb;
          font-family: var(--font-serif);
          font-size: 13.5px;
          line-height: 1.6;
          padding: 9px 11px;
          outline: none;
          transition: border-color 0.14s ease, background 0.14s ease;
        }
        .darkroom-input:focus,
        .darkroom-textarea:focus {
          border-color: #1ee683;
          background: #0d121a;
        }
        .darkroom-input::placeholder,
        .darkroom-textarea::placeholder {
          color: rgba(144, 156, 176, 0.65);
        }
        .darkroom-textarea {
          resize: vertical;
          min-height: 74px;
        }
        .darkroom-magnet-row {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }
        .darkroom-magnet-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 12px;
          border-radius: 0;
          border: 1.5px solid rgba(244, 247, 251, 0.22);
          background: transparent;
          color: rgba(244, 247, 251, 0.84);
          font-family: var(--font-serif);
          font-size: 12.5px;
          font-weight: 600;
          letter-spacing: 0.06em;
          cursor: pointer;
          transition: border-color 0.14s ease, background 0.14s ease, color 0.14s ease;
        }
        .darkroom-magnet-btn:hover {
          border-color: rgba(244, 247, 251, 0.72);
          color: #f4f7fb;
        }
        .darkroom-magnet-btn.selected {
          border-color: #1ee683;
          background: rgba(30, 230, 131, 0.12);
          color: #f4f7fb;
        }

        @media (max-width: 920px) {
          .darkroom-layout {
            grid-template-columns: minmax(0, 1fr);
            gap: 28px;
          }
          .darkroom-arrow {
            width: 38px;
            height: 74px;
            font-size: 17px;
          }
          .darkroom-upload-trigger {
            padding: 4px 9px;
            font-size: 11.5px;
          }
          .darkroom-topbar-slot {
            gap: 10px;
          }
        }
      `}),(0,p.jsx)(`div`,{className:`darkroom-stage`,onTouchStart:le,onTouchEnd:ue,children:C?(0,p.jsxs)(`div`,{className:`darkroom-layout`,"aria-label":`本地照片转 16-bit 像素拍立得暗房`,children:[(0,p.jsxs)(`div`,{style:{display:`flex`,flexDirection:`column`,alignItems:`center`,gap:14},children:[(0,p.jsx)(`input`,{ref:G,type:`file`,accept:`image/jpeg,image/png,image/webp,image/*`,onChange:ie,style:{display:`none`}}),k?(0,p.jsxs)(p.Fragment,{children:[(0,p.jsxs)(`figure`,{style:{position:`relative`,margin:0,padding:10,background:`#f4f7fb`,borderRadius:0,width:`min(480px, 100%)`,boxShadow:`0 26px 72px rgba(0, 0, 0, 0.85)`},children:[(0,p.jsx)(`span`,{"aria-hidden":`true`,style:{position:`absolute`,top:-7,left:`50%`,transform:`translateX(-50%)`,width:14,height:14,background:U,border:`2px solid #07090d`,display:`block`,zIndex:4},children:(0,p.jsx)(`span`,{style:{position:`absolute`,top:2,left:2,width:3,height:3,background:`#f4f7fb`,opacity:.85}})}),(0,p.jsx)(`div`,{style:{width:`100%`,aspectRatio:`4 / 3`,background:`#07090d`,overflow:`hidden`},children:(0,p.jsx)(`img`,{src:k.dataUrl,alt:`16-bit 像素拍立得预览`,className:`pixel-art`,style:{width:`100%`,height:`100%`,objectFit:`cover`,display:`block`}})})]}),(0,p.jsxs)(`div`,{style:{width:`min(480px, 100%)`,display:`flex`,alignItems:`center`,justifyContent:`space-between`,gap:12,paddingTop:6,borderTop:`1px solid rgba(244, 247, 251, 0.14)`},children:[(0,p.jsxs)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:10.5,letterSpacing:`0.12em`,color:`#1ee683`},children:[k.logicalWidth,`×`,k.logicalHeight,` → `,k.outputWidth,`×`,k.outputHeight,` · ~`,k.approxKb,`KB`]}),(0,p.jsx)(`button`,{type:`button`,className:`darkroom-inline-btn`,onClick:()=>G.current?.click(),disabled:j,children:`重选照片`})]})]}):(0,p.jsxs)(`div`,{role:`button`,tabIndex:0,className:`darkroom-dropzone${N?` drag-active`:``}`,onClick:()=>G.current?.click(),onKeyDown:e=>{(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),G.current?.click())},onDragOver:e=>{e.preventDefault(),P(!0)},onDragLeave:()=>P(!1),onDrop:ae,"aria-label":`选择或拖入合照转换为 16-bit 像素拍立得`,children:[(0,p.jsx)(`div`,{style:{width:34,height:34,border:`2px solid #1ee683`,display:`grid`,placeItems:`center`,fontFamily:`var(--font-pixel)`,fontSize:18,color:`#1ee683`},children:`+`}),(0,p.jsx)(`div`,{style:{fontFamily:`var(--font-serif)`,fontSize:16,fontWeight:700,color:`#f4f7fb`,letterSpacing:`0.08em`},children:j?`正在暗房像素化处理…`:`点击选择合照，或拖拽图片到此处`}),(0,p.jsx)(`div`,{style:{fontFamily:`var(--font-serif)`,fontSize:12.5,lineHeight:1.7,color:`#909cb0`,maxWidth:340},children:`支持 JPG / PNG / WebP · 纯浏览器本地 4:3 裁切与 96×72 5-bit 有序抖动像素化，照片仅保存在本机，不上传任何服务器。`})]})]}),(0,p.jsxs)(`div`,{style:{display:`flex`,flexDirection:`column`,gap:18},children:[(0,p.jsxs)(`div`,{style:{display:`flex`,alignItems:`center`,justifyContent:`space-between`,gap:12,fontFamily:`var(--font-pixel)`,fontSize:11,letterSpacing:`0.14em`},children:[(0,p.jsx)(`span`,{style:{color:`#1ee683`},children:`DARKROOM // 16-BIT PIXELIZER`}),(0,p.jsxs)(`span`,{style:{color:X?`#f23f50`:`#909cb0`},children:[`CUSTOM `,h.length,` / `,6]})]}),(0,p.jsx)(`h3`,{style:{margin:0,fontFamily:`var(--font-serif)`,fontSize:`clamp(22px, 2.6vw, 28px)`,fontWeight:700,color:`#f4f7fb`,letterSpacing:`0.06em`},children:`上传合照转复古像素拍立得`}),(0,p.jsxs)(`div`,{"aria-hidden":`true`,style:{display:`flex`,alignItems:`center`},children:[(0,p.jsx)(`span`,{style:{width:28,height:2,background:`#1ee683`}}),(0,p.jsx)(`span`,{style:{width:18,height:2,background:`#d62839`}}),(0,p.jsx)(`span`,{style:{flex:1,height:1,background:`rgba(244, 247, 251, 0.14)`}})]}),(0,p.jsxs)(`div`,{style:{display:`flex`,flexDirection:`column`,gap:14},children:[(0,p.jsxs)(`div`,{children:[(0,p.jsxs)(`label`,{className:`darkroom-field-label`,htmlFor:`mem-title-input`,children:[(0,p.jsx)(`span`,{children:`TITLE · 标题（选填）`}),(0,p.jsxs)(`span`,{children:[L.length,`/32`]})]}),(0,p.jsx)(`input`,{id:`mem-title-input`,type:`text`,className:`darkroom-input`,maxLength:32,value:L,onChange:e=>R(e.target.value),placeholder:`例如：圣诞雪夜合影、冬日火锅局…`})]}),(0,p.jsxs)(`div`,{children:[(0,p.jsxs)(`label`,{className:`darkroom-field-label`,htmlFor:`mem-date-input`,children:[(0,p.jsx)(`span`,{children:`DATE · 日期印章（选填）`}),(0,p.jsxs)(`span`,{children:[`DEFAULT `,i()]})]}),(0,p.jsx)(`input`,{id:`mem-date-input`,type:`text`,className:`darkroom-input`,maxLength:24,value:z,onChange:e=>B(e.target.value),placeholder:`留空自动生成当前时间，如 DEC 25 · 20:00`})]}),(0,p.jsxs)(`div`,{children:[(0,p.jsxs)(`label`,{className:`darkroom-field-label`,htmlFor:`mem-caption-input`,children:[(0,p.jsx)(`span`,{children:`STORY · 回忆配文（选填）`}),(0,p.jsxs)(`span`,{children:[V.length,`/140`]})]}),(0,p.jsx)(`textarea`,{id:`mem-caption-input`,className:`darkroom-textarea`,maxLength:140,rows:3,value:V,onChange:e=>H(e.target.value),placeholder:`写下一句想钉在冰箱门上的冬夜故事…`})]}),(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`div`,{className:`darkroom-field-label`,children:(0,p.jsx)(`span`,{children:`MAGNET · 磁铁颜色`})}),(0,p.jsx)(`div`,{className:`darkroom-magnet-row`,role:`radiogroup`,"aria-label":`磁铁颜色`,children:l.map(e=>{let t=U===e.value;return(0,p.jsxs)(`button`,{type:`button`,role:`radio`,"aria-checked":t,className:`darkroom-magnet-btn${t?` selected`:``}`,onClick:()=>{u(`ui_click`),W(e.value)},children:[(0,p.jsx)(`span`,{"aria-hidden":`true`,style:{width:10,height:10,background:e.value,border:`1.5px solid #07090d`,boxShadow:`0 0 0 1px rgba(244, 247, 251, 0.35)`,display:`inline-block`}}),(0,p.jsx)(`span`,{children:e.label})]},e.value)})})]})]}),(F||X)&&(0,p.jsx)(`div`,{role:`alert`,style:{borderLeft:`3px solid #d62839`,paddingLeft:12,color:`#f23f50`,fontSize:12.5,fontWeight:700,lineHeight:1.6},children:F??`冰箱门已钉满 6 张自定义回忆，请先返回删除一张旧照片后再添加。`}),(0,p.jsxs)(`div`,{style:{display:`flex`,flexWrap:`wrap`,alignItems:`center`,gap:10,paddingTop:10,borderTop:`1px solid rgba(244, 247, 251, 0.14)`},children:[(0,p.jsx)(`button`,{type:`button`,className:`px-btn emerald`,onClick:oe,disabled:!k||j||X,style:{flex:`1 1 180px`,padding:`10px 20px`,opacity:!k||j||X?.45:1,cursor:!k||j||X?`not-allowed`:`pointer`},children:`钉上冰箱`}),(0,p.jsx)(`button`,{type:`button`,className:`px-btn ghost`,onClick:()=>{u(`ui_click`),w(!1),I(null)},style:{padding:`10px 18px`},children:`取消`})]})]})]}):(0,p.jsxs)(`div`,{className:`darkroom-layout`,children:[(0,p.jsxs)(`div`,{className:`darkroom-art-rail`,children:[(0,p.jsx)(`button`,{type:`button`,className:`darkroom-arrow`,onClick:Z,"aria-label":`上一张像素回忆`,children:`←`}),(0,p.jsxs)(`figure`,{style:{position:`relative`,margin:0,padding:10,background:`#f4f7fb`,borderRadius:0,width:Y.isCustom?`min(470px, 64vh, 70vw)`:`min(420px, 56vh, 66vw)`,maxWidth:`100%`,boxShadow:`0 26px 72px rgba(0, 0, 0, 0.85)`},children:[(0,p.jsx)(`span`,{"aria-hidden":`true`,style:{position:`absolute`,top:-7,left:`50%`,transform:`translateX(-50%)`,width:14,height:14,background:Y.magnetColor,border:`2px solid #07090d`,display:`block`,zIndex:4},children:(0,p.jsx)(`span`,{style:{position:`absolute`,top:2,left:2,width:3,height:3,background:`#f4f7fb`,opacity:.85}})}),(0,p.jsx)(`div`,{style:{width:`100%`,aspectRatio:Y.isCustom?`4 / 3`:`1 / 1`,background:`#07090d`,overflow:`hidden`},children:(0,p.jsx)(`img`,{src:Y.image,alt:Y.title,className:`pixel-art`,style:{width:`100%`,height:`100%`,objectFit:`cover`,display:`block`}})})]},Y.id),(0,p.jsx)(`button`,{type:`button`,className:`darkroom-arrow`,onClick:Q,"aria-label":`下一张像素回忆`,children:`→`})]}),(0,p.jsxs)(`div`,{style:{display:`flex`,flexDirection:`column`,gap:20},children:[(0,p.jsxs)(`div`,{style:{display:`flex`,alignItems:`center`,flexWrap:`wrap`,gap:12,fontFamily:`var(--font-pixel)`,fontSize:11,letterSpacing:`0.14em`},children:[(0,p.jsx)(`span`,{style:{color:`#1ee683`},children:Y.date}),(0,p.jsx)(`span`,{style:{color:`rgba(244, 247, 251, 0.28)`},children:`//`}),(0,p.jsxs)(`span`,{style:{display:`inline-flex`,alignItems:`center`,gap:6,color:Y.isCustom?`#1ee683`:`#f23f50`,fontFamily:`var(--font-serif)`,fontWeight:700,fontSize:12.5,letterSpacing:`0.08em`},children:[(0,p.jsx)(`span`,{style:{width:6,height:6,background:Y.isCustom?`#1ee683`:`#d62839`,display:`inline-block`}}),Y.tag]})]}),(0,p.jsx)(`h3`,{style:{margin:0,fontFamily:`var(--font-serif)`,fontSize:`clamp(24px, 3vw, 32px)`,fontWeight:700,lineHeight:1.3,color:`#f4f7fb`,letterSpacing:`0.06em`},children:Y.title}),(0,p.jsxs)(`div`,{"aria-hidden":`true`,style:{display:`flex`,alignItems:`center`},children:[(0,p.jsx)(`span`,{style:{width:32,height:2,background:`#d62839`}}),(0,p.jsx)(`span`,{style:{width:20,height:2,background:`#1ee683`}}),(0,p.jsx)(`span`,{style:{flex:1,height:1,background:`rgba(244, 247, 251, 0.14)`}})]}),(0,p.jsx)(`p`,{style:{margin:0,fontFamily:`var(--font-serif)`,fontSize:15.5,lineHeight:1.95,color:`rgba(244, 247, 251, 0.84)`,letterSpacing:`0.02em`},children:Y.caption}),(0,p.jsxs)(`div`,{className:`darkroom-action-row`,children:[(0,p.jsx)(`button`,{type:`button`,className:`darkroom-inline-btn`,onClick:()=>void ce(),disabled:D,children:D?`生成中…`:`下载拍立得 PNG`}),Y.isCustom&&(0,p.jsx)(`button`,{type:`button`,className:`darkroom-inline-btn danger`,onClick:se,children:`删除此张`})]}),T&&(0,p.jsx)(`div`,{role:`status`,style:{borderLeft:`3px solid ${T.tone===`emerald`?`#1ee683`:`#d62839`}`,paddingLeft:12,color:T.tone===`emerald`?`#1ee683`:`#f23f50`,fontSize:12.5,fontWeight:700,lineHeight:1.6},children:T.text}),(0,p.jsxs)(`div`,{role:`tablist`,"aria-label":`选择像素回忆编号`,style:{display:`flex`,alignItems:`center`,flexWrap:`wrap`,gap:`6px 18px`,paddingTop:10,borderTop:`1px solid rgba(244, 247, 251, 0.14)`},children:[_.map((e,t)=>{let n=t===J;return(0,p.jsxs)(`button`,{type:`button`,role:`tab`,"aria-selected":n,title:e.title,className:`darkroom-num-btn`,onClick:()=>te(t),style:{color:n?`#1ee683`:`rgba(244, 247, 251, 0.42)`,borderTopColor:n?`#1ee683`:`transparent`,fontWeight:n?700:400},children:[String(t+1).padStart(2,`0`),e.isCustom&&(0,p.jsx)(`span`,{className:`darkroom-custom-pip`,"aria-label":`自定义照片`})]},e.id)}),(0,p.jsx)(`span`,{style:{marginLeft:`auto`,fontFamily:`var(--font-pixel)`,fontSize:10,letterSpacing:`0.12em`,color:`#909cb0`},children:`← / → 滑动切换`})]}),(0,p.jsxs)(`div`,{style:{borderTop:`1px solid rgba(244, 247, 251, 0.12)`,paddingTop:12},children:[(0,p.jsxs)(`button`,{type:`button`,"aria-expanded":x,onClick:()=>{u(`ui_click`),S(e=>!e)},style:{width:`100%`,background:`transparent`,border:`none`,padding:0,display:`flex`,alignItems:`center`,justifyContent:`space-between`,gap:10,color:`#909cb0`,fontFamily:`var(--font-serif)`,fontSize:12,letterSpacing:`0.04em`,cursor:`pointer`,textAlign:`left`},children:[(0,p.jsxs)(`span`,{children:[`也可点击右上角直接转像素，或使用脚本`,` `,(0,p.jsx)(`code`,{style:{color:`#f4f7fb`,fontFamily:`ui-monospace, Menlo, monospace`},children:`scripts/pixelize_photo.py`})]}),(0,p.jsx)(`span`,{style:{fontFamily:`var(--font-pixel)`,fontSize:10,color:`#1ee683`},children:x?`HIDE ▲`:`CLI ▼`})]}),x&&(0,p.jsxs)(`div`,{style:{marginTop:12,paddingLeft:12,borderLeft:`2px solid #146641`,fontSize:12,lineHeight:1.75,color:`#909cb0`},children:[(0,p.jsx)(`div`,{children:`1. 想把照片永久打包进仓库，可在项目根目录运行像素化脚本：`}),(0,p.jsx)(`pre`,{style:{margin:`6px 0 8px`,padding:`8px 10px`,background:`#10141c`,borderLeft:`2px solid #1ee683`,color:`#1ee683`,fontFamily:`ui-monospace, SFMono-Regular, Menlo, monospace`,fontSize:11.5,overflowX:`auto`,userSelect:`text`,WebkitUserSelect:`text`},children:`python3 scripts/pixelize_photo.py photo.jpg public/assets/v3/mem_custom.png`}),(0,p.jsxs)(`div`,{children:[`2. 在 `,(0,p.jsx)(`code`,{style:{color:`#f4f7fb`},children:`src/data/friends.ts`}),` 的`,` `,(0,p.jsx)(`code`,{style:{color:`#f4f7fb`},children:`FRIDGE_MEMORIES`}),` 中更新`,` `,(0,p.jsx)(`code`,{style:{color:`#1ee683`},children:`image`}),`、标题与文案即可。`]})]})]})]})]})})]})};export{h as FridgeAlbumModal};
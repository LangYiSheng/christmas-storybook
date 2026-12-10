import{_ as e,g as t,v as n}from"./index-D0Z0e64b.js";var r=n(e(),1),i=t(),a=({title:e,subtitle:t,accent:n=`red`,theme:a=`dark`,rightSlot:o,onClose:s,children:c})=>((0,r.useEffect)(()=>{let e=e=>{e.key===`Escape`&&(e.preventDefault(),s())};return window.addEventListener(`keydown`,e),()=>window.removeEventListener(`keydown`,e)},[s]),(0,i.jsxs)(`div`,{className:`fs-stage${a===`white`?` theme-white`:``}`,role:`dialog`,"aria-modal":`true`,"aria-label":e,onWheel:e=>e.stopPropagation(),onTouchMove:e=>e.stopPropagation(),children:[(0,i.jsx)(`style`,{children:`
        .fs-stage .fs-topbar-left {
          display: flex;
          align-items: center;
          gap: 22px;
          min-width: 0;
          flex: 1 1 auto;
          overflow: hidden;
        }
        .fs-stage .fs-back-btn {
          flex-shrink: 0;
          white-space: nowrap;
        }
        .fs-stage .fs-back-esc {
          font-family: var(--font-pixel);
          font-size: 13px;
        }
        .fs-stage .fs-back-label-mobile {
          display: none;
        }
        .fs-stage .fs-topbar-sep {
          width: 1px;
          height: 18px;
          flex-shrink: 0;
        }
        .fs-stage .fs-title-block {
          min-width: 0;
          flex: 1 1 auto;
          overflow: hidden;
        }
        .fs-stage .fs-accent-dot {
          width: 8px;
          height: 8px;
          display: inline-block;
          flex-shrink: 0;
        }
        .fs-stage .fs-title {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          min-width: 0;
        }
        .fs-stage .fs-subtitle {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          min-width: 0;
        }
        .fs-stage .fs-topbar-right {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 16px;
          flex-shrink: 0;
        }
        @media (max-width: 720px) {
          .fs-stage .fs-topbar {
            height: 48px;
            padding: 0 12px;
            gap: 8px;
            flex-wrap: nowrap;
            overflow: hidden;
          }
          .fs-stage .fs-topbar-left {
            gap: 8px;
          }
          .fs-stage .fs-back-btn {
            gap: 4px;
            padding: 4px 0;
            font-size: 12.5px;
            letter-spacing: 0.04em;
          }
          .fs-stage .fs-back-esc,
          .fs-stage .fs-back-label-desktop {
            display: none;
          }
          .fs-stage .fs-back-label-mobile {
            display: inline-flex;
            align-items: center;
            gap: 3px;
            white-space: nowrap;
          }
          .fs-stage .fs-topbar-sep {
            height: 14px;
          }
          .fs-stage .fs-title-block {
            align-items: center;
            gap: 6px;
          }
          .fs-stage .fs-accent-dot {
            width: 6px;
            height: 6px;
          }
          .fs-stage .fs-title {
            font-size: 13.5px;
            letter-spacing: 0.05em;
            line-height: 1.2;
          }
          .fs-stage .fs-subtitle {
            display: none;
          }
          .fs-stage .fs-topbar-right {
            gap: 8px;
            flex: 0 1 auto;
            min-width: 0;
            max-width: 64%;
            overflow-x: auto;
            overflow-y: hidden;
            flex-wrap: nowrap;
            white-space: nowrap;
          }
          .fs-stage .fs-topbar-right > * {
            flex-shrink: 0;
            flex-wrap: nowrap;
          }
          .fs-stage .fs-topbar-right .px-btn {
            padding: 4px 9px !important;
            font-size: 11.5px !important;
            letter-spacing: 0.04em !important;
            line-height: 1.2 !important;
            white-space: nowrap !important;
          }
        }
        @media (max-width: 420px) {
          .fs-stage .fs-topbar {
            padding: 0 10px;
            gap: 6px;
          }
          .fs-stage .fs-topbar-left {
            gap: 6px;
          }
          .fs-stage .fs-back-btn {
            font-size: 12px;
          }
          .fs-stage .fs-title {
            font-size: 13px;
            letter-spacing: 0.04em;
          }
        }
      `}),(0,i.jsxs)(`header`,{className:`fs-topbar`,children:[(0,i.jsxs)(`div`,{className:`fs-topbar-left`,children:[(0,i.jsxs)(`button`,{type:`button`,className:`fs-back-btn`,onClick:s,"aria-label":`返回长卷`,children:[(0,i.jsx)(`span`,{className:`fs-back-esc`,"aria-hidden":`true`,children:`← ESC`}),(0,i.jsx)(`span`,{className:`fs-back-label-desktop`,children:`返回小屋`}),(0,i.jsx)(`span`,{className:`fs-back-label-mobile`,"aria-hidden":`true`,children:`← 返回`})]}),(0,i.jsx)(`span`,{className:`fs-topbar-sep`,"aria-hidden":`true`,style:{background:a===`white`?`rgba(7, 9, 13, 0.2)`:`rgba(244, 247, 251, 0.2)`}}),(0,i.jsxs)(`div`,{className:`fs-title-block`,children:[(0,i.jsx)(`span`,{className:`fs-accent-dot`,"aria-hidden":`true`,style:{background:n===`green`?`var(--c-emerald)`:n===`white`?`var(--c-white)`:`var(--c-red)`}}),(0,i.jsx)(`h2`,{className:`fs-title`,children:e}),t&&(0,i.jsx)(`p`,{className:`fs-subtitle`,children:t})]})]}),o&&(0,i.jsx)(`div`,{className:`fs-topbar-right`,children:o})]}),(0,i.jsx)(`div`,{className:`fs-content`,children:c})]}));export{a as t};
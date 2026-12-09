import { useEffect, useMemo, useState } from 'react';
import type { ChangeEvent, CSSProperties, Dispatch, FC, SetStateAction } from 'react';
import type { SfxName } from '../../audio/spatialAudio';
import { DEFAULT_LETTER, encodeCustomCard } from '../../data/friends';
import type { FriendLetter } from '../../types';
import { FullscreenShell } from '../fullscreen/FullscreenShell';

interface LetterModalProps {
  letter: FriendLetter;
  initialMode?: 'read' | 'generator';
  onClose: () => void;
  playSfx: (s: SfxName) => void;
}

type TemplateKey = 'warm' | 'squad';

const TEMPLATE_OPTIONS: {
  key: TemplateKey;
  label: string;
  sublabel: string;
  accent: string;
  body: string;
  from: string;
  wish: string;
}[] = [
  {
    key: 'warm',
    label: '🎄 冬夜老友模板',
    sublabel: '通用温暖圣诞短笺 · 填入好友称呼即可发送',
    accent: '#d62839',
    body:
      '圣诞快乐！外面的雪已经积得很厚了，快推门进来烤烤火——壁炉、热可可和亮闪闪的圣诞树都早已为你准备好啦。\n\n谢谢你这一年的陪伴和无数开心瞬间，祝你新的一年万事顺意、天天开心，永远热忱闪亮！',
    from: '在雪夜小屋等你过节的好朋友',
    wish: '圣诞快乐！愿星光、雪花与好运永远偏爱我们！',
  },
  {
    key: 'squad',
    label: '🎮 开黑战友模板',
    sublabel: '通用组队开黑祝福 · 适合群里每一位游戏搭子',
    accent: '#1ee683',
    body:
      '圣诞快乐！今年一起通宵开黑、语音互坑的日子真的太爽了——快滑进电竞房热身练枪，桌边还有一堆好玩的小彩蛋等你翻！\n\n祝你新的一年把把顺手、排位连胜永不掉线，现实里也一路绿灯、暴富暴开心！',
    from: '永远等你上线组队的好兄弟',
    wish: '圣诞快乐！今晚别鸽，准时上线开黑！',
  },
];

function copyTextFallback(text: string): boolean {
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export const LetterModal: FC<LetterModalProps> = ({
  letter,
  initialMode = 'read',
  onClose,
  playSfx,
}) => {
  const [prevInitialMode, setPrevInitialMode] = useState(initialMode);
  const [mode, setMode] = useState<'read' | 'generator' | 'preview'>(initialMode);
  if (initialMode !== prevInitialMode) {
    setPrevInitialMode(initialMode);
    setMode(initialMode);
  }

  const [opened, setOpened] = useState(false);
  const [unfolding, setUnfolding] = useState(false);

  // Generator state
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateKey | null>(null);
  const [toName, setToName] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [fromName, setFromName] = useState('');
  const [wishText, setWishText] = useState('');
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!copyFeedback) return;
    const timer = window.setTimeout(() => setCopyFeedback(null), 3200);
    return () => window.clearTimeout(timer);
  }, [copyFeedback]);

  const handleOpenEnvelope = () => {
    if (opened || unfolding) return;
    playSfx('paper_open');
    setUnfolding(true);
    window.setTimeout(() => {
      setOpened(true);
      setUnfolding(false);
    }, 240);
  };

  const handleSelectTemplate = (key: TemplateKey) => {
    playSfx('ui_click');
    const tpl = TEMPLATE_OPTIONS.find((item) => item.key === key);
    setSelectedTemplate(key);
    setCopyFeedback(null);
    if (tpl) {
      setBodyText(tpl.body);
      setFromName(tpl.from);
      setWishText(tpl.wish);
    }
  };

  const handleClearCustom = () => {
    playSfx('ui_click');
    setSelectedTemplate(null);
    setToName('');
    setBodyText('');
    setFromName('');
    setWishText('');
    setCopyFeedback(null);
  };

  const handleFieldEdit =
    (setter: Dispatch<SetStateAction<string>>) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setCopyFeedback(null);
      setter(e.target.value);
    };

  const { shareUrl, displayUrl, linkKind } = useMemo(() => {
    const baseUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : '';

    const trimmedTo = toName.trim();
    const trimmedBody = bodyText.trim();
    const trimmedFrom = fromName.trim();
    const trimmedWish = wishText.trim();

    if (trimmedTo && trimmedBody) {
      const encoded = encodeCustomCard({
        to: trimmedTo,
        body: trimmedBody,
        from: trimmedFrom || '想给你一个惊喜的朋友',
        ...(trimmedWish ? { wish: trimmedWish } : {}),
      });
      const url = `${baseUrl}?card=${encoded}`;
      return {
        shareUrl: url,
        displayUrl: url,
        linkKind: 'custom' as const,
      };
    }

    if (trimmedTo) {
      return {
        shareUrl: `${baseUrl}?to=${encodeURIComponent(trimmedTo)}`,
        displayUrl: `${baseUrl}?to=${trimmedTo}`,
        linkKind: 'quick_to' as const,
      };
    }

    return {
      shareUrl: '',
      displayUrl: '',
      linkKind: 'empty' as const,
    };
  }, [toName, bodyText, fromName, wishText]);

  const handleCopyUrl = async () => {
    if (!shareUrl) return;
    playSfx('globe_chime');
    let copied = false;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(shareUrl);
        copied = true;
      } catch {
        copied = copyTextFallback(shareUrl);
      }
    } else {
      copied = copyTextFallback(shareUrl);
    }
    setCopyFeedback(
      copied
        ? '已复制！直接发微信给 TA 吧'
        : '未能自动剪贴，请手动选中上方链接复制'
    );
  };

  const canPreviewDraft = Boolean(toName.trim() || bodyText.trim());

  const draftPreviewLetter = useMemo<FriendLetter>(() => {
    const trimmedTo = toName.trim();
    const trimmedBody = bodyText.trim();
    const trimmedFrom = fromName.trim();
    const trimmedWish = wishText.trim();

    if (trimmedBody) {
      const displayTo = trimmedTo || '远道而来的好朋友';
      const paragraphs = trimmedBody
        .split(/\n+/)
        .map((p) => p.trim())
        .filter(Boolean);
      return {
        id: 'draft_preview',
        name: displayTo,
        nickname: `${displayTo} · 专属圣诞信`,
        badgeText: '实时预览 · 私人火漆定制',
        greeting: trimmedTo ? `致亲爱的 ${trimmedTo}：` : '致推开这扇木门的好朋友：',
        paragraphs: paragraphs.length > 0 ? paragraphs : [trimmedBody],
        signature: trimmedFrom || '想给你一个惊喜的朋友',
        finaleWish: trimmedWish || `${displayTo}，圣诞快乐！愿你所愿皆成真！`,
      };
    }

    const displayTo = trimmedTo || DEFAULT_LETTER.name;
    return {
      ...DEFAULT_LETTER,
      id: 'draft_preview',
      name: displayTo,
      nickname: `${displayTo} · 圣诞贵宾`,
      badgeText: '实时预览 · 圣诞特别邀请函',
      greeting: trimmedTo ? `致推开木门的好朋友 ${trimmedTo}：` : DEFAULT_LETTER.greeting,
      signature: trimmedFrom || DEFAULT_LETTER.signature,
      finaleWish:
        trimmedWish ||
        (trimmedTo
          ? `${trimmedTo}，圣诞快乐！愿冬夜的星光与好运常伴左右！`
          : DEFAULT_LETTER.finaleWish),
    };
  }, [toName, bodyText, fromName, wishText]);

  const isPreviewMode = mode === 'preview';
  const isWhitePaper = (mode === 'read' && opened) || isPreviewMode;
  const activeLetter = isPreviewMode ? draftPreviewLetter : letter;

  const modeSwitchButton =
    mode === 'read' ? (
      <button
        type="button"
        className={isWhitePaper ? 'px-btn ink letter-top-btn' : 'px-btn ghost letter-top-btn'}
        onClick={() => {
          playSfx('ui_click');
          setMode('generator');
        }}
      >
        定制好友链接 →
      </button>
    ) : isPreviewMode ? (
      <button
        type="button"
        className="px-btn ink letter-top-btn"
        onClick={() => {
          playSfx('ui_click');
          setMode('generator');
        }}
      >
        ← 返回编辑链接
      </button>
    ) : (
      <button
        type="button"
        className="px-btn ghost letter-top-btn"
        onClick={() => {
          playSfx('ui_click');
          setMode('read');
        }}
      >
        ← 返回圣诞信
      </button>
    );

  const underlineInputStyle: CSSProperties = {
    width: '100%',
    border: 'none',
    borderBottom: '1.5px solid rgba(244, 247, 251, 0.35)',
    background: 'transparent',
    color: '#f4f7fb',
    fontFamily: 'var(--font-serif)',
    fontSize: 15,
    lineHeight: 1.7,
    padding: '10px 0 8px',
    outline: 'none',
    borderRadius: 0,
  };

  const fieldLabelStyle: CSSProperties = {
    display: 'flex',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 10,
    fontSize: 12,
    fontWeight: 700,
    color: '#909cb0',
    letterSpacing: '0.12em',
    marginBottom: 4,
  };

  return (
    <FullscreenShell
      title={
        mode === 'read'
          ? '圣诞专属信'
          : isPreviewMode
            ? '信件实时预览'
            : '定制好友链接'
      }
      subtitle={
        mode === 'read'
          ? letter.nickname
          : isPreviewMode
            ? `${draftPreviewLetter.nickname} · 核对排版后再复制分享`
            : '零后端 URL 加密生成，发给谁就只属于谁'
      }
      accent="red"
      theme={isWhitePaper ? 'white' : 'dark'}
      onClose={onClose}
      rightSlot={modeSwitchButton}
    >
      <style>{`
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
      `}</style>

      {mode === 'read' && !opened ? (
        /* ===== MODE READ (SEALED): FULLSCREEN NOIR STAGE + SNOW-WHITE ARCHITECTURAL ENVELOPE ===== */
        <div className="letter-sealed-stage">
          {/* Top whisper dateline in vast negative space */}
          <div className="letter-dateline">
            <span style={{ width: 6, height: 6, background: '#d62839', display: 'inline-block' }} />
            <span>NOIR WINTER POST // DEC 25</span>
            <span style={{ width: 6, height: 6, background: '#146641', display: 'inline-block' }} />
          </div>

          {/* Crisp Architectural Snow-White Envelope */}
          <button
            type="button"
            onClick={handleOpenEnvelope}
            className="letter-wax-btn letter-envelope-btn"
            aria-label="点击拆信"
            style={{
              transform: unfolding ? 'scale(1.035) translateY(-8px)' : 'scale(1)',
              opacity: unfolding ? 0.45 : 1,
            }}
          >
            {/* Diagonal airmail red/green hairline trim (top & bottom) */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: 7,
                background:
                  'repeating-linear-gradient(135deg, #d62839 0 14px, #f4f7fb 14px 26px, #146641 26px 40px, #f4f7fb 40px 52px)',
              }}
            />
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: 7,
                background:
                  'repeating-linear-gradient(135deg, #d62839 0 14px, #f4f7fb 14px 26px, #146641 26px 40px, #f4f7fb 40px 52px)',
              }}
            />

            {/* Architectural Envelope V-Flap Hairlines */}
            <svg
              viewBox="0 0 580 210"
              preserveAspectRatio="none"
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: 7,
                left: 0,
                width: '100%',
                height: '58%',
                pointerEvents: 'none',
                transformOrigin: 'top center',
                transition: 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)',
                transform: unfolding ? 'scaleY(0.16)' : 'scaleY(1)',
              }}
            >
              <polygon
                points="0,0 580,0 290,178"
                fill="#eaf0f7"
                stroke="rgba(7, 9, 13, 0.24)"
                strokeWidth="1.5"
              />
              <polyline
                points="18,8 290,164 562,8"
                fill="none"
                stroke="rgba(214, 40, 57, 0.3)"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
            </svg>

            {/* Top Row: Recipient Ink Line + Minimalist Postmark Stamp */}
            <div className="letter-env-top">
              <div className="letter-env-recipient">
                <div className="letter-env-dispatch">PRIVATE DISPATCH</div>
                <div className="letter-env-to">TO: {letter.name}</div>
              </div>

              {/* Crisp Pixel Pine Stamp + Crimson Dateline */}
              <div className="letter-env-stamp-group">
                <div className="letter-env-postmark">
                  DEC 25
                  <br />
                  SNOW CABIN
                </div>
                <div className="letter-env-pine-stamp">
                  <svg
                    viewBox="0 0 12 14"
                    width="20"
                    height="24"
                    shapeRendering="crispEdges"
                    aria-hidden="true"
                  >
                    <rect x="5" y="1" width="2" height="2" fill="#d62839" />
                    <rect x="4" y="3" width="4" height="2" fill="#f4f7fb" />
                    <rect x="3" y="5" width="6" height="2" fill="#1ee683" />
                    <rect x="2" y="7" width="8" height="2" fill="#f4f7fb" />
                    <rect x="1" y="9" width="10" height="2" fill="#1ee683" />
                    <rect x="5" y="11" width="2" height="2" fill="#07090d" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Center Bold Octagonal Pixel Christmas Crimson Wax Seal */}
            <div className="letter-env-seal-wrap">
              <div
                className="letter-wax-seal"
                style={{
                  background: '#d62839',
                  color: '#f4f7fb',
                  clipPath:
                    'polygon(18% 0%, 82% 0%, 100% 18%, 100% 82%, 82% 100%, 18% 100%, 0% 82%, 0% 18%)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 3,
                  boxShadow: 'inset 0 0 0 4px #7a121e',
                  transition: 'transform 0.18s ease, background 0.16s ease',
                  transform: unfolding ? 'scale(1.14)' : 'scale(1)',
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: 22,
                    fontWeight: 700,
                    letterSpacing: '0.16em',
                    paddingLeft: '0.16em',
                    lineHeight: 1.1,
                  }}
                >
                  拆信
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-pixel)',
                    fontSize: 9,
                    letterSpacing: '0.14em',
                    opacity: 0.85,
                  }}
                >
                  OPEN
                </span>
              </div>
            </div>

            {/* Bottom Hairline Caption inside Envelope */}
            <div className="letter-env-bottom">
              <span>{letter.badgeText || '圣诞特别邀请函'}</span>
              <span style={{ color: '#d62839' }}>CLICK SEAL TO UNSEAL</span>
            </div>
          </button>

          {/* Minimal Bottom Caption & Secondary Link */}
          <div className="letter-sealed-footer">
            <span
              style={{
                fontSize: 12.5,
                color: '#909cb0',
                letterSpacing: '0.06em',
              }}
            >
              轻点中央圣诞红火漆印，展开全屏雪白棉纸信笺
            </span>
            <button
              type="button"
              onClick={() => {
                playSfx('ui_click');
                setMode('generator');
              }}
              style={{
                background: 'transparent',
                border: 'none',
                borderBottom: '1px solid rgba(244, 247, 251, 0.35)',
                padding: '2px 0',
                color: '#f4f7fb',
                fontFamily: 'var(--font-serif)',
                fontSize: 13,
                letterSpacing: '0.06em',
                cursor: 'pointer',
              }}
            >
              我也要给朋友写一封 →
            </button>
          </div>
        </div>
      ) : isWhitePaper ? (
        /* ===== MODE READ (OPENED) & LIVE PREVIEW: FULL-BLEED SNOW-WHITE COTTON PAPER EDITORIAL ===== */
        <div
          style={{
            flex: 1,
            width: '100%',
            background: '#f4f7fb',
            color: '#07090d',
          }}
        >
          <article className="letter-paper-article">
            {/* Postmark Stamp + Badge Row */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 14,
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '6px 12px',
                  border: '1.5px solid #d62839',
                  color: '#d62839',
                  fontFamily: 'var(--font-pixel)',
                  fontSize: 10.5,
                  letterSpacing: '0.14em',
                  fontWeight: 700,
                }}
              >
                <span
                  style={{
                    width: 6,
                    height: 6,
                    background: '#d62839',
                    display: 'inline-block',
                  }}
                />
                <span>DEC 25 · SNOW CABIN</span>
              </div>

              {activeLetter.badgeText && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '6px 12px',
                    background: '#07090d',
                    color: '#f4f7fb',
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                  }}
                >
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      background: '#1ee683',
                      display: 'inline-block',
                    }}
                  />
                  <span>{activeLetter.badgeText}</span>
                </span>
              )}
            </div>

            {/* Crisp Horizontal Crimson Hairline */}
            <div aria-hidden="true" className="letter-paper-hairline">
              <span style={{ width: 28, height: 3, background: '#146641', flexShrink: 0 }} />
              <span style={{ flex: 1, height: 2, background: '#d62839' }} />
            </div>

            {/* Bold Ink Serif Greeting */}
            <h3
              style={{
                margin: '0 0 28px',
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(22px, 3vw, 28px)',
                fontWeight: 700,
                lineHeight: 1.4,
                color: '#07090d',
                letterSpacing: '0.04em',
              }}
            >
              {activeLetter.greeting}
            </h3>

            {/* Airy Readable Cotton-Paper Paragraphs */}
            <div className="letter-paper-paragraphs">
              {activeLetter.paragraphs.map((paragraph, index) => (
                <p key={index} style={{ margin: 0 }}>
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Right-Aligned Signature */}
            <div
              style={{
                marginTop: 52,
                paddingTop: 24,
                borderTop: '1px solid rgba(7, 9, 13, 0.14)',
                textAlign: 'right',
              }}
            >
              <div
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: 17,
                  fontWeight: 700,
                  color: '#07090d',
                  letterSpacing: '0.06em',
                }}
              >
                —— {activeLetter.signature}
              </div>
              <div
                style={{
                  marginTop: 8,
                  fontFamily: 'var(--font-pixel)',
                  fontSize: 10,
                  letterSpacing: '0.18em',
                  color: '#d62839',
                }}
              >
                MERRY CHRISTMAS // WINTER CABIN 2026
              </div>
            </div>

            {/* Live Preview Balcony Firework Finale Note */}
            {isPreviewMode && (
              <div
                style={{
                  marginTop: 28,
                  padding: '12px 14px',
                  borderLeft: '3px solid #146641',
                  background: '#eaf0f7',
                }}
              >
                <div
                  style={{
                    fontFamily: 'var(--font-pixel)',
                    fontSize: 9.5,
                    letterSpacing: '0.14em',
                    color: '#146641',
                  }}
                >
                  FINALE WISH // 阳台烟花结语预览
                </div>
                <div
                  style={{
                    marginTop: 6,
                    fontFamily: 'var(--font-serif)',
                    fontSize: 13.5,
                    lineHeight: 1.6,
                    color: '#07090d',
                    fontWeight: 600,
                  }}
                >
                  {activeLetter.finaleWish}
                </div>
              </div>
            )}

            {/* Bottom Frameless Editorial Actions */}
            <div className="letter-paper-actions">
              {isPreviewMode ? (
                <>
                  <button
                    type="button"
                    className="px-btn ink"
                    onClick={() => {
                      playSfx('ui_click');
                      setMode('generator');
                    }}
                  >
                    ← 返回编辑链接
                  </button>

                  {shareUrl ? (
                    <button
                      type="button"
                      className="px-btn crimson"
                      onClick={handleCopyUrl}
                    >
                      复制专属链接
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="px-btn crimson"
                      onClick={() => {
                        playSfx('ui_click');
                        setMode('generator');
                      }}
                    >
                      补充称呼生成链接 →
                    </button>
                  )}
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="px-btn ink"
                    onClick={() => {
                      playSfx('paper_open');
                      onClose();
                    }}
                  >
                    收起返回小屋
                  </button>

                  <button
                    type="button"
                    className="px-btn crimson"
                    onClick={() => {
                      playSfx('ui_click');
                      setMode('generator');
                    }}
                  >
                    我也要给朋友写一封 →
                  </button>
                </>
              )}
            </div>

            {isPreviewMode && copyFeedback && (
              <div
                role="status"
                style={{
                  marginTop: 18,
                  borderLeft: '3px solid #146641',
                  paddingLeft: 12,
                  color: '#146641',
                  fontSize: 13.5,
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                }}
              >
                {copyFeedback}
              </div>
            )}
          </article>
        </div>
      ) : (
        /* ===== MODE GENERATOR: TWO-COLUMN FRAMELESS NOIR EDITORIAL ===== */
        <div
          style={{
            flex: 1,
            width: '100%',
            background: '#07090d',
            color: '#f4f7fb',
          }}
        >
          <div className="letter-gen-grid">
            {/* LEFT COLUMN: Universal Templates + Underline-Only Inputs */}
            <section style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    marginBottom: 14,
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-pixel)',
                      fontSize: 11,
                      letterSpacing: '0.16em',
                      color: '#909cb0',
                    }}
                  >
                    01 / QUICK TEMPLATES · 通用祝福模板
                  </span>
                  {(selectedTemplate || toName || bodyText || fromName || wishText) && (
                    <button
                      type="button"
                      onClick={handleClearCustom}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        borderBottom: '1px solid rgba(244, 247, 251, 0.35)',
                        color: '#909cb0',
                        fontFamily: 'var(--font-serif)',
                        fontSize: 12,
                        padding: '2px 0',
                        cursor: 'pointer',
                      }}
                    >
                      清空重填
                    </button>
                  )}
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: 12,
                  }}
                >
                  {TEMPLATE_OPTIONS.map((tpl) => {
                    const active = selectedTemplate === tpl.key;
                    return (
                      <button
                        key={tpl.key}
                        type="button"
                        onClick={() => handleSelectTemplate(tpl.key)}
                        style={{
                          padding: '12px 14px',
                          borderRadius: 0,
                          border: active
                            ? `1.5px solid ${tpl.accent}`
                            : '1px solid rgba(244, 247, 251, 0.2)',
                          borderLeft: `4px solid ${active ? tpl.accent : 'rgba(244, 247, 251, 0.25)'}`,
                          background: active ? '#10141c' : 'transparent',
                          color: '#f4f7fb',
                          textAlign: 'left',
                          cursor: 'pointer',
                          transition: 'border-color 0.15s ease, background 0.15s ease',
                        }}
                      >
                        <div
                          style={{
                            fontFamily: 'var(--font-serif)',
                            fontSize: 13.5,
                            fontWeight: 700,
                            color: active ? tpl.accent : '#f4f7fb',
                            letterSpacing: '0.03em',
                          }}
                        >
                          {tpl.label}
                        </div>
                        <div
                          style={{
                            marginTop: 5,
                            fontSize: 11.5,
                            color: '#909cb0',
                          }}
                        >
                          {tpl.sublabel}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Frameless Underline-Only Form Fields */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                <div>
                  <label htmlFor="letter-gen-to" style={fieldLabelStyle}>
                    <span>
                      朋友称呼 <span style={{ color: '#d62839' }}>*</span>
                    </span>
                    <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 10 }}>RECIPIENT</span>
                  </label>
                  <input
                    id="letter-gen-to"
                    type="text"
                    className="letter-editorial-input"
                    value={toName}
                    onChange={handleFieldEdit(setToName)}
                    placeholder="例如：阿泽 / 小明 / 最靠谱的搭子"
                    style={underlineInputStyle}
                  />
                </div>

                <div>
                  <label htmlFor="letter-gen-body" style={fieldLabelStyle}>
                    <span>
                      祝福正文 <span style={{ color: '#d62839' }}>*</span>
                    </span>
                    <span style={{ fontWeight: 400, fontSize: 11.5 }}>换行自动分段</span>
                  </label>
                  <textarea
                    id="letter-gen-body"
                    rows={4}
                    className="letter-editorial-input"
                    value={bodyText}
                    onChange={handleFieldEdit(setBodyText)}
                    placeholder={'写下你想对 TA 说的圣诞祝福…\n空行或换行会自动排版成棉纸段落'}
                    style={{ ...underlineInputStyle, resize: 'vertical', minHeight: 110 }}
                  />
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: 24,
                  }}
                >
                  <div>
                    <label htmlFor="letter-gen-from" style={fieldLabelStyle}>
                      <span>落款</span>
                      <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 10 }}>FROM</span>
                    </label>
                    <input
                      id="letter-gen-from"
                      type="text"
                      className="letter-editorial-input"
                      value={fromName}
                      onChange={handleFieldEdit(setFromName)}
                      placeholder="例如：永远等你五排的好兄弟"
                      style={underlineInputStyle}
                    />
                  </div>

                  <div>
                    <label htmlFor="letter-gen-wish" style={fieldLabelStyle}>
                      <span>烟花结语</span>
                      <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 10 }}>FINALE</span>
                    </label>
                    <input
                      id="letter-gen-wish"
                      type="text"
                      className="letter-editorial-input"
                      value={wishText}
                      onChange={handleFieldEdit(setWishText)}
                      placeholder="例如：圣诞快乐！新的一年排位连胜！"
                      style={underlineInputStyle}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* 1px Vertical Hairline Divider */}
            <div className="letter-gen-divider" aria-hidden="true" />

            {/* RIGHT COLUMN: Live Shareable URL & Actions */}
            <section style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 10,
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-pixel)',
                    fontSize: 11,
                    letterSpacing: '0.16em',
                    color: '#909cb0',
                  }}
                >
                  02 / LIVE SHAREABLE URL
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-pixel)',
                    fontSize: 10,
                    letterSpacing: '0.1em',
                    padding: '3px 8px',
                    border: `1px solid ${
                      linkKind === 'custom'
                        ? '#d62839'
                        : linkKind === 'quick_to'
                          ? '#1ee683'
                          : 'rgba(244, 247, 251, 0.25)'
                    }`,
                    color:
                      linkKind === 'custom'
                        ? '#f23f50'
                        : linkKind === 'quick_to'
                          ? '#1ee683'
                          : '#909cb0',
                  }}
                >
                  {linkKind === 'custom'
                    ? 'ENCRYPTED ?card='
                    : linkKind === 'quick_to'
                      ? 'QUICK ?to='
                      : 'WAITING'}
                </span>
              </div>

              {/* Crisp Monospace Live URL Display */}
              <div
                style={{
                  borderTop: '1px solid rgba(244, 247, 251, 0.2)',
                  borderBottom: '1px solid rgba(244, 247, 251, 0.2)',
                  padding: '18px 0',
                }}
              >
                <div
                  style={{
                    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                    fontSize: 12.5,
                    lineHeight: 1.75,
                    wordBreak: 'break-all',
                    color: displayUrl ? '#1ee683' : 'rgba(244, 247, 251, 0.32)',
                    minHeight: 72,
                    userSelect: 'text',
                    WebkitUserSelect: 'text',
                  }}
                >
                  {displayUrl ||
                    '输入朋友称呼，并选用上方模板或自由填写祝福正文，专属加密链接将在此实时生成…'}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="letter-gen-actions">
                <button
                  type="button"
                  className="px-btn crimson"
                  disabled={!shareUrl}
                  onClick={handleCopyUrl}
                  style={{
                    flex: '1 1 155px',
                    opacity: shareUrl ? 1 : 0.38,
                    cursor: shareUrl ? 'pointer' : 'not-allowed',
                  }}
                >
                  复制专属链接
                </button>

                {canPreviewDraft && (
                  <button
                    type="button"
                    className="px-btn emerald"
                    onClick={() => {
                      playSfx('paper_open');
                      setMode('preview');
                    }}
                    style={{
                      flex: '1 1 155px',
                    }}
                  >
                    预览这封信 →
                  </button>
                )}

                {shareUrl ? (
                  <a
                    href={shareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-btn ghost"
                    style={{
                      flex: canPreviewDraft ? '1 1 100%' : '1 1 150px',
                      textDecoration: 'none',
                    }}
                    onClick={() => playSfx('ui_click')}
                  >
                    新标签页预览
                  </a>
                ) : (
                  <span
                    className="px-btn ghost"
                    style={{
                      flex: canPreviewDraft ? '1 1 100%' : '1 1 150px',
                      opacity: 0.35,
                      pointerEvents: 'none',
                    }}
                  >
                    新标签页预览
                  </span>
                )}
              </div>

              {/* Emerald Copy Confirmation */}
              {copyFeedback && (
                <div
                  role="status"
                  style={{
                    borderLeft: '3px solid #1ee683',
                    paddingLeft: 12,
                    color: '#1ee683',
                    fontSize: 13.5,
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                  }}
                >
                  {copyFeedback}
                </div>
              )}

              {/* Subtle Live Summary Note */}
              <div
                style={{
                  marginTop: 4,
                  paddingTop: 18,
                  borderTop: '1px solid rgba(244, 247, 251, 0.12)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  fontSize: 12.5,
                  lineHeight: 1.75,
                  color: '#909cb0',
                }}
              >
                <div>
                  所有文字均通过 Base64URL 直接编码在网址参数中，无需任何后端数据库，发送给微信好友点开即可直接看到你的定制信封、阳台烟花结语与专属明信片。
                </div>
                {toName.trim() && !bodyText.trim() && (
                  <div style={{ color: '#f4f7fb' }}>
                    提示：当前生成快捷称呼短链 <code style={{ color: '#1ee683' }}>?to={toName.trim()}</code>，补充「祝福正文」或点击左侧模板即可升级为完整自定义信件。
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      )}
    </FullscreenShell>
  );
};

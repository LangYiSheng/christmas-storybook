import { useEffect, useMemo, useState } from 'react';
import type { ChangeEvent, CSSProperties, Dispatch, FC, SetStateAction } from 'react';
import type { SfxName } from '../../audio/spatialAudio';
import { FRIEND_LETTERS, encodeCustomCard } from '../../data/friends';
import type { FriendLetter } from '../../types';
import { FullscreenShell } from '../fullscreen/FullscreenShell';

interface LetterModalProps {
  letter: FriendLetter;
  initialMode?: 'read' | 'generator';
  onClose: () => void;
  playSfx: (s: SfxName) => void;
}

type PresetKey = '刀剑笑' | '很一般';

const PRESET_OPTIONS: {
  key: PresetKey;
  label: string;
  sublabel: string;
  accent: string;
}[] = [
  {
    key: '刀剑笑',
    label: '🐱 刀剑笑 (?to=刀剑笑)',
    sublabel: '瓦学弟 VIP · 踌躇暹罗猫专属信件',
    accent: '#d62839',
  },
  {
    key: '很一般',
    label: '🐶 很一bamn (?to=很一般)',
    sublabel: 'TEAM SPIRIT 绿龙忠粉 · 斜眼白狗专属信件',
    accent: '#1ee683',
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
  const [mode, setMode] = useState<'read' | 'generator'>(initialMode);
  if (initialMode !== prevInitialMode) {
    setPrevInitialMode(initialMode);
    setMode(initialMode);
  }

  const [opened, setOpened] = useState(false);
  const [unfolding, setUnfolding] = useState(false);

  // Generator state
  const [selectedPreset, setSelectedPreset] = useState<PresetKey | null>(null);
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

  const handleSelectPreset = (key: PresetKey) => {
    playSfx('ui_click');
    const preset = FRIEND_LETTERS[key];
    setSelectedPreset(key);
    setCopyFeedback(null);
    if (preset) {
      setToName(key);
      setBodyText(preset.paragraphs.join('\n\n'));
      setFromName(preset.signature);
      setWishText(preset.finaleWish);
    }
  };

  const handleClearCustom = () => {
    playSfx('ui_click');
    setSelectedPreset(null);
    setToName('');
    setBodyText('');
    setFromName('');
    setWishText('');
    setCopyFeedback(null);
  };

  const handleFieldEdit =
    (setter: Dispatch<SetStateAction<string>>) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setSelectedPreset(null);
      setCopyFeedback(null);
      setter(e.target.value);
    };

  const { shareUrl, displayUrl, linkKind } = useMemo(() => {
    const baseUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : '';

    if (selectedPreset) {
      return {
        shareUrl: `${baseUrl}?to=${encodeURIComponent(selectedPreset)}`,
        displayUrl: `${baseUrl}?to=${selectedPreset}`,
        linkKind: 'preset' as const,
      };
    }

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
  }, [selectedPreset, toName, bodyText, fromName, wishText]);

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

  const isWhitePaper = mode === 'read' && opened;

  const modeSwitchButton =
    mode === 'read' ? (
      <button
        type="button"
        className={isWhitePaper ? 'px-btn ink' : 'px-btn ghost'}
        style={{ padding: '6px 14px', fontSize: 12.5, letterSpacing: '0.08em' }}
        onClick={() => {
          playSfx('ui_click');
          setMode('generator');
        }}
      >
        定制好友链接 →
      </button>
    ) : (
      <button
        type="button"
        className="px-btn ghost"
        style={{ padding: '6px 14px', fontSize: 12.5, letterSpacing: '0.08em' }}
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

  const activePresetPreview = selectedPreset ? FRIEND_LETTERS[selectedPreset] : null;

  return (
    <FullscreenShell
      title={mode === 'read' ? '圣诞专属信' : '定制好友链接'}
      subtitle={
        mode === 'read'
          ? letter.nickname
          : '零后端 URL 加密生成，发给谁就只属于谁'
      }
      accent="red"
      theme={isWhitePaper ? 'white' : 'dark'}
      onClose={onClose}
      rightSlot={modeSwitchButton}
    >
      <style>{`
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
      `}</style>

      {mode === 'read' ? (
        !opened ? (
          /* ===== MODE READ (SEALED): FULLSCREEN NOIR STAGE + SNOW-WHITE ARCHITECTURAL ENVELOPE ===== */
          <div
            style={{
              flex: 1,
              minHeight: '100%',
              width: '100%',
              background: '#07090d',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 'clamp(28px, 6vh, 64px) 20px',
              gap: 28,
            }}
          >
            {/* Top whisper dateline in vast negative space */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                fontFamily: 'var(--font-pixel)',
                fontSize: 11,
                letterSpacing: '0.22em',
                color: '#909cb0',
              }}
            >
              <span style={{ width: 6, height: 6, background: '#d62839', display: 'inline-block' }} />
              <span>NOIR WINTER POST // DEC 25</span>
              <span style={{ width: 6, height: 6, background: '#146641', display: 'inline-block' }} />
            </div>

            {/* Crisp Architectural Snow-White Envelope */}
            <button
              type="button"
              onClick={handleOpenEnvelope}
              className="letter-wax-btn"
              aria-label="点击拆信"
              style={{
                position: 'relative',
                width: 'min(580px, 92vw)',
                minHeight: 'clamp(300px, 42vh, 360px)',
                padding: 0,
                border: '2px solid #f4f7fb',
                borderRadius: 0,
                background: '#f4f7fb',
                color: '#07090d',
                cursor: 'pointer',
                overflow: 'hidden',
                textAlign: 'left',
                boxShadow: '0 28px 80px rgba(0, 0, 0, 0.78)',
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
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  padding: '28px 28px 0',
                  gap: 16,
                }}
              >
                <div
                  style={{
                    borderLeft: '3px solid #d62839',
                    paddingLeft: 12,
                  }}
                >
                  <div
                    style={{
                      fontFamily: 'var(--font-pixel)',
                      fontSize: 10,
                      letterSpacing: '0.14em',
                      color: '#5a6475',
                    }}
                  >
                    PRIVATE DISPATCH
                  </div>
                  <div
                    style={{
                      marginTop: 4,
                      fontFamily: 'var(--font-serif)',
                      fontSize: 'clamp(16px, 2.2vw, 20px)',
                      fontWeight: 700,
                      color: '#07090d',
                      letterSpacing: '0.06em',
                    }}
                  >
                    TO: {letter.name}
                  </div>
                </div>

                {/* Crisp Pixel Pine Stamp + Crimson Dateline */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      textAlign: 'right',
                      fontFamily: 'var(--font-pixel)',
                      fontSize: 9.5,
                      lineHeight: 1.5,
                      letterSpacing: '0.1em',
                      color: '#d62839',
                      borderTop: '1px solid #d62839',
                      borderBottom: '1px solid #d62839',
                      padding: '4px 6px',
                    }}
                  >
                    DEC 25
                    <br />
                    SNOW CABIN
                  </div>
                  <div
                    style={{
                      width: 42,
                      height: 48,
                      background: '#146641',
                      border: '2px solid #07090d',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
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
              <div
                style={{
                  position: 'relative',
                  zIndex: 3,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '48px 0 42px',
                }}
              >
                <div
                  className="letter-wax-seal"
                  style={{
                    width: 96,
                    height: 96,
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
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0 28px 20px',
                  fontFamily: 'var(--font-pixel)',
                  fontSize: 10,
                  letterSpacing: '0.12em',
                  color: '#5a6475',
                }}
              >
                <span>{letter.badgeText || '圣诞特别邀请函'}</span>
                <span style={{ color: '#d62839' }}>CLICK SEAL TO UNSEAL</span>
              </div>
            </button>

            {/* Minimal Bottom Caption & Secondary Link */}
            <div
              style={{
                width: 'min(580px, 92vw)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
                paddingTop: 4,
              }}
            >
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
        ) : (
          /* ===== MODE READ (OPENED): FULL-BLEED SNOW-WHITE COTTON PAPER EDITORIAL ===== */
          <div
            style={{
              flex: 1,
              width: '100%',
              background: '#f4f7fb',
              color: '#07090d',
            }}
          >
            <article
              style={{
                maxWidth: 660,
                width: '100%',
                margin: '0 auto',
                padding: 'clamp(44px, 7.5vh, 88px) 24px clamp(56px, 8vh, 96px)',
              }}
            >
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

                {letter.badgeText && (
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
                    <span>{letter.badgeText}</span>
                  </span>
                )}
              </div>

              {/* Crisp Horizontal Crimson Hairline */}
              <div
                aria-hidden="true"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  margin: '24px 0 40px',
                }}
              >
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
                {letter.greeting}
              </h3>

              {/* Airy Readable Cotton-Paper Paragraphs */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 22,
                  fontFamily: 'var(--font-serif)',
                  fontSize: 'clamp(15.5px, 1.8vw, 17px)',
                  lineHeight: 2.05,
                  color: '#161c26',
                  letterSpacing: '0.02em',
                }}
              >
                {letter.paragraphs.map((paragraph, index) => (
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
                  —— {letter.signature}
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

              {/* Bottom Frameless Editorial Actions */}
              <div
                style={{
                  marginTop: 56,
                  paddingTop: 24,
                  borderTop: '1px solid rgba(7, 9, 13, 0.14)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 16,
                }}
              >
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
              </div>
            </article>
          </div>
        )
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
            {/* LEFT COLUMN: Quick Presets + Underline-Only Inputs */}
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
                    01 / BUILT-IN PRESETS · 一键短链预设
                  </span>
                  {(selectedPreset || toName || bodyText || fromName || wishText) && (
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
                  {PRESET_OPTIONS.map((preset) => {
                    const active = selectedPreset === preset.key;
                    return (
                      <button
                        key={preset.key}
                        type="button"
                        onClick={() => handleSelectPreset(preset.key)}
                        style={{
                          padding: '12px 14px',
                          borderRadius: 0,
                          border: active
                            ? `1.5px solid ${preset.accent}`
                            : '1px solid rgba(244, 247, 251, 0.2)',
                          borderLeft: `4px solid ${active ? preset.accent : 'rgba(244, 247, 251, 0.25)'}`,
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
                            color: active ? preset.accent : '#f4f7fb',
                            letterSpacing: '0.03em',
                          }}
                        >
                          {preset.label}
                        </div>
                        <div
                          style={{
                            marginTop: 5,
                            fontSize: 11.5,
                            color: '#909cb0',
                          }}
                        >
                          {preset.sublabel}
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
                    placeholder="例如：阿泽 / 瓦学弟 / 最靠谱的搭子"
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
                      linkKind === 'preset'
                        ? '#1ee683'
                        : linkKind === 'custom'
                          ? '#d62839'
                          : 'rgba(244, 247, 251, 0.25)'
                    }`,
                    color:
                      linkKind === 'preset'
                        ? '#1ee683'
                        : linkKind === 'custom'
                          ? '#f23f50'
                          : '#909cb0',
                  }}
                >
                  {linkKind === 'preset'
                    ? 'SHORTLINK ?to='
                    : linkKind === 'custom'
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
                    '选择左侧内置预设，或填写朋友称呼与祝福正文，专属加密链接将在此实时生成…'}
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <button
                  type="button"
                  className="px-btn crimson"
                  disabled={!shareUrl}
                  onClick={handleCopyUrl}
                  style={{
                    flex: '1 1 180px',
                    opacity: shareUrl ? 1 : 0.38,
                    cursor: shareUrl ? 'pointer' : 'not-allowed',
                  }}
                >
                  复制专属链接
                </button>

                {shareUrl ? (
                  <a
                    href={shareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-btn ghost"
                    style={{
                      flex: '1 1 150px',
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
                      flex: '1 1 150px',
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

              {/* Subtle Live Summary / Preset Note */}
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
                {activePresetPreview ? (
                  <>
                    <div style={{ color: '#f4f7fb', fontWeight: 700 }}>
                      当前预览：{activePresetPreview.greeting}
                    </div>
                    <div>烟花结语：「{activePresetPreview.finaleWish}」</div>
                    <div style={{ fontSize: 12 }}>
                      修改左侧任意文字即可自动升级为纯前端加密的 <code style={{ color: '#1ee683' }}>?card=</code> 专属定制信。
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      所有文字均通过 Base64URL 直接编码在网址参数中，无需任何后端数据库，发送给微信好友点开即可直接看到你的定制信封、阳台烟花结语与专属明信片。
                    </div>
                    {toName.trim() && !bodyText.trim() && (
                      <div style={{ color: '#f4f7fb' }}>
                        提示：当前生成快捷称呼短链 <code style={{ color: '#1ee683' }}>?to={toName.trim()}</code>，补充「祝福正文」即可升级为完整自定义信件。
                      </div>
                    )}
                  </>
                )}
              </div>
            </section>
          </div>
        </div>
      )}
    </FullscreenShell>
  );
};

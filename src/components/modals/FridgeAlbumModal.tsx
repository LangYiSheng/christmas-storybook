import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, DragEvent, FC, TouchEvent } from 'react';
import type { SfxName } from '../../audio/spatialAudio';
import { FRIDGE_MEMORIES } from '../../data/friends';
import {
  MAX_CUSTOM_MEMORIES,
  MAGNET_PRESET_COLORS,
  createCustomMemoryRecord,
  exportPolaroidPng,
  formatDefaultMemoryDate,
  loadCustomMemories,
  pixelizePhotoFile,
  saveCustomMemories,
} from '../../utils/customMemories';
import type {
  AlbumMemory,
  CustomPolaroidMemory,
  MagnetPresetColor,
  PixelizeResult,
} from '../../utils/customMemories';
import { FullscreenShell } from '../fullscreen/FullscreenShell';

interface FridgeAlbumModalProps {
  initialMemoryId?: string;
  onClose: () => void;
  playSfx: (s: SfxName) => void;
}

interface StatusNote {
  tone: 'emerald' | 'crimson';
  text: string;
}

function findMemoryIndex(memories: readonly AlbumMemory[], memoryId?: string): number {
  if (!memoryId) return 0;
  const idx = memories.findIndex((m) => m.id === memoryId);
  return idx >= 0 ? idx : 0;
}

export const FridgeAlbumModal: FC<FridgeAlbumModalProps> = ({
  initialMemoryId,
  onClose,
  playSfx,
}) => {
  const [customMemories, setCustomMemories] = useState<CustomPolaroidMemory[]>(() =>
    loadCustomMemories()
  );

  const allMemories: AlbumMemory[] = useMemo(
    () => [...FRIDGE_MEMORIES, ...customMemories],
    [customMemories]
  );

  const [prevMemoryId, setPrevMemoryId] = useState(initialMemoryId);
  const [activeIndex, setActiveIndex] = useState<number>(() =>
    findMemoryIndex([...FRIDGE_MEMORIES, ...customMemories], initialMemoryId)
  );

  if (initialMemoryId !== prevMemoryId) {
    setPrevMemoryId(initialMemoryId);
    setActiveIndex(findMemoryIndex(allMemories, initialMemoryId));
  }

  const [tipOpen, setTipOpen] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [statusNote, setStatusNote] = useState<StatusNote | null>(null);
  const [exporting, setExporting] = useState(false);

  // Inline Noir darkroom composer state
  const [preview, setPreview] = useState<PixelizeResult | null>(null);
  const [processing, setProcessing] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [composerError, setComposerError] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftDate, setDraftDate] = useState('');
  const [draftCaption, setDraftCaption] = useState('');
  const [draftMagnet, setDraftMagnet] = useState<MagnetPresetColor>('#d62839');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const total = allMemories.length;
  const safeIndex = total > 0 ? Math.min(activeIndex, total - 1) : 0;
  const current = allMemories[safeIndex] ?? allMemories[0];
  const isQuotaFull = customMemories.length >= MAX_CUSTOM_MEMORIES;

  const handlePrev = useCallback(() => {
    if (total <= 1) return;
    playSfx('paper_open');
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [playSfx, total]);

  const handleNext = useCallback(() => {
    if (total <= 1) return;
    playSfx('paper_open');
    setActiveIndex((prev) => (prev + 1) % total);
  }, [playSfx, total]);

  const handleSelect = (idx: number) => {
    if (idx === safeIndex) return;
    playSfx('paper_open');
    setActiveIndex(idx);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (composerOpen) return;
      const target = e.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        (target instanceof HTMLElement && target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [composerOpen, handlePrev, handleNext]);

  useEffect(() => {
    if (!statusNote) return;
    const timer = window.setTimeout(() => setStatusNote(null), 3400);
    return () => window.clearTimeout(timer);
  }, [statusNote]);

  const resetComposerDraft = () => {
    setPreview(null);
    setComposerError(null);
    setDragActive(false);
    setDraftTitle('');
    setDraftDate('');
    setDraftCaption('');
    setDraftMagnet('#d62839');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleToggleComposer = () => {
    playSfx('ui_click');
    if (composerOpen) {
      setComposerOpen(false);
      setComposerError(null);
    } else {
      setComposerError(null);
      setComposerOpen(true);
    }
  };

  const processSelectedFile = async (file: File) => {
    setComposerError(null);
    setProcessing(true);
    try {
      const result = await pixelizePhotoFile(file);
      setPreview(result);
      playSfx('paper_open');
    } catch (err) {
      setPreview(null);
      setComposerError(
        err instanceof Error ? err.message : '照片转换失败，请换一张 JPG / PNG / WebP 再试'
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    void processSelectedFile(file);
  };

  const handleDropFile = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    void processSelectedFile(file);
  };

  const handleSaveCustomMemory = () => {
    if (!preview || processing) return;
    if (isQuotaFull) {
      setComposerError(
        `最多可保存 ${MAX_CUSTOM_MEMORIES} 张自定义像素回忆，请先删除一张旧回忆后再钉上冰箱。`
      );
      return;
    }

    const record = createCustomMemoryRecord({
      image: preview.dataUrl,
      title: draftTitle,
      date: draftDate,
      caption: draftCaption,
      magnetColor: draftMagnet,
      existingCount: customMemories.length,
    });

    const nextCustom = [...customMemories, record];
    const saved = saveCustomMemories(nextCustom);
    if (!saved.ok) {
      setComposerError(saved.error ?? '保存失败，请稍后再试');
      return;
    }

    setCustomMemories(nextCustom);
    setActiveIndex(FRIDGE_MEMORIES.length + nextCustom.length - 1);
    resetComposerDraft();
    setComposerOpen(false);
    playSfx('ornament_unlock');
    setStatusNote({
      tone: 'emerald',
      text: `已将「${record.title}」钉上冰箱回忆墙（本地持久化保存）`,
    });
  };

  const handleDeleteCurrent = () => {
    if (!current || !current.isCustom) return;
    const deletedTitle = current.title;
    const nextCustom = customMemories.filter((m) => m.id !== current.id);
    const saved = saveCustomMemories(nextCustom);
    if (!saved.ok) {
      setStatusNote({
        tone: 'crimson',
        text: saved.error ?? '删除时写入本地存储失败，请稍后重试',
      });
      return;
    }

    setCustomMemories(nextCustom);
    const nextTotal = FRIDGE_MEMORIES.length + nextCustom.length;
    setActiveIndex((prev) => Math.max(0, Math.min(prev, nextTotal - 1)));
    playSfx('ui_click');
    setStatusNote({
      tone: 'crimson',
      text: `已从冰箱门取下自定义回忆「${deletedTitle}」`,
    });
  };

  const handleDownloadPolaroid = async () => {
    if (!current || exporting) return;
    setExporting(true);
    playSfx('globe_chime');
    try {
      await exportPolaroidPng(current);
      setStatusNote({
        tone: 'emerald',
        text: `已导出拍立得 PNG（${current.title}）`,
      });
    } catch {
      setStatusNote({
        tone: 'crimson',
        text: '导出失败，请右键左侧像素照片另存为 PNG',
      });
    } finally {
      setExporting(false);
    }
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (composerOpen || e.touches.length !== 1) return;
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (composerOpen || !touchStartRef.current) return;
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      if (dx < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  if (!current) return null;

  const rightSlot = (
    <div className="darkroom-topbar-slot">
      <button
        type="button"
        className={`darkroom-upload-trigger${composerOpen ? ' active' : ''}`}
        onClick={handleToggleComposer}
      >
        {composerOpen ? '← 返回观展' : '+ 上传合照转像素'}
      </button>

      <span className="darkroom-topbar-sep" aria-hidden="true" />

      <div className="darkroom-counter" aria-label="回忆计数">
        <span style={{ fontSize: 15, color: '#1ee683', fontWeight: 700 }}>
          {String(safeIndex + 1).padStart(2, '0')}
        </span>
        <span style={{ fontSize: 11, color: '#909cb0' }}>
          / {String(total).padStart(2, '0')}
        </span>
      </div>
    </div>
  );

  return (
    <FullscreenShell
      title="冰箱像素回忆展"
      subtitle="一起开黑、互坑和过节的 16-bit 名场面 · 支持本地照片即时转像素"
      accent="green"
      onClose={onClose}
      rightSlot={rightSlot}
    >
      <style>{`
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
      `}</style>

      <div
        className="darkroom-stage"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {composerOpen ? (
          /* ================= INLINE NOIR DARKROOM COMPOSER ================= */
          <div className="darkroom-layout" aria-label="本地照片转 16-bit 像素拍立得暗房">
            {/* LEFT: Live 16-bit Pixel Preview / File Picker Dropzone */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 14,
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />

              {preview ? (
                <>
                  <figure
                    style={{
                      position: 'relative',
                      margin: 0,
                      padding: 10,
                      background: '#f4f7fb',
                      borderRadius: 0,
                      width: 'min(480px, 100%)',
                      boxShadow: '0 26px 72px rgba(0, 0, 0, 0.85)',
                    }}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        top: -7,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: 14,
                        height: 14,
                        background: draftMagnet,
                        border: '2px solid #07090d',
                        display: 'block',
                        zIndex: 4,
                      }}
                    >
                      <span
                        style={{
                          position: 'absolute',
                          top: 2,
                          left: 2,
                          width: 3,
                          height: 3,
                          background: '#f4f7fb',
                          opacity: 0.85,
                        }}
                      />
                    </span>

                    <div
                      style={{
                        width: '100%',
                        aspectRatio: '4 / 3',
                        background: '#07090d',
                        overflow: 'hidden',
                      }}
                    >
                      <img
                        src={preview.dataUrl}
                        alt="16-bit 像素拍立得预览"
                        className="pixel-art"
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: 'block',
                        }}
                      />
                    </div>
                  </figure>

                  <div
                    style={{
                      width: 'min(480px, 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      paddingTop: 6,
                      borderTop: '1px solid rgba(244, 247, 251, 0.14)',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: 'var(--font-pixel)',
                        fontSize: 10.5,
                        letterSpacing: '0.12em',
                        color: '#1ee683',
                      }}
                    >
                      {preview.logicalWidth}×{preview.logicalHeight} → {preview.outputWidth}×
                      {preview.outputHeight} · ~{preview.approxKb}KB
                    </span>
                    <button
                      type="button"
                      className="darkroom-inline-btn"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={processing}
                    >
                      重选照片
                    </button>
                  </div>
                </>
              ) : (
                <div
                  role="button"
                  tabIndex={0}
                  className={`darkroom-dropzone${dragActive ? ' drag-active' : ''}`}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={handleDropFile}
                  aria-label="选择或拖入合照转换为 16-bit 像素拍立得"
                >
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      border: '2px solid #1ee683',
                      display: 'grid',
                      placeItems: 'center',
                      fontFamily: 'var(--font-pixel)',
                      fontSize: 18,
                      color: '#1ee683',
                    }}
                  >
                    +
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: 16,
                      fontWeight: 700,
                      color: '#f4f7fb',
                      letterSpacing: '0.08em',
                    }}
                  >
                    {processing ? '正在暗房像素化处理…' : '点击选择合照，或拖拽图片到此处'}
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: 12.5,
                      lineHeight: 1.7,
                      color: '#909cb0',
                      maxWidth: 340,
                    }}
                  >
                    支持 JPG / PNG / WebP · 纯浏览器本地 4:3 裁切与 96×72 5-bit
                    有序抖动像素化，照片仅保存在本机，不上传任何服务器。
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT: Noir Darkroom Metadata Form & Save Action */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  fontFamily: 'var(--font-pixel)',
                  fontSize: 11,
                  letterSpacing: '0.14em',
                }}
              >
                <span style={{ color: '#1ee683' }}>DARKROOM // 16-BIT PIXELIZER</span>
                <span style={{ color: isQuotaFull ? '#f23f50' : '#909cb0' }}>
                  CUSTOM {customMemories.length} / {MAX_CUSTOM_MEMORIES}
                </span>
              </div>

              <h3
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-serif)',
                  fontSize: 'clamp(22px, 2.6vw, 28px)',
                  fontWeight: 700,
                  color: '#f4f7fb',
                  letterSpacing: '0.06em',
                }}
              >
                上传合照转复古像素拍立得
              </h3>

              <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center' }}>
                <span style={{ width: 28, height: 2, background: '#1ee683' }} />
                <span style={{ width: 18, height: 2, background: '#d62839' }} />
                <span style={{ flex: 1, height: 1, background: 'rgba(244, 247, 251, 0.14)' }} />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label className="darkroom-field-label" htmlFor="mem-title-input">
                    <span>TITLE · 标题（选填）</span>
                    <span>{draftTitle.length}/32</span>
                  </label>
                  <input
                    id="mem-title-input"
                    type="text"
                    className="darkroom-input"
                    maxLength={32}
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    placeholder="例如：圣诞雪夜合影、冬日火锅局…"
                  />
                </div>

                <div>
                  <label className="darkroom-field-label" htmlFor="mem-date-input">
                    <span>DATE · 日期印章（选填）</span>
                    <span>DEFAULT {formatDefaultMemoryDate()}</span>
                  </label>
                  <input
                    id="mem-date-input"
                    type="text"
                    className="darkroom-input"
                    maxLength={24}
                    value={draftDate}
                    onChange={(e) => setDraftDate(e.target.value)}
                    placeholder="留空自动生成当前时间，如 DEC 25 · 20:00"
                  />
                </div>

                <div>
                  <label className="darkroom-field-label" htmlFor="mem-caption-input">
                    <span>STORY · 回忆配文（选填）</span>
                    <span>{draftCaption.length}/140</span>
                  </label>
                  <textarea
                    id="mem-caption-input"
                    className="darkroom-textarea"
                    maxLength={140}
                    rows={3}
                    value={draftCaption}
                    onChange={(e) => setDraftCaption(e.target.value)}
                    placeholder="写下一句想钉在冰箱门上的冬夜故事…"
                  />
                </div>

                <div>
                  <div className="darkroom-field-label">
                    <span>MAGNET · 磁铁颜色</span>
                  </div>
                  <div className="darkroom-magnet-row" role="radiogroup" aria-label="磁铁颜色">
                    {MAGNET_PRESET_COLORS.map((opt) => {
                      const selected = draftMagnet === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          className={`darkroom-magnet-btn${selected ? ' selected' : ''}`}
                          onClick={() => {
                            playSfx('ui_click');
                            setDraftMagnet(opt.value);
                          }}
                        >
                          <span
                            aria-hidden="true"
                            style={{
                              width: 10,
                              height: 10,
                              background: opt.value,
                              border: '1.5px solid #07090d',
                              boxShadow: '0 0 0 1px rgba(244, 247, 251, 0.35)',
                              display: 'inline-block',
                            }}
                          />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {(composerError || isQuotaFull) && (
                <div
                  role="alert"
                  style={{
                    borderLeft: '3px solid #d62839',
                    paddingLeft: 12,
                    color: '#f23f50',
                    fontSize: 12.5,
                    fontWeight: 700,
                    lineHeight: 1.6,
                  }}
                >
                  {composerError ??
                    `冰箱门已钉满 ${MAX_CUSTOM_MEMORIES} 张自定义回忆，请先返回删除一张旧照片后再添加。`}
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 10,
                  paddingTop: 10,
                  borderTop: '1px solid rgba(244, 247, 251, 0.14)',
                }}
              >
                <button
                  type="button"
                  className="px-btn emerald"
                  onClick={handleSaveCustomMemory}
                  disabled={!preview || processing || isQuotaFull}
                  style={{
                    flex: '1 1 180px',
                    padding: '10px 20px',
                    opacity: !preview || processing || isQuotaFull ? 0.45 : 1,
                    cursor: !preview || processing || isQuotaFull ? 'not-allowed' : 'pointer',
                  }}
                >
                  钉上冰箱
                </button>
                <button
                  type="button"
                  className="px-btn ghost"
                  onClick={() => {
                    playSfx('ui_click');
                    setComposerOpen(false);
                    setComposerError(null);
                  }}
                  style={{ padding: '10px 18px' }}
                >
                  取消
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* ================= DARKROOM EXHIBITION VIEW ================= */
          <div className="darkroom-layout">
            {/* LEFT / CENTER: Darkroom Artwork Flanked by Minimalist Arrows */}
            <div className="darkroom-art-rail">
              <button
                type="button"
                className="darkroom-arrow"
                onClick={handlePrev}
                aria-label="上一张像素回忆"
              >
                ←
              </button>

              <figure
                key={current.id}
                style={{
                  position: 'relative',
                  margin: 0,
                  padding: 10,
                  background: '#f4f7fb',
                  borderRadius: 0,
                  width: current.isCustom
                    ? 'min(470px, 64vh, 70vw)'
                    : 'min(420px, 56vh, 66vw)',
                  maxWidth: '100%',
                  boxShadow: '0 26px 72px rgba(0, 0, 0, 0.85)',
                }}
              >
                {/* Tiny Square Pixel Magnet Dot Pinned at Top Center */}
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    top: -7,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 14,
                    height: 14,
                    background: current.magnetColor,
                    border: '2px solid #07090d',
                    display: 'block',
                    zIndex: 4,
                  }}
                >
                  <span
                    style={{
                      position: 'absolute',
                      top: 2,
                      left: 2,
                      width: 3,
                      height: 3,
                      background: '#f4f7fb',
                      opacity: 0.85,
                    }}
                  />
                </span>

                {/* Crisp 1:1 (built-in) or 4:3 (custom) 16-bit Pixel Artwork */}
                <div
                  style={{
                    width: '100%',
                    aspectRatio: current.isCustom ? '4 / 3' : '1 / 1',
                    background: '#07090d',
                    overflow: 'hidden',
                  }}
                >
                  <img
                    src={current.image}
                    alt={current.title}
                    className="pixel-art"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block',
                    }}
                  />
                </div>
              </figure>

              <button
                type="button"
                className="darkroom-arrow"
                onClick={handleNext}
                aria-label="下一张像素回忆"
              >
                →
              </button>
            </div>

            {/* RIGHT / BELOW: Minimalist Editorial Metadata, Caption & Selector Strip */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Date & Tag Line */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 12,
                  fontFamily: 'var(--font-pixel)',
                  fontSize: 11,
                  letterSpacing: '0.14em',
                }}
              >
                <span style={{ color: '#1ee683' }}>{current.date}</span>
                <span style={{ color: 'rgba(244, 247, 251, 0.28)' }}>//</span>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    color: current.isCustom ? '#1ee683' : '#f23f50',
                    fontFamily: 'var(--font-serif)',
                    fontWeight: 700,
                    fontSize: 12.5,
                    letterSpacing: '0.08em',
                  }}
                >
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      background: current.isCustom ? '#1ee683' : '#d62839',
                      display: 'inline-block',
                    }}
                  />
                  {current.tag}
                </span>
              </div>

              {/* Bold Snow-White Exhibition Title */}
              <h3
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-serif)',
                  fontSize: 'clamp(24px, 3vw, 32px)',
                  fontWeight: 700,
                  lineHeight: 1.3,
                  color: '#f4f7fb',
                  letterSpacing: '0.06em',
                }}
              >
                {current.title}
              </h3>

              {/* Razor-Sharp Crimson / Pine Accent Rule */}
              <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center' }}>
                <span style={{ width: 32, height: 2, background: '#d62839' }} />
                <span style={{ width: 20, height: 2, background: '#1ee683' }} />
                <span style={{ flex: 1, height: 1, background: 'rgba(244, 247, 251, 0.14)' }} />
              </div>

              {/* Airy Serif Exhibition Caption */}
              <p
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-serif)',
                  fontSize: 15.5,
                  lineHeight: 1.95,
                  color: 'rgba(244, 247, 251, 0.84)',
                  letterSpacing: '0.02em',
                }}
              >
                {current.caption}
              </p>

              {/* Polaroid Export & Custom Delete Action Row */}
              <div className="darkroom-action-row">
                <button
                  type="button"
                  className="darkroom-inline-btn"
                  onClick={() => void handleDownloadPolaroid()}
                  disabled={exporting}
                >
                  {exporting ? '生成中…' : '下载拍立得 PNG'}
                </button>

                {current.isCustom && (
                  <button
                    type="button"
                    className="darkroom-inline-btn danger"
                    onClick={handleDeleteCurrent}
                  >
                    删除此张
                  </button>
                )}
              </div>

              {statusNote && (
                <div
                  role="status"
                  style={{
                    borderLeft: `3px solid ${statusNote.tone === 'emerald' ? '#1ee683' : '#d62839'}`,
                    paddingLeft: 12,
                    color: statusNote.tone === 'emerald' ? '#1ee683' : '#f23f50',
                    fontSize: 12.5,
                    fontWeight: 700,
                    lineHeight: 1.6,
                  }}
                >
                  {statusNote.text}
                </div>
              )}

              {/* Horizontal Numbered Selector Strip */}
              <div
                role="tablist"
                aria-label="选择像素回忆编号"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '6px 18px',
                  paddingTop: 10,
                  borderTop: '1px solid rgba(244, 247, 251, 0.14)',
                }}
              >
                {allMemories.map((mem, idx) => {
                  const selected = idx === safeIndex;
                  return (
                    <button
                      key={mem.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      title={mem.title}
                      className="darkroom-num-btn"
                      onClick={() => handleSelect(idx)}
                      style={{
                        color: selected ? '#1ee683' : 'rgba(244, 247, 251, 0.42)',
                        borderTopColor: selected ? '#1ee683' : 'transparent',
                        fontWeight: selected ? 700 : 400,
                      }}
                    >
                      {String(idx + 1).padStart(2, '0')}
                      {mem.isCustom && (
                        <span className="darkroom-custom-pip" aria-label="自定义照片" />
                      )}
                    </button>
                  );
                })}

                <span
                  style={{
                    marginLeft: 'auto',
                    fontFamily: 'var(--font-pixel)',
                    fontSize: 10,
                    letterSpacing: '0.12em',
                    color: '#909cb0',
                  }}
                >
                  ← / → 滑动切换
                </span>
              </div>

              {/* Tiny Collapsible Hint: CLI pixelize_photo.py alongside Instant Browser Uploader */}
              <div
                style={{
                  borderTop: '1px solid rgba(244, 247, 251, 0.12)',
                  paddingTop: 12,
                }}
              >
                <button
                  type="button"
                  aria-expanded={tipOpen}
                  onClick={() => {
                    playSfx('ui_click');
                    setTipOpen((prev) => !prev);
                  }}
                  style={{
                    width: '100%',
                    background: 'transparent',
                    border: 'none',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    color: '#909cb0',
                    fontFamily: 'var(--font-serif)',
                    fontSize: 12,
                    letterSpacing: '0.04em',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span>
                    也可点击右上角直接转像素，或使用脚本{' '}
                    <code
                      style={{ color: '#f4f7fb', fontFamily: 'ui-monospace, Menlo, monospace' }}
                    >
                      scripts/pixelize_photo.py
                    </code>
                  </span>
                  <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 10, color: '#1ee683' }}>
                    {tipOpen ? 'HIDE ▲' : 'CLI ▼'}
                  </span>
                </button>

                {tipOpen && (
                  <div
                    style={{
                      marginTop: 12,
                      paddingLeft: 12,
                      borderLeft: '2px solid #146641',
                      fontSize: 12,
                      lineHeight: 1.75,
                      color: '#909cb0',
                    }}
                  >
                    <div>1. 想把照片永久打包进仓库，可在项目根目录运行像素化脚本：</div>
                    <pre
                      style={{
                        margin: '6px 0 8px',
                        padding: '8px 10px',
                        background: '#10141c',
                        borderLeft: '2px solid #1ee683',
                        color: '#1ee683',
                        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                        fontSize: 11.5,
                        overflowX: 'auto',
                        userSelect: 'text',
                        WebkitUserSelect: 'text',
                      }}
                    >
                      python3 scripts/pixelize_photo.py photo.jpg public/assets/v3/mem_custom.png
                    </pre>
                    <div>
                      2. 在 <code style={{ color: '#f4f7fb' }}>src/data/friends.ts</code> 的{' '}
                      <code style={{ color: '#f4f7fb' }}>FRIDGE_MEMORIES</code> 中更新{' '}
                      <code style={{ color: '#1ee683' }}>image</code>、标题与文案即可。
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </FullscreenShell>
  );
};

import React from 'react';
import type { SnowmanOutfit } from '../types';
import { assetUrl } from '../utils/assetUrl';

interface PixelSnowmanProps {
  outfit: SnowmanOutfit;
  className?: string;
  size?: number | string;
}

/**
 * Unified v3 16-bit Snowman:
 * Uses our authentic 16-bit shaded `/assets/v3/snowman_base.png` (37x56 logical pixels)
 * underneath crisp pixel-locked SVG accessory layers (same 16-bit pixel grid & `#0e121c` outline!).
 */
export const PixelSnowman: React.FC<PixelSnowmanProps> = ({
  outfit,
  className = '',
  size = '100%',
}) => {
  const scarfPalette: Record<
    SnowmanOutfit['scarf'],
    { main: string; stripe: string; dark: string }
  > = {
    none: { main: 'transparent', stripe: 'transparent', dark: 'transparent' },
    red_stripe: { main: '#d62839', stripe: '#f4f7fb', dark: '#7a121e' },
    emerald_dragon: { main: '#1ee683', stripe: '#0b1812', dark: '#107847' },
    gold_knit: { main: '#146641', stripe: '#d62839', dark: '#0b3823' },
    ice_blue: { main: '#7cc6f5', stripe: '#f4f7fb', dark: '#2d6894' },
    valorant_pink: { main: '#ff4655', stripe: '#10141c', dark: '#941a26' },
  };

  const sc = scarfPalette[outfit.scarf];

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        width: size,
        aspectRatio: '46 / 62',
        display: 'inline-block',
      }}
    >
      {/* Authentic 16-bit shaded 3-tier snowman sprite anchored cleanly */}
      <img
        src={assetUrl('assets/v3/snowman_base.png')}
        alt="雪人"
        className="pixel-art"
        style={{
          position: 'absolute',
          left: '11%',
          bottom: '0%',
          width: '78%',
          height: '87%',
          objectFit: 'contain',
          pointerEvents: 'none',
          display: 'block',
        }}
      />

      {/* Exact pixel-grid-aligned 16-bit outfit overlays (46x62 logical grid) */}
      <svg
        viewBox="0 0 46 62"
        width="100%"
        height="100%"
        className="pixel-art"
        shapeRendering="crispEdges"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          position: 'absolute',
          inset: 0,
          display: 'block',
          overflow: 'visible',
          pointerEvents: 'none',
        }}
      >
        {/* ===== ARMS (placed at mid-snowball sides y=30..34) ===== */}
        {outfit.arms === 'twigs' && (
          <g>
            {/* Left twig */}
            <rect x="6" y="30" width="7" height="2" fill="#0e121c" />
            <rect x="7" y="30" width="6" height="1" fill="#63402a" />
            <rect x="3" y="28" width="4" height="2" fill="#0e121c" />
            <rect x="4" y="28" width="3" height="1" fill="#63402a" />
            <rect x="4" y="26" width="2" height="3" fill="#0e121c" />
            {/* Right twig */}
            <rect x="33" y="30" width="7" height="2" fill="#0e121c" />
            <rect x="33" y="30" width="6" height="1" fill="#63402a" />
            <rect x="39" y="28" width="4" height="2" fill="#0e121c" />
            <rect x="39" y="28" width="3" height="1" fill="#63402a" />
            <rect x="40" y="26" width="2" height="3" fill="#0e121c" />
          </g>
        )}
        {outfit.arms === 'mittens' && (
          <g>
            <rect x="6" y="31" width="7" height="2" fill="#0e121c" />
            <rect x="2" y="28" width="6" height="6" fill="#0e121c" />
            <rect x="3" y="29" width="4" height="4" fill="#d62839" />
            <rect x="6" y="30" width="2" height="2" fill="#f4f7fb" />

            <rect x="33" y="31" width="7" height="2" fill="#0e121c" />
            <rect x="38" y="28" width="6" height="6" fill="#0e121c" />
            <rect x="39" y="29" width="4" height="4" fill="#d62839" />
            <rect x="38" y="30" width="2" height="2" fill="#f4f7fb" />
          </g>
        )}
        {outfit.arms === 'broom' && (
          <g>
            <rect x="6" y="31" width="7" height="2" fill="#0e121c" />
            <rect x="33" y="31" width="9" height="2" fill="#0e121c" />
            {/* Crisp retro pine broom */}
            <rect x="40" y="18" width="3" height="40" fill="#0e121c" />
            <rect x="41" y="19" width="1" height="38" fill="#825638" />
            <rect x="37" y="13" width="9" height="6" fill="#0e121c" />
            <rect x="38" y="14" width="7" height="4" fill="#146641" />
            <rect x="39" y="14" width="5" height="2" fill="#1ee683" />
            <rect x="38" y="18" width="7" height="1" fill="#d62839" />
          </g>
        )}
        {outfit.arms === 'wand' && (
          <g>
            <rect x="6" y="31" width="7" height="2" fill="#0e121c" />
            <rect x="33" y="31" width="8" height="2" fill="#0e121c" />
            {/* Crimson/White candy cane staff */}
            <rect x="40" y="20" width="3" height="18" fill="#0e121c" />
            <rect x="41" y="21" width="1" height="16" fill="#f4f7fb" />
            <rect x="41" y="23" width="1" height="2" fill="#d62839" />
            <rect x="41" y="27" width="1" height="2" fill="#d62839" />
            <rect x="41" y="31" width="1" height="2" fill="#d62839" />
            <rect x="39" y="17" width="5" height="5" fill="#0e121c" />
            <rect x="40" y="18" width="3" height="3" fill="#f4f7fb" />
            <rect x="41" y="19" width="1" height="1" fill="#1ee683" />
          </g>
        )}

        {/* ===== EYES (Head center y=16..20, x=17..29) ===== */}
        {outfit.eyes === 'coal' && (
          <g>
            <rect x="19" y="16" width="2" height="2" fill="#0e121c" />
            <rect x="25" y="16" width="2" height="2" fill="#0e121c" />
            <rect x="19" y="16" width="1" height="1" fill="#f4f7fb" />
            <rect x="25" y="16" width="1" height="1" fill="#f4f7fb" />
          </g>
        )}
        {outfit.eyes === 'happy' && (
          <g>
            <rect x="18" y="17" width="3" height="1" fill="#0e121c" />
            <rect x="19" y="16" width="1" height="1" fill="#0e121c" />
            <rect x="25" y="17" width="3" height="1" fill="#0e121c" />
            <rect x="26" y="16" width="1" height="1" fill="#0e121c" />
          </g>
        )}
        {outfit.eyes === 'side_eye' && (
          <g>
            {/* Playful side-eye pixel expression */}
            <rect x="18" y="15" width="4" height="4" fill="#0e121c" />
            <rect x="19" y="16" width="1" height="2" fill="#f4f7fb" />
            <rect x="24" y="15" width="4" height="4" fill="#0e121c" />
            <rect x="25" y="16" width="1" height="2" fill="#f4f7fb" />
          </g>
        )}
        {outfit.eyes === 'sunglasses' && (
          <g>
            <rect x="16" y="15" width="14" height="2" fill="#0e121c" />
            <rect x="17" y="15" width="5" height="4" fill="#0e121c" />
            <rect x="24" y="15" width="5" height="4" fill="#0e121c" />
            <rect x="18" y="16" width="2" height="1" fill="#1ee683" />
            <rect x="25" y="16" width="2" height="1" fill="#1ee683" />
          </g>
        )}
        {outfit.eyes === 'starry' && (
          <g>
            <rect x="19" y="15" width="2" height="3" fill="#0e121c" />
            <rect x="19" y="16" width="1" height="1" fill="#d62839" />
            <rect x="25" y="15" width="2" height="3" fill="#0e121c" />
            <rect x="25" y="16" width="1" height="1" fill="#1ee683" />
          </g>
        )}

        {/* Crisp minimal pixel smile */}
        <rect x="20" y="21" width="1" height="1" fill="#0e121c" />
        <rect x="21" y="22" width="4" height="1" fill="#0e121c" />
        <rect x="25" y="21" width="1" height="1" fill="#0e121c" />

        {/* ===== NOSE ===== */}
        {outfit.nose === 'carrot' && (
          <g>
            <rect x="22" y="18" width="6" height="3" fill="#0e121c" />
            <rect x="23" y="19" width="4" height="1" fill="#f25c24" />
            <rect x="27" y="19" width="2" height="1" fill="#d62839" />
          </g>
        )}
        {outfit.nose === 'button' && (
          <g>
            <rect x="21" y="18" width="4" height="3" fill="#0e121c" />
            <rect x="22" y="19" width="2" height="1" fill="#d62839" />
          </g>
        )}
        {outfit.nose === 'pinecone' && (
          <g>
            <rect x="21" y="18" width="4" height="3" fill="#0e121c" />
            <rect x="22" y="19" width="2" height="1" fill="#146641" />
          </g>
        )}
        {outfit.nose === 'chili' && (
          <g>
            <rect x="22" y="18" width="7" height="2" fill="#0e121c" />
            <rect x="23" y="19" width="5" height="1" fill="#f23f50" />
            <rect x="22" y="19" width="1" height="1" fill="#1ee683" />
          </g>
        )}

        {/* ===== SCARF (Neck line y=24..27) ===== */}
        {outfit.scarf !== 'none' && (
          <g>
            <rect x="15" y="23" width="16" height="5" fill="#0e121c" />
            <rect x="16" y="24" width="14" height="3" fill={sc.main} />
            <rect x="18" y="24" width="2" height="3" fill={sc.stripe} />
            <rect x="23" y="24" width="2" height="3" fill={sc.stripe} />
            <rect x="27" y="24" width="2" height="3" fill={sc.stripe} />
            <rect x="16" y="26" width="14" height="1" fill={sc.dark} />
            {/* Hanging scarf tail */}
            <rect x="25" y="27" width="6" height="8" fill="#0e121c" />
            <rect x="26" y="27" width="4" height="7" fill={sc.main} />
            <rect x="26" y="29" width="4" height="1" fill={sc.stripe} />
            <rect x="26" y="32" width="4" height="1" fill={sc.stripe} />
            <rect x="26" y="34" width="1" height="2" fill={sc.stripe} />
            <rect x="29" y="34" width="1" height="2" fill={sc.stripe} />
          </g>
        )}

        {/* ===== ACCESSORIES ===== */}
        {outfit.accessory === 'buttons' && (
          <g>
            <rect x="22" y="31" width="2" height="2" fill="#0e121c" />
            <rect x="22" y="37" width="2" height="2" fill="#0e121c" />
            <rect x="22" y="45" width="2" height="2" fill="#0e121c" />
          </g>
        )}
        {outfit.accessory === 'bowtie' && (
          <g>
            <rect x="19" y="28" width="8" height="4" fill="#0e121c" />
            <rect x="20" y="29" width="2" height="2" fill="#d62839" />
            <rect x="24" y="29" width="2" height="2" fill="#d62839" />
            <rect x="22" y="29" width="2" height="2" fill="#f4f7fb" />
          </g>
        )}
        {outfit.accessory === 'medal' && (
          <g>
            <rect x="20" y="29" width="6" height="7" fill="#0e121c" />
            <rect x="21" y="30" width="4" height="2" fill="#d62839" />
            <rect x="21" y="32" width="4" height="3" fill="#1ee683" />
            <rect x="22" y="33" width="2" height="1" fill="#f4f7fb" />
          </g>
        )}
        {outfit.accessory === 'headset' && (
          <g>
            <rect x="14" y="10" width="18" height="2" fill="#0e121c" />
            <rect x="13" y="14" width="4" height="6" fill="#0e121c" />
            <rect x="14" y="15" width="2" height="4" fill="#1ee683" />
            <rect x="29" y="14" width="4" height="6" fill="#0e121c" />
            <rect x="30" y="15" width="2" height="4" fill="#ff4655" />
          </g>
        )}

        {/* ===== HATS (Head crown y=3..12) ===== */}
        {outfit.hat === 'santa' && (
          <g>
            <rect x="15" y="9" width="16" height="4" fill="#0e121c" />
            <rect x="16" y="10" width="14" height="2" fill="#f4f7fb" />
            <rect x="17" y="4" width="12" height="6" fill="#0e121c" />
            <rect x="18" y="5" width="10" height="5" fill="#d62839" />
            <rect x="26" y="6" width="5" height="4" fill="#0e121c" />
            <rect x="27" y="7" width="3" height="2" fill="#d62839" />
            <rect x="29" y="8" width="4" height="4" fill="#0e121c" />
            <rect x="30" y="9" width="2" height="2" fill="#f4f7fb" />
          </g>
        )}
        {outfit.hat === 'tophat' && (
          <g>
            <rect x="13" y="9" width="20" height="3" fill="#0e121c" />
            <rect x="17" y="2" width="12" height="8" fill="#0e121c" />
            <rect x="18" y="3" width="10" height="5" fill="#1d2433" />
            <rect x="18" y="8" width="10" height="2" fill="#d62839" />
            <rect x="19" y="4" width="2" height="4" fill="#3a455e" />
          </g>
        )}
        {outfit.hat === 'beanie' && (
          <g>
            <rect x="15" y="9" width="16" height="4" fill="#0e121c" />
            <rect x="16" y="10" width="14" height="2" fill="#f4f7fb" />
            <rect x="17" y="5" width="12" height="5" fill="#0e121c" />
            <rect x="18" y="6" width="10" height="4" fill="#146641" />
            <rect x="20" y="6" width="2" height="4" fill="#d62839" />
            <rect x="24" y="6" width="2" height="4" fill="#d62839" />
            <rect x="20" y="2" width="6" height="4" fill="#0e121c" />
            <rect x="21" y="3" width="4" height="2" fill="#f4f7fb" />
          </g>
        )}
        {outfit.hat === 'dragon_cap' && (
          <g>
            {/* Festive Emerald & Midnight Knit Cap */}
            <rect x="15" y="9" width="16" height="4" fill="#0e121c" />
            <rect x="17" y="5" width="12" height="5" fill="#0e121c" />
            <rect x="18" y="6" width="10" height="4" fill="#141e1a" />
            <rect x="20" y="7" width="6" height="3" fill="#1ee683" />
            <rect x="22" y="8" width="2" height="1" fill="#07090d" />
            <rect x="20" y="2" width="6" height="4" fill="#0e121c" />
            <rect x="21" y="3" width="4" height="2" fill="#1ee683" />
          </g>
        )}
        {outfit.hat === 'crown' && (
          <g>
            <rect x="16" y="4" width="14" height="7" fill="#0e121c" />
            <rect x="17" y="5" width="2" height="5" fill="#f4f7fb" />
            <rect x="22" y="4" width="2" height="6" fill="#f4f7fb" />
            <rect x="27" y="5" width="2" height="5" fill="#f4f7fb" />
            <rect x="17" y="8" width="12" height="2" fill="#d62839" />
            <rect x="22" y="8" width="2" height="2" fill="#1ee683" />
          </g>
        )}
      </svg>
    </div>
  );
};

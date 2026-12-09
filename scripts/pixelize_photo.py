#!/usr/bin/env python3
"""
圣诞雪夜长卷 · 好友照片像素水彩转换工具 (Photo Pixelizer CLI)
==============================================================

将真实好友合照或生活照一键转换为「柔和暖色调水彩像素风」正方形拍立得素材，
可直接放入 `public/assets/` 并在 `src/data/friends.ts` 的 `FRIDGE_MEMORIES` 中引用！

前置依赖：
    pip install pillow

基本用法：
    python3 scripts/pixelize_photo.py my_photo.jpg public/assets/mem_custom.jpg

常用参数示例：
    # 1. 标准 96x96 像素格、32 色调色板、暖冬色调（默认，推荐）
    python3 scripts/pixelize_photo.py photo.png public/assets/mem_friends.jpg

    # 2. 更复古粗颗粒像素风（64x64 像素格 + 24 色）
    python3 scripts/pixelize_photo.py photo.jpg public/assets/mem_retro.jpg --pixels 64 --colors 24

    # 3. 保留原图长宽比（不裁剪成正方形）并微调暖度
    python3 scripts/pixelize_photo.py wide_photo.jpg public/assets/mem_wide.jpg --no-square --warmth 1.12

    # 4. 开启复古抖动网点效果
    python3 scripts/pixelize_photo.py photo.jpg public/assets/mem_dither.jpg --dither

替换到冰箱回忆墙步骤：
    1. 运行本脚本，将转换后的照片保存到 `public/assets/mem_custom.jpg`
    2. 打开 `src/data/friends.ts`，在 `FRIDGE_MEMORIES` 数组中新增或修改条目：
       {
         id: 'mem_custom',
         image: '/assets/mem_custom.jpg',
         title: '我们的圣诞合影',
         date: 'DEC 25 · 20:00',
         tag: '好友纪念',
         caption: '写下这段回忆的故事吧！',
         tilt: -3,
         magnetColor: '#e05a47',
       }
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from PIL import Image, ImageEnhance, ImageOps


def apply_warm_watercolor_tone(img: Image.Image, warmth: float) -> Image.Image:
    """为图像叠加柔和的圣诞暖冬水彩质感（温和暖色偏 + 轻度饱和与对比微调）。"""
    if warmth <= 0:
        return img

    # 轻度色彩饱和与明暗对比提升，保留水彩绘本的通透感
    sat_factor = 1.0 + (warmth - 1.0) * 1.15
    contrast_factor = 1.0 + (warmth - 1.0) * 0.45
    img = ImageEnhance.Color(img).enhance(max(0.2, sat_factor))
    img = ImageEnhance.Contrast(img).enhance(max(0.5, contrast_factor))

    # 仅在 warmth != 1.0 时进行暖色通道偏移（偏金琥珀暖光）
    if abs(warmth - 1.0) > 1e-4:
        r, g, b = img.split()
        delta = warmth - 1.0
        r_scale = max(0.5, 1.0 + delta * 0.65)
        g_scale = max(0.5, 1.0 + delta * 0.18)
        b_scale = max(0.5, 1.0 - delta * 0.55)

        r = r.point(lambda v: min(255, max(0, int(v * r_scale))))
        g = g.point(lambda v: min(255, max(0, int(v * g_scale))))
        b = b.point(lambda v: min(255, max(0, int(v * b_scale))))
        img = Image.merge("RGB", (r, g, b))

    return img


def center_crop_square(img: Image.Image) -> Image.Image:
    """以图像中心为基准裁剪为 1:1 正方形。"""
    width, height = img.size
    side = min(width, height)
    left = (width - side) // 2
    top = (height - side) // 2
    return img.crop((left, top, left + side, top + side))


def pixelize_image(
    input_path: Path,
    output_path: Path,
    pixels: int = 96,
    colors: int = 32,
    warmth: float = 1.08,
    square: bool = True,
    output_size: int = 640,
    dither: bool = False,
) -> tuple[int, int]:
    """执行像素化 + 自适应色板量化 + 暖色调润色 + 最近邻高清放大。"""
    if pixels < 8 or pixels > 512:
        raise ValueError("--pixels 建议设置在 8 ~ 512 之间")
    if colors < 2 or colors > 256:
        raise ValueError("--colors 必须设置在 2 ~ 256 之间")
    if output_size < pixels:
        raise ValueError("--output-size 不能小于 --pixels")

    with Image.open(input_path) as raw:
        # 自动纠正手机拍摄的 EXIF 旋转方向
        img = ImageOps.exif_transpose(raw)

        # 若带透明通道则铺上暖羊皮纸底色，再统一转为 RGB
        if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
            rgba = img.convert("RGBA")
            bg = Image.new("RGBA", rgba.size, (247, 236, 217, 255))
            img = Image.alpha_composite(bg, rgba).convert("RGB")
        else:
            img = img.convert("RGB")

        if square:
            img = center_crop_square(img)
            small_size = (pixels, pixels)
            final_size = (output_size, output_size)
        else:
            w, h = img.size
            if w >= h:
                small_w = pixels
                small_h = max(1, round(h * pixels / w))
                final_w = output_size
                final_h = max(1, round(small_h * output_size / small_w))
            else:
                small_h = pixels
                small_w = max(1, round(w * pixels / h))
                final_h = output_size
                final_w = max(1, round(small_w * output_size / small_h))
            small_size = (small_w, small_h)
            final_size = (final_w, final_h)

        # 1. 暖冬水彩调色
        img = apply_warm_watercolor_tone(img, warmth)

        # 2. 缩放到目标像素网格
        small = img.resize(small_size, resample=Image.Resampling.LANCZOS)

        # 3. 自适应调色板量化（形成干净的像素色块）
        dither_mode = Image.Dither.FLOYDSTEINBERG if dither else Image.Dither.NONE
        quantized = small.quantize(
            colors=colors,
            method=Image.Quantize.MEDIANCUT,
            dither=dither_mode,
        ).convert("RGB")

        # 4. 使用 NEAREST 最近邻放大到高清尺寸，保留利落像素边缘
        pixel_art = quantized.resize(final_size, resample=Image.Resampling.NEAREST)

        output_path.parent.mkdir(parents=True, exist_ok=True)
        suffix = output_path.suffix.lower()
        if suffix in (".jpg", ".jpeg"):
            # subsampling=0 避免色度抽样造成像素块边缘发糊
            pixel_art.save(output_path, format="JPEG", quality=95, subsampling=0)
        elif suffix == ".webp":
            pixel_art.save(output_path, format="WEBP", quality=95, lossless=True)
        else:
            pixel_art.save(output_path)

        return final_size


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="将真实照片转换为圣诞雪夜长卷风格的暖色调像素水彩拍立得照片。",
        formatter_class=argparse.ArgumentDefaultsHelpFormatter,
    )
    parser.add_argument("input_image", type=Path, help="原始照片路径（支持 jpg/png/webp 等）")
    parser.add_argument(
        "output_image",
        type=Path,
        help="输出像素照片路径（推荐保存至 public/assets/mem_*.jpg）",
    )
    parser.add_argument(
        "--pixels",
        type=int,
        default=96,
        help="像素网格分辨率（正方形模式下为 N×N，越小颗粒越粗）",
    )
    parser.add_argument(
        "--colors",
        type=int,
        default=32,
        help="自适应调色板颜色数量（2~256）",
    )
    parser.add_argument(
        "--warmth",
        type=float,
        default=1.08,
        help="暖冬水彩增暖系数（1.0 为原色，推荐 1.05~1.15）",
    )
    parser.add_argument(
        "--no-square",
        action="store_true",
        help="禁用居中正方形裁剪，保留原图长宽比",
    )
    parser.add_argument(
        "--output-size",
        type=int,
        default=640,
        help="最终最近邻放大输出尺寸（正方形模式下为 640×640）",
    )
    parser.add_argument(
        "--dither",
        action="store_true",
        help="开启 Floyd-Steinberg 复古抖动网点（默认关闭以保持水彩色块干净）",
    )
    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)

    if not args.input_image.is_file():
        print(f"错误：找不到输入图片：{args.input_image}", file=sys.stderr)
        return 1

    try:
        final_w, final_h = pixelize_image(
            input_path=args.input_image,
            output_path=args.output_image,
            pixels=args.pixels,
            colors=args.colors,
            warmth=args.warmth,
            square=not args.no_square,
            output_size=args.output_size,
            dither=args.dither,
        )
    except Exception as exc:
        print(f"处理失败：{exc}", file=sys.stderr)
        return 1

    print(
        f"✨ 转换完成！{args.input_image} -> {args.output_image} "
        f"({final_w}×{final_h}, 像素格={args.pixels}, 色数={args.colors}, 暖度={args.warmth})"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

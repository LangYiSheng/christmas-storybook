# 🎄 圣诞雪夜长卷 · Christmas Storybook (v3 16-Bit Retro Edition)

一幅送给兄弟与朋友们的**纯前端、零后端、锐利复古 16-Bit 像素风**横向连贯圣诞互动绘本网页。

- **在线体验（GitHub Pages）**：https://langyisheng.github.io/christmas-storybook/
  - 邓嘉欣（刀剑笑 / 踌躇暹罗猫）专属入口：https://langyisheng.github.io/christmas-storybook/?to=%E5%88%80%E5%89%91%E7%AC%91
  - 宋一诺（很一bamn / 绿龙忠粉）专属入口：https://langyisheng.github.io/christmas-storybook/?to=%E5%BE%88%E4%B8%80%E8%88%AC

## 六幕连贯场景与全屏玩法

从纯黑夜幕降雪、积雪成坡的寂静冬夜出发，隐藏滚动条，用滚轮、触摸滑动或方向键无缝向右穿行整栋 `2122 × 270` 逻辑像素剖面长卷（刷新页面自动回到上次滑动的位置）：

1. **序幕 · 初雪降临**：纯黑冬夜飘落 16-Bit 像素雪花，落地有机堆积成坡并自动衔接至第一幕雪地与暖炭卵石地基。
2. **第一幕 · 室外雪地**：路灯抖雪、红信箱（全屏杂志风一人一封定制信）、永久保留换装的大雪人（全屏换装工坊）、雪人脚边雪球堆（30 秒全屏打雪仗）。
3. **第二幕 · 温暖客厅**：壁炉添柴、可自由划开雾气作画的结霜雪窗、撸**踌躇暹罗猫（刀剑笑）**与**灵魂斜眼小白狗（很一bamn）**、复古留声机切换 Web Audio 空间音乐、以及挂满 7 枚 16-Bit 像素挂饰的大圣诞树收集墙。
4. **第三幕 · 香气厨房**：柴火烤炉（全屏姜饼人烘焙坊，含烤糊黑炭隐藏彩蛋）、热可可丢棉花糖、贴满像素拍立得的纯白复古冰箱回忆墙（全屏暗房展厅）。
5. **第四幕 · 圣诞电竞房**：瓦学弟 & CS2 双屏（全屏圣诞像素练枪 Aim Lab）、爆能器拆包彩蛋、**Team Spirit 绿龙队旗**（点亮全屋荧光绿应援灯效）、搞笑桌边闪光弹（全屏白屏整活），以及 **Minecraft / 鹅鸭杀 / R.E.P.O. / PEAK** 互动彩蛋。
6. **第五幕 · 阁楼书房与观星阳台**：摇晃圣诞水晶球、黄铜望远镜（45 秒全屏烟囱空投）、烟花箱连发 16-Bit 圣诞烟花与专属夜空祝福、以及一键导出 `800×1040` 黑白红绿典藏纪念明信片 PNG。

## 本地运行与构建

```bash
npm install
npm run dev
```

构建纯静态产物（输出至 `dist/`）：

```bash
npm run build
```

## 给任意朋友定制专属链接（零后端）

- 在线点击页面右上角「写信」或阳台右下角「定制好友链接」，填写称呼、正文、签名与夜空烟花祝福即可生成纯前端 `?card=...` 专属分享链接。
- 如需修改内置好友默认信件或台词，编辑 `src/data/friends.ts`。

## 把真实好友合照转成像素拍立得贴上冰箱

```bash
python3 scripts/pixelize_photo.py your_photo.jpg public/assets/v3/mem_custom.png --pixels 96 --colors 32
```

随后在 `src/data/friends.ts` 的 `FRIDGE_MEMORIES` 中添加或替换对应条目即可。

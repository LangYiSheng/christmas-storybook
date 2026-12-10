import type { FriendLetter, OrnamentMeta, PolaroidMemory, SnowmanOutfit } from '../types';
import { assetUrl } from '../utils/assetUrl';

export const DEFAULT_SNOWMAN_OUTFIT: SnowmanOutfit = {
  hat: 'beanie',
  scarf: 'red_stripe',
  nose: 'carrot',
  eyes: 'coal',
  arms: 'twigs',
  accessory: 'buttons',
};

export const ORNAMENTS: OrnamentMeta[] = [
  {
    id: 'snowman',
    name: '迷你雪人挂饰',
    shortLabel: '雪人',
    icon: '☃️',
    color: '#f4f7fb',
    sourceAct: 1,
    hint: '在室外雪地给大雪人换装打扮',
    blessing: '愿这个冬天的每一场雪，都落成你喜欢的样子。',
    treeX: 48,
    treeY: 28,
  },
  {
    id: 'snowflake',
    name: '水晶雪花挂饰',
    shortLabel: '雪花',
    icon: '❄️',
    color: '#d8ecff',
    sourceAct: 1,
    hint: '点击雪人脚边的雪球堆，打雪仗拿到 80 分以上',
    blessing: '精准命中每一个好心情，烦恼全被雪球砸飞！',
    treeX: 35,
    treeY: 43,
  },
  {
    id: 'cat_dog',
    name: '猫狗双全毛线球',
    shortLabel: '猫狗',
    icon: '🐾',
    color: '#d62839',
    sourceAct: 2,
    hint: '在客厅地毯上同时撸一撸暹罗猫和小白狗',
    blessing: '有猫有狗有兄弟，暖炉边永远为你留着一块地毯。',
    treeX: 62,
    treeY: 44,
  },
  {
    id: 'gingerbread',
    name: '糖霜姜饼人挂饰',
    shortLabel: '姜饼',
    icon: '🍪',
    color: '#f23f50',
    sourceAct: 3,
    hint: '在厨房烤箱烤出一枚完美的姜饼人',
    blessing: '生活像刚出炉的圣诞姜饼，外脆里甜、热气腾腾！',
    treeX: 31,
    treeY: 60,
  },
  {
    id: 'gamepad',
    name: 'RGB 圣诞手柄挂饰',
    shortLabel: '开黑',
    icon: '🎮',
    color: '#1ee683',
    sourceAct: 4,
    hint: '在电竞房电脑「圣诞像素练枪」拿到 120 分以上',
    blessing: '枪枪爆头不马枪，排位连胜永不掉线，圣诞开黑不缺席！',
    treeX: 52,
    treeY: 59,
  },
  {
    id: 'reindeer_bell',
    name: '圣诞驯鹿铃铛挂饰',
    shortLabel: '铃铛',
    icon: '🔔',
    color: '#f4f7fb',
    sourceAct: 5,
    hint: '透过阳台望远镜，在烟囱空投中成功送出 5 份礼物',
    blessing: '清脆铃声穿过大雪，所有好消息都在加速奔向你。',
    treeX: 68,
    treeY: 62,
  },
  {
    id: 'firework_star',
    name: '星愿礼花挂饰',
    shortLabel: '礼花',
    icon: '🎆',
    color: '#d62839',
    sourceAct: 5,
    hint: '走到长卷尽头的观星阳台，点燃一场圣诞夜空烟花',
    blessing: '抬头看烟花的时候，别忘了我们一直都在同一片星空下。',
    treeX: 46,
    treeY: 74,
  },
];

/**
 * 私密好友定制信件表（仅在访问对应 ?to= 专属参数时触发，公开页面不会暴露）
 */
export const FRIEND_LETTERS: Record<string, FriendLetter> = {
  刀剑笑: {
    id: 'daojianxiao',
    name: '邓嘉欣',
    nickname: '踌躇暹罗猫 · 刀剑笑',
    badgeText: '专属圣诞来信',
    greeting: '致正在踌躇的暹罗猫（刀剑笑）：',
    paragraphs: [
      '圣诞快乐！外面的雪下得挺大，快推门进来烤烤火——壁炉地毯上给你留了最暖和的猫窝位置。',
      '今年一起开黑的日子真的太快乐了：从在瓦里残局极限拆包，到鹅鸭杀里互相甩锅、R.E.P.O.里拼命保住花瓶、PEAK雪山拉绳互坑，有你在语音频道里永远不会冷场。',
      '祝你新的一年不再“踌躇”：打瓦把把 MVP、爆头线稳如老狗，生活里也像壁炉里的柴火一样暖融融、顺顺利利！',
    ],
    signature: '永远等你上线五排的好兄弟',
    finaleWish: '刀剑笑，圣诞快乐！今晚别踌躇了，上号！',
  },
  踌躇暹罗猫: {
    id: 'daojianxiao',
    name: '邓嘉欣',
    nickname: '踌躇暹罗猫 · 刀剑笑',
    badgeText: '专属圣诞来信',
    greeting: '致正在踌躇的暹罗猫（刀剑笑）：',
    paragraphs: [
      '圣诞快乐！外面的雪下得挺大，快推门进来烤烤火——壁炉地毯上给你留了最暖和的猫窝位置。',
      '今年一起开黑的日子真的太快乐了：从在瓦里残局极限拆包，到鹅鸭杀里互相甩锅、R.E.P.O.里拼命保住花瓶、PEAK雪山拉绳互坑，有你在语音频道里永远不会冷场。',
      '祝你新的一年不再“踌躇”：打瓦把把 MVP、爆头线稳如老狗，生活里也像壁炉里的柴火一样暖融融、顺顺利利！',
    ],
    signature: '永远等你上线五排的好兄弟',
    finaleWish: '踌躇暹罗猫，圣诞快乐！今晚别踌躇了，上号！',
  },
  邓嘉欣: {
    id: 'daojianxiao',
    name: '邓嘉欣',
    nickname: '踌躇暹罗猫 · 刀剑笑',
    badgeText: '专属圣诞来信',
    greeting: '致最靠谱的邓嘉欣（刀剑笑）：',
    paragraphs: [
      '圣诞快乐！特地把你在客厅画成了一只优雅的蓝眼暹罗猫，记得进去多摸两把！',
      '从无畏契约到各种奇奇怪怪的联机小游戏，谢谢你这一年带来的无数笑声和名场面。',
      '愿你新的一年开心常伴、枪法如神、万事顺意，每天都像圣诞夜一样温暖闪亮！',
    ],
    signature: '陪你一起跨年开黑的朋友',
    finaleWish: '邓嘉欣，圣诞快乐！愿每一局都有好运相伴！',
  },
  很一般: {
    id: 'henyiban',
    name: '宋一诺',
    nickname: '很一bamn',
    badgeText: '专属圣诞来信',
    greeting: '致自带灵魂斜眼的很一bamn（宋一诺）：',
    paragraphs: [
      '圣诞快乐！！快滑进客厅看看地毯上那只系着绿围巾的灵魂小白狗，连你头像里那个斜眼都给你一比一像素复刻了！',
      '电竞房里给你留好了 CS2 练枪机位和圣诞霓虹氛围灯，记得进去试试手感——不过桌边那颗闪光弹我劝你别手贱乱点（哈哈哈）。',
      '祝你新的一年 CS2 枪枪爆头绝不“很一般”，现实里也一路绿灯、暴富暴开心！',
    ],
    signature: '陪你一起 Rush B 的好兄弟',
    finaleWish: '很一bamn，圣诞快乐！下把一定不吃自己闪！',
  },
  很一bamn: {
    id: 'henyiban',
    name: '宋一诺',
    nickname: '很一bamn',
    badgeText: '专属圣诞来信',
    greeting: '致自带灵魂斜眼的很一bamn（宋一诺）：',
    paragraphs: [
      '圣诞快乐！！快滑进客厅看看地毯上那只系着绿围巾的灵魂小白狗，连你头像里那个斜眼都给你一比一像素复刻了！',
      '电竞房里给你留好了 CS2 练枪机位和圣诞霓虹氛围灯，记得进去试试手感——不过桌边那颗闪光弹我劝你别手贱乱点（哈哈哈）。',
      '祝你新的一年 CS2 枪枪爆头绝不“很一般”，现实里也一路绿灯、暴富暴开心！',
    ],
    signature: '陪你一起 Rush B 的好兄弟',
    finaleWish: '很一bamn，圣诞快乐！下把一定不吃自己闪！',
  },
  宋一诺: {
    id: 'henyiban',
    name: '宋一诺',
    nickname: '很一bamn',
    badgeText: '专属圣诞来信',
    greeting: '致最好的哥们宋一诺（很一bamn）：',
    paragraphs: [
      '圣诞快乐！客厅地毯上那只系着翡翠绿围巾的小白狗已经斜眼等你很久啦，快去摸摸它！',
      '这一年一起在 CS、鹅鸭杀、MC、R.E.P.O. 和 PEAK 里闹出的笑话够回味好久。',
      '愿你新的一年永远热忱、烦恼清零，生活和战绩都绝不“很一般”，直接拉满！',
    ],
    signature: '永远并肩开黑的好朋友',
    finaleWish: '宋一诺，圣诞快乐！明天继续组队搞事！',
  },
  朱世轩: {
    id: 'zhushixuan',
    name: '朱世轩',
    nickname: '室友 · 健身 & Java 大神',
    badgeText: '考研解放 · 专属圣诞信',
    greeting: '致刚刚考完研、准备满血回归的室友朱世轩：',
    paragraphs: [
      '圣诞快乐！！恭喜终于熬过今年这场硬仗啦！这一年看你天天泡自习室啃专业课、抽空还要去健身房撸铁保肌肉，真的太自律、太佩服你了。',
      '特地把你在阁楼书房画成了像素小人——左手哑铃、右手热腾腾的 Java 咖啡，还给你系上了圣诞红围巾；厨房冰箱上也偷偷贴了你的像素拍立得，快去书房和冰箱找找自己！',
      '今年考研太忙没怎么一起通宵开黑，圣诞考完总算解放啦！愿你考研顺利上岸、Java 代码永远 0 Bug、卧推再创新高，接下来把欠下的局和夜宵全都补回来！',
    ],
    signature: '在宿舍和雪夜小屋等你凯旋的好室友',
    finaleWish: '朱世轩，圣诞快乐！考研必上岸，考完火速归队开黑！',
  },
  世轩: {
    id: 'zhushixuan',
    name: '朱世轩',
    nickname: '室友 · 健身 & Java 大神',
    badgeText: '考研解放 · 专属圣诞信',
    greeting: '致刚刚考完研、准备满血回归的世轩：',
    paragraphs: [
      '圣诞快乐！！恭喜终于熬过今年这场硬仗啦！这一年看你天天泡自习室啃专业课、抽空还要去健身房撸铁保肌肉，真的太自律、太佩服你了。',
      '特地把你在阁楼书房画成了像素小人——左手哑铃、右手热腾腾的 Java 咖啡，还给你系上了圣诞红围巾；厨房冰箱上也偷偷贴了你的像素拍立得，快去书房和冰箱找找自己！',
      '今年考研太忙没怎么一起通宵开黑，圣诞考完总算解放啦！愿你考研顺利上岸、Java 代码永远 0 Bug、卧推再创新高，接下来把欠下的局和夜宵全都补回来！',
    ],
    signature: '在宿舍和雪夜小屋等你凯旋的好室友',
    finaleWish: '世轩，圣诞快乐！考研必上岸，考完火速归队开黑！',
  },
};

export const DEFAULT_LETTER: FriendLetter = {
  id: 'default',
  name: '远道而来的好朋友',
  nickname: '冬夜小屋贵宾',
  badgeText: '圣诞特别邀请函',
  greeting: '致推开这扇木门的好朋友：',
  paragraphs: [
    '欢迎来到这座藏在雪夜里的像素小屋！外面的雪已经积得很厚了，但屋里的壁炉、热可可和开黑电脑都早已为你准备好了。',
    '往右慢慢滑动吧——可以在雪地里亲手打扮一个永不融化的雪人、在客厅撸一撸暹罗猫和小白狗、去厨房烤块姜饼人，还能在电竞房里找到我们一起通宵开黑的秘密彩蛋！',
    '集齐散落在各个房间的 7 枚圣诞挂饰点亮客厅大树后，别忘了去阁楼阳台放一场属于你的圣诞烟花。圣诞快乐，愿这个冬天温暖常伴！',
  ],
  signature: '在雪夜小屋等你一起过节的朋友',
  finaleWish: '圣诞快乐！愿星光、雪花与好运永远偏爱我们！',
};

/** 客厅暹罗猫互动台词 */
export const SIAMESE_CAT_QUOTES = [
  '喵呜～壁炉前最暖和的头等位归本猫啦！',
  '别摸头了！再摸就要把我的残局思路摸散了 😼',
  '呼噜噜… 这把听我的，先保枪，下把全起！',
  '喵？隔壁厨房刚烤好的姜饼人怎么这么香～',
  '喵呜，你听见隔壁电竞房爆能器在滴答响了吗？',
  '圣诞快乐呀～看在你撸得这么舒服的份上，分你半颗小鱼干！',
];

/** 客厅小白狗互动台词 */
export const WHITE_DOG_QUOTES = [
  '汪！圣诞快乐！今天客厅地毯我俩承包啦！',
  '汪呜～是谁在电竞房又乱丢闪光弹白了自己人？！',
  '这条翡翠绿围巾帅不帅？冬夜保暖又显白！',
  '（疯狂摇尾巴）今晚开黑打枪还是鹅鸭杀？算我一个！',
  '（斜眼偷瞄）你怎么知道我刚才偷啃了一口拐杖糖？',
  '汪！雪地里的雪人堆好了吗？快去给它换身新行头！',
];

/** 阁楼书房室友 · 朱世轩互动台词 */
export const ZHU_SHIXUAN_QUOTES = [
  '考研总算熬出头啦！圣诞快乐兄弟，今晚必须把今年欠的局补回来！',
  'System.out.println("Merry Christmas! 考研稳稳上岸！"); ☕',
  '哑铃热身完，JVM 也预热好了——走，去隔壁电竞房双排！',
  '今年备考忙成狗没怎么陪你玩，放假直接连肝三天三夜！',
  '一手举铁一手 Java，肌肉和代码一个都不能掉线！',
  '书桌上刚合上考研真题本，这下彻底解放，去阳台看烟花吧！',
];

/** 厨房复古冰箱像素回忆拍立得墙（后续用 scripts/pixelize_photo.py 转换照片即可直接替换） */
export const FRIDGE_MEMORIES: PolaroidMemory[] = [
  {
    id: 'mem_gaming',
    image: assetUrl('assets/v3/mem_gaming_squad.png'),
    title: '圣诞夜双排开黑实录',
    date: 'DEC 24 · 23:40',
    tag: '瓦 & CS2',
    caption: '左边暹罗猫聚精会神架枪线，右边小白狗围着绿围巾疯狂指挥 Rush B，谁先喊“再来最后一把”谁请喝奶茶！',
    tilt: -3,
    magnetColor: '#d62839',
  },
  {
    id: 'mem_party',
    image: assetUrl('assets/v3/mem_party_chaos.png'),
    title: '语音房全员发疯合集',
    date: 'WINTER · 01:15',
    tag: '开黑派对合集',
    caption: '戴圣诞帽的大鹅指认红鸭子、苦力怕抱着礼物随时准备嘶嘶爆炸、黄色小机器人含泪举着价值 $5000 的易碎花瓶：这才是咱们的日常！',
    tilt: 2.5,
    magnetColor: '#1ee683',
  },
  {
    id: 'mem_peak',
    image: assetUrl('assets/v3/mem_peak_climb.png'),
    title: 'PEAK 雪山极限互坑登顶',
    date: 'DEC · 极光之夜',
    tag: 'PEAK 登山小队',
    caption: '一根绳子拴着四个互相拉扯的憨憨，摔了八百次终于在极光下把小红旗插上山顶——圣诞快乐，明年继续一起爬更高的山！',
    tilt: -2,
    magnetColor: '#f4f7fb',
  },
  {
    id: 'mem_cabin',
    image: assetUrl('assets/v3/mem_snow_cabin.png'),
    title: '雪夜木屋的跨年烟花',
    date: 'DEC 25 · 00:00',
    tag: '冬夜纪念',
    caption: '不管大家平时多忙、散落在哪座城市，只要点开这扇木门，壁炉永远亮着，雪人永远笑着，烟花永远为我们而放。',
    tilt: 3,
    magnetColor: '#146641',
  },
  {
    id: 'mem_zhushixuan',
    image: assetUrl('assets/v3/mem_zhushixuan.png'),
    title: '室友朱世轩 · 考研解放纪念',
    date: 'DEC · 考完归队',
    tag: '健身 & Java',
    caption: '今年考研太拼命、连健身和写 Java 都要挤时间的靠谱室友！圣诞考完彻底解放，快归队一起把今年落下的开黑和夜宵全都补回来！',
    tilt: -2.5,
    magnetColor: '#f23f50',
  },
];

/** 将自定义信件安全编码为 URL ?card= 参数（纯前端零后端） */
export function encodeCustomCard(payload: {
  to: string;
  body: string;
  from: string;
  wish?: string;
}): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** 解码 URL ?card= 参数 */
export function decodeCustomCard(encoded: string): FriendLetter | null {
  try {
    const padded = encoded.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((encoded.length + 3) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const data = JSON.parse(json) as { to?: string; body?: string; from?: string; wish?: string };
    if (!data.to || !data.body) return null;
    const paragraphs = data.body
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
    return {
      id: 'custom_url',
      name: data.to.trim(),
      nickname: `${data.to.trim()} · 专属圣诞信`,
      badgeText: '私人火漆定制',
      greeting: `致亲爱的 ${data.to.trim()}：`,
      paragraphs: paragraphs.length > 0 ? paragraphs : [data.body],
      signature: data.from?.trim() || '想给你一个惊喜的朋友',
      finaleWish: data.wish?.trim() || `${data.to.trim()}，圣诞快乐！愿你所愿皆成真！`,
    };
  } catch {
    return null;
  }
}

/** 从当前浏览器 URL 自动解析好友专属信件 */
export function resolveActiveFriendLetter(): FriendLetter {
  if (typeof window === 'undefined') return DEFAULT_LETTER;
  const params = new URLSearchParams(window.location.search);
  const cardParam = params.get('card');
  if (cardParam) {
    const decoded = decodeCustomCard(cardParam);
    if (decoded) return decoded;
  }
  const toParam = (params.get('to') || params.get('friend') || '').trim();
  if (toParam) {
    // Exact or case-insensitive lookup
    if (FRIEND_LETTERS[toParam]) return FRIEND_LETTERS[toParam];
    const lower = toParam.toLowerCase();
    for (const [key, letter] of Object.entries(FRIEND_LETTERS)) {
      if (key.toLowerCase() === lower) return letter;
    }
    // Dynamic personalized greeting for any custom ?to=Name
    return {
      ...DEFAULT_LETTER,
      id: `to_${toParam}`,
      name: toParam,
      nickname: `${toParam} · 圣诞贵宾`,
      greeting: `致推开木门的好朋友 ${toParam}：`,
      finaleWish: `${toParam}，圣诞快乐！愿冬夜的星光与好运常伴左右！`,
    };
  }
  return DEFAULT_LETTER;
}

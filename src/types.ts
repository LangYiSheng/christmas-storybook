export type OrnamentId =
  | 'snowman'
  | 'snowflake'
  | 'cat_dog'
  | 'gingerbread'
  | 'gamepad'
  | 'reindeer_bell'
  | 'firework_star';

export type BgmMode = 'musicbox' | 'jazz' | 'ambient';

export type ModalType =
  | null
  | 'letter'
  | 'link_generator'
  | 'snowman_studio'
  | 'snowball_fight'
  | 'gingerbread'
  | 'fridge_album'
  | 'aim_lab'
  | 'chimney_drop'
  | 'poster_card'
  | 'tree_collection';

export type SnowmanHat =
  | 'none'
  | 'santa'
  | 'tophat'
  | 'beanie'
  | 'dragon_cap'
  | 'crown';

export type SnowmanScarf =
  | 'none'
  | 'red_stripe'
  | 'emerald_dragon'
  | 'gold_knit'
  | 'ice_blue'
  | 'valorant_pink';

export type SnowmanNose = 'carrot' | 'button' | 'pinecone' | 'chili';

export type SnowmanEyes = 'coal' | 'happy' | 'side_eye' | 'sunglasses' | 'starry';

export type SnowmanArms = 'twigs' | 'mittens' | 'broom' | 'wand';

export type SnowmanAccessory = 'none' | 'buttons' | 'bowtie' | 'medal' | 'headset';

export interface SnowmanOutfit {
  hat: SnowmanHat;
  scarf: SnowmanScarf;
  nose: SnowmanNose;
  eyes: SnowmanEyes;
  arms: SnowmanArms;
  accessory: SnowmanAccessory;
}

export interface OrnamentMeta {
  id: OrnamentId;
  name: string;
  shortLabel: string;
  icon: string;
  color: string;
  sourceAct: number;
  hint: string;
  blessing: string;
  /** Position percentage on the Christmas Tree sprite */
  treeX: number;
  treeY: number;
}

export interface FriendLetter {
  id: string;
  name: string;
  nickname: string;
  greeting: string;
  paragraphs: string[];
  signature: string;
  finaleWish: string;
  badgeText?: string;
}

export interface PolaroidMemory {
  id: string;
  image: string;
  title: string;
  date: string;
  tag: string;
  caption: string;
  tilt: number;
  magnetColor: string;
}

export interface HighScores {
  snowball: number;
  gingerbread: number;
  aimLab: number;
  chimney: number;
}

export interface StoryState {
  /** Horizontal scroll progress 0..1 saved across refreshes */
  scrollProgress: number;
  /** Whether the opening snowdrift intro has completed at least once */
  hasCompletedIntro: boolean;
  /** Persistent customized snowman appearance rendered in Act 1 */
  snowmanOutfit: SnowmanOutfit;
  /** Unlocked Christmas tree ornaments */
  unlockedOrnaments: OrnamentId[];
  /** Best scores for arcade mini-games */
  highScores: HighScores;
  /** Pet interaction tracking */
  petCounts: {
    cat: number;
    dog: number;
  };
  /** Gramophone BGM mode */
  bgmMode: BgmMode;
  /** Letter read state */
  letterRead: boolean;
  /** Number of fireworks launched */
  fireworksLaunched: number;
  /** Whether festive emerald overdrive lighting mode is active in Gaming Room */
  emeraldOverdrive: boolean;
  /** Burnt gingerbread easter egg unlocked */
  burntGingerbreadSeen: boolean;
}

export interface ToastItem {
  id: string;
  icon: string;
  title: string;
  subtitle?: string;
  accent?: 'gold' | 'emerald' | 'crimson' | 'ice';
}

import { ApologyTheme, ApologyCardConfig } from './types';

export const THEME_STYLES: Record<
  ApologyTheme,
  {
    name: string;
    bg: string;
    cardBg: string;
    text: string;
    accentText: string;
    btnYes: string;
    btnNo: string;
    badgeBg: string;
    primaryHex: string;
  }
> = {
  pink: {
    name: '麦香燕麦',
    bg: 'bg-gradient-to-br from-[#F9F7F2] via-[#F2EDE4] to-[#E8E4D9]',
    cardBg: 'bg-white/85 backdrop-blur-md border border-[#E8E4D9] shadow-xl shadow-[#5A5A4012]',
    text: 'text-[#3D3D2F]',
    accentText: 'text-[#5A5A40]',
    btnYes: 'bg-[#5A5A40] hover:bg-[#4A4A35] text-[#F9F7F2] hover:shadow-md hover:shadow-[#5A5A40]/10 active:translate-y-0.5',
    btnNo: 'bg-[#8E8E76] hover:bg-[#7D7D62] text-[#F9F7F2] active:translate-y-0.5',
    badgeBg: 'bg-[#E8E4D9] text-[#5A5A40]',
    primaryHex: '#5A5A40',
  },
  purple: {
    name: '暮色山峦',
    bg: 'bg-gradient-to-br from-[#F4F3F7] via-[#E8E7F0] to-[#DDDCE8]',
    cardBg: 'bg-white/85 backdrop-blur-md border border-[#DDDCE8] shadow-xl shadow-[#4A4C5A12]',
    text: 'text-[#3A3C4D]',
    accentText: 'text-[#5D667A]',
    btnYes: 'bg-[#5D667A] hover:bg-[#4D556A] text-[#F4F3F7] hover:shadow-md hover:shadow-[#5D667A]/10 active:translate-y-0.5',
    btnNo: 'bg-[#8C93A3] hover:bg-[#7D8494] text-[#F4F3F7] active:translate-y-0.5',
    badgeBg: 'bg-[#E8E7F0] text-[#5D667A]',
    primaryHex: '#5D667A',
  },
  blue: {
    name: '青苔林溪',
    bg: 'bg-gradient-to-br from-[#EBF2F0] via-[#D3E2DF] to-[#BDCECB]',
    cardBg: 'bg-white/85 backdrop-blur-md border border-[#CDE0DC] shadow-xl shadow-[#2E423E12]',
    text: 'text-[#2E423D]',
    accentText: 'text-[#48635F]',
    btnYes: 'bg-[#48635F] hover:bg-[#38514C] text-[#EBF2F0] hover:shadow-md hover:shadow-[#48635F]/10 active:translate-y-0.5',
    btnNo: 'bg-[#78908C] hover:bg-[#687E7A] text-[#EBF2F0] active:translate-y-0.5',
    badgeBg: 'bg-[#D3E2DF] text-[#48635F]',
    primaryHex: '#48635F',
  },
  peach: {
    name: '暖阳焦糖',
    bg: 'bg-gradient-to-br from-[#FDF6ED] via-[#F2E3D2] to-[#E5CFB9]',
    cardBg: 'bg-white/85 backdrop-blur-md border border-[#E5CFB9] shadow-xl shadow-[#5C452E12]',
    text: 'text-[#5C422E]',
    accentText: 'text-[#7C5A3E]',
    btnYes: 'bg-[#7C5A3E] hover:bg-[#6A4D33] text-[#FDF6ED] hover:shadow-md hover:shadow-[#7C5A3E]/10 active:translate-y-0.5',
    btnNo: 'bg-[#9D8068] hover:bg-[#8B7058] text-[#FDF6ED] active:translate-y-0.5',
    badgeBg: 'bg-[#F2E3D2] text-[#7C5A3E]',
    primaryHex: '#7C5A3E',
  },
  mint: {
    name: '浅草绿茶',
    bg: 'bg-gradient-to-br from-[#F4F6F0] via-[#E5E9DC] to-[#D4DAC3]',
    cardBg: 'bg-white/85 backdrop-blur-md border border-[#D4DAC3] shadow-xl shadow-[#4A503C12]',
    text: 'text-[#3B412F]',
    accentText: 'text-[#515A41]',
    btnYes: 'bg-[#515A41] hover:bg-[#434B36] text-[#F4F6F0] hover:shadow-md hover:shadow-[#515A41]/10 active:translate-y-0.5',
    btnNo: 'bg-[#828D71] hover:bg-[#727D61] text-[#F4F6F0] active:translate-y-0.5',
    badgeBg: 'bg-[#E5E9DC] text-[#515A41]',
    primaryHex: '#515A41',
  },
};

export const DEFAULT_CONFIG: ApologyCardConfig = {
  targetName: '小宝贝',
  senderName: '爱你的我',
  message: '对不起，我们还是好朋友吗？',
  theme: 'pink',
  yesButtonText: '当然是啦 ❤️',
  noButtonText: '不要 哼 💢',
};

export const TELEPORT_PHRASES: string[] = [
  '不要 哼 💢',
  '真的不要吗？🥺',
  '真的不原谅了吗...😢',
  '不许点这个！😡',
  '再考虑一下嘛～',
  '哼，人家真的知道错了',
  '给个机会好不好 💓',
  '那，请你吃大餐？🍲',
  '全糖奶茶加波霸！🧋',
  '可恶！难道你不爱我了 😭',
  '好吧，点这个说明你超级无敌美丽可爱大方！',
];

export const SUCCESS_MESSAGES: string[] = [
  '欧耶！我就知道你最心软、最善良了！🎉🎈',
  '贴贴！我们永远是天下无敌第一好的好朋友！👩‍❤️‍👩👨‍❤️‍👨',
  '嘿嘿，手拉手，好朋友，这辈子都不许放开！🤝💕',
  '原谅卡生效！给你送上一万个甜甜的大脑瓜崩和亲亲！🍬🍭',
  '拉钩，上吊，一百年，不许变！💕🗝️',
];

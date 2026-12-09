import { SkyMode, ThemeId } from '../types';

export interface ThemeTokens {
  id: ThemeId;
  name: string;
  subtitle: string;
  badge: string;
  wallPrimary: string;
  wallSecondary: string;
  panelBg: string;
  panelBorder: string;
  ginghamA: string;
  ginghamB: string;
  accentGradient: string;
  accentSolid: string;
  accentDark: string;
  lcdBg: string;
  lcdText: string;
  lcdHighlight: string;
  pillBg: string;
  curtainColor: string;
  curtainShadow: string;
  particleType: 'hearts' | 'sakura' | 'stars';
}

export const THEMES: Record<ThemeId, ThemeTokens> = {
  strawberry: {
    id: 'strawberry',
    name: 'Cozy Pixel Strawberry',
    subtitle: 'Classic pastel pink gingham & strawberry berry vibes',
    badge: '🍓',
    wallPrimary: '#FFD6E7',
    wallSecondary: '#FFEBF2',
    panelBg: '#FFF5F9',
    panelBorder: '#9E1946',
    ginghamA: '#FFBDD6',
    ginghamB: '#FFF0F5',
    accentGradient: 'linear-gradient(145deg, #FF75A0 0%, #FF4D8D 55%, #E83878 100%)',
    accentSolid: '#FF4D8D',
    accentDark: '#9E1946',
    lcdBg: '#FAD2E1',
    lcdText: '#591C36',
    lcdHighlight: '#FF2A7A',
    pillBg: '#FFE3EE',
    curtainColor: '#FFB3D1',
    curtainShadow: '#F28CB5',
    particleType: 'hearts',
  },
  sakura: {
    id: 'sakura',
    name: 'Sakura Milk Tea',
    subtitle: 'Soft blush, warm cream & gently falling cherry blossom petals',
    badge: '🌸',
    wallPrimary: '#FDE2E4',
    wallSecondary: '#FFF5F2',
    panelBg: '#FFF9F7',
    panelBorder: '#A34A5E',
    ginghamA: '#FAD2D8',
    ginghamB: '#FFF7F5',
    accentGradient: 'linear-gradient(145deg, #FF9BB3 0%, #F47296 55%, #E0577D 100%)',
    accentSolid: '#F47296',
    accentDark: '#A34A5E',
    lcdBg: '#FCE1E6',
    lcdText: '#5C2736',
    lcdHighlight: '#EB4D79',
    pillBg: '#FCE8EB',
    curtainColor: '#FBC4CE',
    curtainShadow: '#EA9FAC',
    particleType: 'sakura',
  },
  lavender: {
    id: 'lavender',
    name: 'Dreamy Lavender Pink',
    subtitle: 'Cotton-candy pink & lilac with twinkling starlight',
    badge: '🌙',
    wallPrimary: '#F2D7F7',
    wallSecondary: '#FCEBFF',
    panelBg: '#FBF2FF',
    panelBorder: '#7A2E7A',
    ginghamA: '#E5BEFA',
    ginghamB: '#FAF0FF',
    accentGradient: 'linear-gradient(145deg, #F082D6 0%, #D94FB8 55%, #B8359B 100%)',
    accentSolid: '#D94FB8',
    accentDark: '#7A2E7A',
    lcdBg: '#F3D6FA',
    lcdText: '#4D1952',
    lcdHighlight: '#E639B2',
    pillBg: '#F5E1FC',
    curtainColor: '#DFB6F5',
    curtainShadow: '#C78EE8',
    particleType: 'stars',
  },
};

export type ResolvedSky = 'day' | 'sunset' | 'starry';

export function resolveSkyMode(mode: SkyMode): ResolvedSky {
  if (mode !== 'auto') return mode;
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'sunset';
  return 'starry';
}

export const SKY_PALETTES: Record<
  ResolvedSky,
  {
    label: string;
    skyGradient: string;
    skylineBack: string;
    skylineFront: string;
    cloudColor: string;
    celestial: 'sun' | 'sunset' | 'moon';
    windowGlow: string;
  }
> = {
  day: {
    label: 'Day Blush',
    skyGradient: 'linear-gradient(180deg, #FFC6DE 0%, #FFE6F0 65%, #FFF4F8 100%)',
    skylineBack: '#F4A6C8',
    skylineFront: '#E580AE',
    cloudColor: '#FFFFFF',
    celestial: 'sun',
    windowGlow: 'rgba(255, 230, 240, 0.35)',
  },
  sunset: {
    label: 'Sunset Rose',
    skyGradient: 'linear-gradient(180deg, #D972A8 0%, #FF96B5 55%, #FFD1B8 100%)',
    skylineBack: '#B85284',
    skylineFront: '#8F3865',
    cloudColor: '#FFDCE6',
    celestial: 'sunset',
    windowGlow: 'rgba(255, 168, 185, 0.32)',
  },
  starry: {
    label: 'Starry Lilac',
    skyGradient: 'linear-gradient(180deg, #4B2B6B 0%, #7C4B94 58%, #C48AC4 100%)',
    skylineBack: '#3C2058',
    skylineFront: '#2A1442',
    cloudColor: '#B89AD4',
    celestial: 'moon',
    windowGlow: 'rgba(186, 138, 224, 0.28)',
  },
};

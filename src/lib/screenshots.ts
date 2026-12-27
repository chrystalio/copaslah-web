import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import heroLight from '../assets/screenshots/popover-light.png';
import heroDark from '../assets/screenshots/popover-dark.png';
import searchLight from '../assets/screenshots/popover-search-light.png';
import searchDark from '../assets/screenshots/popover-search-dark.png';

export interface ShotVariant {
  avif: string;
  webp: string;
  fallback: string;
  width: number;
  height: number;
}

export interface ThemeShots {
  light: ShotVariant;
  dark: ShotVariant;
}

async function variant(src: ImageMetadata): Promise<ShotVariant> {
  const [avif, webp] = await Promise.all([
    getImage({ src, format: 'avif', width: src.width }),
    getImage({ src, format: 'webp', width: src.width }),
  ]);
  return {
    avif: avif.src,
    webp: webp.src,
    fallback: src.src,
    width: src.width,
    height: src.height,
  };
}

async function pair(light: ImageMetadata, dark: ImageMetadata): Promise<ThemeShots> {
  const [lightVariant, darkVariant] = await Promise.all([variant(light), variant(dark)]);
  return { light: lightVariant, dark: darkVariant };
}

export const heroShots = await pair(heroLight, heroDark);
export const searchShots = await pair(searchLight, searchDark);

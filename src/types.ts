export type ApologyTheme = 'pink' | 'purple' | 'blue' | 'peach' | 'mint';

export interface ApologyCardConfig {
  targetName: string; // xx in the prompt
  senderName: string; // Who is apologizing
  message: string;    // Crucial apology text, e.g. "对不起，我们还是好朋友吗？"
  theme: ApologyTheme;
  yesButtonText: string;
  noButtonText: string;
  customImage?: string; // Base64 or custom URL representation
}

export interface ConfettiParticle {
  x: number;
  y: number;
  size: number;
  color: string;
  speedX: number;
  speedY: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
}

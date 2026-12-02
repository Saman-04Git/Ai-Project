import type { AnimationClip, HeroDefinition, HeroId } from '../types';

export const ANIMATION_CLIPS: AnimationClip[] = [
  'idle',
  'walk',
  'run',
  'jump',
  'turn',
  'ride',
  'celebrate',
  'failure',
];

export const FRAMES_PER_CLIP = 6;
export const SPRITE_CELL_SIZE = 128;

export const HEROES: HeroDefinition[] = [
  {
    id: 'pikachu',
    name: 'Pikachu',
    title: 'Electric Scout',
    tagline: 'Nimble trailblazer with lightning-fast reflexes and tail-spark bursts.',
    accent: '#facc15',
    secondaryAccent: '#ef4444',
    preferredClip: 'run',
    speedMultiplier: 1.05,
    spriteSheetUrl: './assets/characters/pikachu.png',
    stats: { agility: 92, stamina: 78, focus: 88 },
  },
  {
    id: 'wumpus',
    name: 'Wumpus',
    title: 'Cavern Guardian',
    tagline: 'Horned underground explorer built to navigate treacherous dark chasms.',
    accent: '#c084fc',
    secondaryAccent: '#38bdf8',
    preferredClip: 'walk',
    speedMultiplier: 0.92,
    spriteSheetUrl: './assets/characters/wumpus.png',
    stats: { agility: 72, stamina: 96, focus: 86 },
  },
  {
    id: 'mario',
    name: 'Mario',
    title: 'Sky Platformer',
    tagline: 'Acrobatic jumper leaping across brick bridges and high-cost gaps.',
    accent: '#fb7185',
    secondaryAccent: '#3b82f6',
    preferredClip: 'jump',
    speedMultiplier: 1.0,
    spriteSheetUrl: './assets/characters/mario.png',
    stats: { agility: 88, stamina: 86, focus: 84 },
  },
  {
    id: 'steve',
    name: 'Steve',
    title: 'Voxel Explorer',
    tagline: 'Resourceful block engineer equipped with pickaxe and minecart.',
    accent: '#34d399',
    secondaryAccent: '#38bdf8',
    preferredClip: 'walk',
    speedMultiplier: 0.96,
    spriteSheetUrl: './assets/characters/steve.png',
    stats: { agility: 76, stamina: 95, focus: 90 },
  },
  {
    id: 'sonic',
    name: 'Sonic',
    title: 'Blue Speedster',
    tagline: 'Supersonic runner carving banked loops and sweeping curves at full tilt.',
    accent: '#60a5fa',
    secondaryAccent: '#facc15',
    preferredClip: 'run',
    speedMultiplier: 1.25,
    spriteSheetUrl: './assets/characters/sonic.png',
    stats: { agility: 99, stamina: 84, focus: 80 },
  },
  {
    id: 'pacman',
    name: 'Pac-Man',
    title: 'Arcade Chaser',
    tagline: 'Relentless maze runner chomping through optimal path checkpoints.',
    accent: '#fde047',
    secondaryAccent: '#fb7185',
    preferredClip: 'run',
    speedMultiplier: 1.04,
    spriteSheetUrl: './assets/characters/pacman.png',
    stats: { agility: 86, stamina: 88, focus: 94 },
  },
  {
    id: 'rider',
    name: 'Road Rider',
    title: 'Turbo Moto',
    tagline: 'Apex highway racer leaning through canyon curves with nitro boost.',
    accent: '#fb923c',
    secondaryAccent: '#f43f5e',
    preferredClip: 'ride',
    speedMultiplier: 1.18,
    spriteSheetUrl: './assets/characters/rider.png',
    stats: { agility: 91, stamina: 82, focus: 89 },
  },
];

export function getHeroById(id: HeroId): HeroDefinition {
  return HEROES.find((h) => h.id === id) ?? HEROES[0];
}


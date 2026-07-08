"use client";

import React from "react";
import dynamic from "next/dynamic";

export type BackgroundEntry = {
  id: string;
  name: string;
  description?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: React.ComponentType<any>;
  props?: Record<string, unknown>;
  // If set, the background only supports this resolved theme
  requiredTheme?: 'light' | 'dark';
};

const LiquidEther = dynamic(() => import("./LiquidEther"), { ssr: false });
const Hyperspeed = dynamic(() => import("./Hyperspeed"), { ssr: false });
const LetterGlitch = dynamic(() => import("./LetterGlitch"), { ssr: false });
const FaultyTerminal = dynamic(() => import("./FaultyTerminal"), { ssr: false });
const GradientBlinds = dynamic(() => import("./GradientBlinds"), { ssr: false });

const NoneBg: React.FC = () => null;

export const BACKGROUNDS: BackgroundEntry[] = [
  { id: "none", name: "None", component: NoneBg },
  {
    id: "hyperspeed",
    name: "Hyperspeed",
    description: "3D neon highway hyperspeed effect",
    component: Hyperspeed,
    requiredTheme: 'dark',
  },
  {
    id: "liquid-ether",
    name: "Liquid Ether",
    description: "Liquid ether background",
    component: LiquidEther,
    props: {
      cursorSize: 70,
      // Disable auto driver by default to avoid motion when user is idle/outside window
      autoDemo: false,
      // Keep gentler defaults in case auto is re-enabled at runtime
      autoSpeed: 15,
      autoIntensity: 1.2,
    },
  },
  {
    id: "letter-glitch",
    name: "Letter Glitch",
    description: "Letter glitch background",
    component: LetterGlitch,
    requiredTheme: 'dark',
    props: {
      glitchColors: ["#2b4539bf", "#61dca3bf", "#61b3dcbf"],
      glitchSpeed: 25,
      centerVignette: false,
      outerVignette: false,
      smooth: true,
      characters: "ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$&*()-_+=/[]{};:<>.,0123456789",
    },
  },
  {
    id: "faulty-terminal",
    name: "Faulty Terminal",
    description: "Faulty terminal background",
    component: FaultyTerminal,
    requiredTheme: 'dark',
    props: {
      scale: 3,
      gridMul: [2, 1],
      digitSize: 1.7,
      timeScale: 0.3,
      glitchAmount: 1,
      flickerAmount: 1,
      noiseAmp: 0.7,
      chromaticAberration: 0,
      dither: 0,
      curvature: 0.2,
      tint: '#167239',
      mouseReact: true,
      mouseStrength: 0.5,
      brightness: 1,
    },
  },
  {
    id: "gradient-blinds",
    name: "Gradient Blinds",
    description: "Gradient blinds background",
    component: GradientBlinds,
    requiredTheme: 'dark',
    props: {
      angle: 20,
      noise: 0.15,
      blindCount: 16,
      blindMinWidth: 60,
      spotlightRadius: 0.5,
      distortAmount: 0,
      mouseDampening: 0.15,
    },
  },
];

export function getBackgroundById(id: string) {
  return BACKGROUNDS.find((b) => b.id === id);
}

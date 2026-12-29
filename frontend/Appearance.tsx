import React, { useState } from 'react';
import { Modal, TitleBar, Fieldset, Dropdown } from '@react95/core';
import { Winpopup3 } from '@react95/icons';
import './Appearance.css';

// ---------- themes ----------
// Every react95 colour theme is a small CSS file that sets the --r95-* colour variables on :root.
// They are loaded here as plain text so the one the user picks can be swapped in at runtime.
const themeFiles = import.meta.glob('/node_modules/@react95/core/esm/themes/*.css.ts.vanilla.css', {
  query: '?inline',
  import: 'default',
  eager: true,
}) as Record<string, string>;

// e.g. "/node_modules/.../azureOrange.css.ts.vanilla.css" -> { azureOrange: "<css>" }
const themeCss: Record<string, string> = {};
Object.entries(themeFiles).forEach(([path, css]) => {
  const name = path.split('/').pop()!.replace('.css.ts.vanilla.css', '');
  themeCss[name] = css;
});

// "azureOrange" -> "Azure Orange", "theSixtiesUSA" -> "The Sixties USA", "pink-stars" -> "Pink Stars"
const prettify = (name: string) =>
  name
    .replace(/[-_]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/(^|\s)([a-z])/g, (_, space, letter) => space + letter.toUpperCase());

const themeNames = Object.keys(themeCss).sort((a, b) => prettify(a).localeCompare(prettify(b)));

// ---------- wallpapers ----------
// Drop pictures into frontend/assets/wallpapers/ and they show up in the dropdown automatically.
const wallpaperFiles = import.meta.glob('./assets/wallpapers/*.{jpg,jpeg,png,webp,gif}', {
  query: '?url',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const wallpapers: Record<string, string> = {};
Object.entries(wallpaperFiles).forEach(([path, url]) => {
  const name = path.split('/').pop()!.replace(/\.[^.]+$/, '');
  wallpapers[name] = url;
});
const wallpaperNames = Object.keys(wallpapers).sort();

// ---------- wardrobe backgrounds (the picture behind the clothes in the wardrobe window) ----------
// Drop pictures into frontend/assets/wardrobe-backgrounds/ and they show up in the dropdown automatically.
const wardrobeBackgroundFiles = import.meta.glob('./assets/wardrobe-backgrounds/*.{jpg,jpeg,png,webp,gif}', {
  query: '?url',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const NO_WARDROBE_BACKGROUND = 'none'; // plain white, like before
const wardrobeBackgrounds: Record<string, string> = {};
Object.entries(wardrobeBackgroundFiles).forEach(([path, url]) => {
  const name = path.split('/').pop()!.replace(/\.[^.]+$/, '');
  wardrobeBackgrounds[name] = url;
});
const wardrobeBackgroundNames = [NO_WARDROBE_BACKGROUND, ...Object.keys(wardrobeBackgrounds).sort()];
const wardrobeBackgroundLabel = (name: string) => (name === NO_WARDROBE_BACKGROUND ? 'None (white)' : prettify(name));

// ---------- applying + remembering the choice ----------
const THEME_KEY = 'pickmyoutfit.theme';
const WALLPAPER_KEY = 'pickmyoutfit.wallpaper';
const WARDROBE_BG_KEY = 'pickmyoutfit.wardrobeBackground';
const DEFAULT_THEME = 'candy';
const DEFAULT_WALLPAPER = 'pink-swirls';
const DEFAULT_WARDROBE_BACKGROUND = 'zebra-pink-stars';

export function applyTheme(name: string) {
  const css = themeCss[name];
  if (!css) return;
  let style = document.getElementById('r95-theme') as HTMLStyleElement | null;
  if (!style) {
    style = document.createElement('style');
    style.id = 'r95-theme';
    document.head.appendChild(style);
  }
  // html:root is a little more specific than :root, so this wins whatever order the stylesheets load in
  style.textContent = css.replace(/:root/g, 'html:root');
  localStorage.setItem(THEME_KEY, name);
}

export function applyWallpaper(name: string) {
  const url = wallpapers[name];
  if (!url) return;
  document.body.style.backgroundImage = `url("${url}")`;
  localStorage.setItem(WALLPAPER_KEY, name);
}

// wardrobe.css paints this CSS variable behind the clothes
export function applyWardrobeBackground(name: string) {
  const url = wardrobeBackgrounds[name];
  document.documentElement.style.setProperty('--wardrobe-background', url ? `url("${url}")` : 'none');
  localStorage.setItem(WARDROBE_BG_KEY, name);
}

const getSavedWardrobeBackground = () => {
  const saved = localStorage.getItem(WARDROBE_BG_KEY);
  if (saved === NO_WARDROBE_BACKGROUND || (saved && wardrobeBackgrounds[saved])) return saved;
  return wardrobeBackgrounds[DEFAULT_WARDROBE_BACKGROUND] ? DEFAULT_WARDROBE_BACKGROUND : NO_WARDROBE_BACKGROUND;
};

const getSavedTheme = () => {
  const saved = localStorage.getItem(THEME_KEY);
  return saved && themeCss[saved] ? saved : DEFAULT_THEME;
};

const getSavedWallpaper = () => {
  const saved = localStorage.getItem(WALLPAPER_KEY);
  if (saved && wallpapers[saved]) return saved;
  return wallpapers[DEFAULT_WALLPAPER] ? DEFAULT_WALLPAPER : wallpaperNames[0];
};

// call once at start up (main.tsx) so the saved look is there before anything is drawn
export function applySavedAppearance() {
  applyTheme(getSavedTheme());
  const wallpaper = getSavedWallpaper();
  if (wallpaper) applyWallpaper(wallpaper);
  applyWardrobeBackground(getSavedWardrobeBackground());
}

// ---------- the window ----------
interface AppearanceProps {
  onClose: () => void;
}

export default function Appearance(props: AppearanceProps) {
  const [theme, setTheme] = useState<string>(getSavedTheme());
  const [wallpaper, setWallpaper] = useState<string>(getSavedWallpaper());
  const [wardrobeBackground, setWardrobeBackground] = useState<string>(getSavedWardrobeBackground());

  const handleThemeChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const name = themeNames.find((n) => prettify(n) === event.target.value);
    if (!name) return;
    setTheme(name);
    applyTheme(name);
  };

  const handleWallpaperChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const name = wallpaperNames.find((n) => prettify(n) === event.target.value);
    if (!name) return;
    setWallpaper(name);
    applyWallpaper(name);
  };

  const handleWardrobeBackgroundChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const name = wardrobeBackgroundNames.find((n) => wardrobeBackgroundLabel(n) === event.target.value);
    if (!name) return;
    setWardrobeBackground(name);
    applyWardrobeBackground(name);
  };

  return (
    <Modal
      className="appearance-modal"
      width="460px"
      icon={<Winpopup3 variant="16x16_4" />}
      title="Appearance"
      // legacyTranslate: false keeps the start position and the dragging on the same CSS property. Without it the
      // drag library sets the start position with "translate" but drags with "transform", so the first drag counts
      // the start position twice and the window jumps.
      dragOptions={{ defaultPosition: { x: 140, y: 60 }, legacyTranslate: false }}
      titleBarOptions={[<TitleBar.Close key="close" onClick={props.onClose} />]}
      buttons={[{ value: 'Close', onClick: props.onClose }]}
      buttonsAlignment="flex-end"
    >
      <div className="appearance-content">
        {/* little computer showing the chosen wallpaper; its colours follow the chosen theme */}
        <div className="monitor">
          <div className="monitor-body">
            <div
              className="monitor-screen"
              style={wallpapers[wallpaper] ? { backgroundImage: `url("${wallpapers[wallpaper]}")` } : undefined}
            >
              {/* tiny wardrobe window on the computer, showing the chosen wardrobe background */}
              <div className="mini-window">
                <div className="mini-window-title">Wardrobe</div>
                <div
                  className="mini-window-body"
                  style={wardrobeBackgrounds[wardrobeBackground] ? { backgroundImage: `url("${wardrobeBackgrounds[wardrobeBackground]}")` } : undefined}
                />
              </div>
            </div>
            <div className="monitor-led" />
          </div>
          <div className="monitor-neck" />
          <div className="monitor-base" />
        </div>

        <Fieldset legend="Wallpaper:" className="appearance-fieldset">
          <Dropdown
            className="appearance-dropdown"
            options={wallpaperNames.map(prettify)}
            value={prettify(wallpaper)}
            onChange={handleWallpaperChange}
          />
        </Fieldset>

        <Fieldset legend="Wardrobe background:" className="appearance-fieldset">
          <Dropdown
            className="appearance-dropdown"
            options={wardrobeBackgroundNames.map(wardrobeBackgroundLabel)}
            value={wardrobeBackgroundLabel(wardrobeBackground)}
            onChange={handleWardrobeBackgroundChange}
          />
        </Fieldset>

        <Fieldset legend="Theme:" className="appearance-fieldset">
          <Dropdown
            className="appearance-dropdown"
            options={themeNames.map(prettify)}
            value={prettify(theme)}
            onChange={handleThemeChange}
          />
        </Fieldset>
      </div>
    </Modal>
  );
}

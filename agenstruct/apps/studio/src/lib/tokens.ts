/**
 * Design tokens shared between CSS (globals.css) and the 3D scene.
 * Keep the hex values in sync with @theme in globals.css.
 */
export const tokens = {
  aqua: "#74ffed",
  aquaDeep: "#2dd4c4",
  abyss: "#171f44",
  abyssSoft: "#1e2760",
  pink: "#ff81d1",
  ink: "#0b1020",
  mist: "#f4f7ff",
} as const;

export type TokenName = keyof typeof tokens;

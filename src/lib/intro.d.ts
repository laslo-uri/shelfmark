/** Types for intro.js (the file itself is plain JavaScript so every app can share the same copy). */
export function playIntro(options: {
  /** Remembers "already played" for this window. */
  id: string;
  /** Address of the logo image. */
  logo: string;
  /** The app name; with two parts, the second is drawn in the accent colour. */
  name: string | [string, string];
  slogan: string;
  accent?: string;
  /** Font for the name. Defaults to the page's own. */
  display?: string;
  /**
   * CSS selectors of the logo and name on the screen the app opens on. When given (and found),
   * the intro's logo and name glide into them instead of the curtain lifting.
   */
  handoff?: {
    logo?: string;
    name?: string;
    /** Everything else on that screen: held back, then faded in once the logo and name have passed. */
    rest?: string;
  } | null;
}): Promise<void>;

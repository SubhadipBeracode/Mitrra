// export const lightColors = {
//   primary: '#2086b9',
//   secondary: '#00B894',
//   background: '#FFFFFF',
//   surface: '#F5F5F5',
//   text: '#1A1A1A',
//   textMuted: '#6E6E6E',
//   border: '#E0E0E0',
//   danger: '#db230f',
// };

// export const darkColors = {
//   primary: '#2086b9',
//   secondary: '#00CEC9',
//   background: '#000000',
//   surface: '#1E1E1E',
//   text: '#F5F5F5',
//   textMuted: '#aba6a6',
//   border: '#2C2C2C',
//   danger: '#be2020',
//   bottom:'#0155ff'
// };
/**
 * Palette: calm, editorial, dark-first.
 *
 * - Neutrals are warm (like ink on paper) so long reading/listening sessions feel soft.
 * - `brand` is your logo blue (#2086b9), untouched. Use it for logo, illustrations and
 *   large fills. Use `primary` for anything with text, links, icons and buttons, because it
 *   is the same blue tuned per theme to pass WCAG AA (4.5:1).
 * - `secondary` is a muted brass. Use it sparingly: now-playing, unplayed dot, highlights.
 *
 * Both themes expose the SAME keys, so `colors.x` is never undefined in one theme.
 * Contrast ratios (text/UI pairs) were calculated, not eyeballed. See the notes in the reply.
 */

export const darkColors = {
  // surfaces
  background: '#14120F',
  surface: '#201D19',
  surfaceElevated: '#2B2721',
  border: '#38332C',

  // text
  text: '#F2ECE3',
  textMuted: '#CFC8BA', // brightened from #A99F92 — grey labels read too dim; still clearly secondary to `text`

  // brand + actions
  brand: '#2086b9',
  primary: '#4DA9DB',
  onPrimary: '#0C1A22',
  secondary: '#E2B65C',
  onSecondary: '#1A1305',

  // status
  success: '#63B88C',
  warning: '#E6A93E',
  danger: '#C8412F', // fill (swipe-to-delete, destructive buttons)
  onDanger: '#FFFFFF',
  dangerText: '#F27A6A', // text/icons on dark surfaces

  // navigation
  tabBar: '#1A1713',
  tabActive: '#4DA9DB',
  tabInactive: '#CFC8BA',

  // snackbar / toast (inverse of the theme so it always stands out)
  inverseSurface: '#F2ECE3',
  inverseText: '#14120F',
  inverseAction: '#17719C',

  // DEPRECATED alias so existing `colors.bottom` code keeps working. Replace with `tabBar`.
  bottom: '#1A1713',
};

export const lightColors = {
  // surfaces
  background: '#F3F1EE',
  surface: '#FFFFFF',
  surfaceElevated: '#EBE7E1',
  border: '#DAD4CB',

  // text
  text: '#1C1915',
  textMuted: '#756E63', // slightly lightened from #6A6259; kept dark enough to stay readable on white surfaces

  // brand + actions
  brand: '#2086b9',
  primary: '#17719C',
  onPrimary: '#FFFFFF',
  secondary: '#8A5F0A',
  onSecondary: '#FFFFFF',

  // status
  success: '#1E7A4C',
  warning: '#8F5B00',
  danger: '#B3261E',
  onDanger: '#FFFFFF',
  dangerText: '#B3261E',

  // navigation
  tabBar: '#FFFFFF',
  tabActive: '#17719C',
  tabInactive: '#6A6259',

  // snackbar / toast
  inverseSurface: '#1C1915',
  inverseText: '#F2ECE3',
  inverseAction: '#4DA9DB',

  // DEPRECATED alias, see above.
  bottom: '#FFFFFF',
};
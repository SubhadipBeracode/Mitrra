import { StyleSheet } from 'react-native';
import { useAppTheme } from '../theme/useAppTheme';
import { GrainGradient } from './ui/grain';

// ExpoKit grain-gradient background, tinted to Mitrra's palette per mode.
// Same API as before ({children}) — screens unchanged functionally.
export default function ScreenGradientBackground({ children }) {
  const { colors, mode } = useAppTheme();

  const grainColors =
    mode === 'dark'
      ? [colors.background, '#16283F', '#241C10', '#101E33']
      : [colors.background, '#DCE8F2', '#F2E7D3', '#E8EEF4'];

  return (
    <GrainGradient colors={grainColors} grain={0.3} seed={1} style={styles.root}>
      {children}
    </GrainGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

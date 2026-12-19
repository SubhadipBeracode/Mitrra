import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useAppTheme } from '../../theme/useAppTheme';
import ScreenGradientBackground from '../../components/ScreenGradientBackground';

export default function Terms() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/about');
  };

  return (
    <ScreenGradientBackground>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backButton} onPress={goBack} accessibilityRole="button" accessibilityLabel="Go back">
            <ChevronLeft color={colors.text} size={28} />
          </TouchableOpacity>
          <Text style={styles.topBarTitle}>Terms of Service</Text>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={styles.bodyText}>
            By using Mitrra, you agree to use the app for personal, non-commercial purposes only.
            {'\n\n'}
            Content generated through this app is created using third-party AI services and is provided
            "as is" without warranty of accuracy. You are responsible for verifying any information before
            acting on it.
            {'\n\n'}
            We reserve the right to update these terms at any time. Continued use of the app after changes
            constitutes acceptance of the updated terms.
            {'\n\n'}
            (Replace this placeholder text with your actual Terms of Service before publishing the app.)
          </Text>
        </ScrollView>
      </View>
    </ScreenGradientBackground>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      paddingTop: 50,
      paddingHorizontal: 20,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 20,
    },
    backButton: { width: 44, height: 44, alignItems: 'flex-start', justifyContent: 'center' },
    topBarTitle: {
      color: colors.text,
      fontSize: 17,
      fontWeight: '700',
    },
    bodyText: {
      color: colors.textMuted,
      fontSize: 14,
      lineHeight: 22,
    },
  });
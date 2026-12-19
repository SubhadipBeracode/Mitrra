import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { Rss, Instagram, Youtube, Linkedin, Twitter, Facebook, Globe, Trash2, Sparkles } from 'lucide-react-native';
import { useAppTheme } from '../theme/useAppTheme';

const platformIcons = {
  Instagram,
  YouTube: Youtube,
  LinkedIn: Linkedin,
  X: Twitter,
  Facebook,
  Website: Globe,
};

export default function TopicItemRow({ item, onDelete, onGenerate, isGenerating, disableGenerate }) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  const Icon = item.type === 'RSS' ? Rss : (platformIcons[item.platform] || Globe);
  const generateDisabled = isGenerating || disableGenerate;

  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <Icon color={colors.primary} size={18} />
        <View style={styles.textGroup}>
          <Text style={styles.url} numberOfLines={1}>{item.url}</Text>
          <Text style={styles.type}>{item.type === 'RSS' ? 'RSS Feed' : item.platform}</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.generateButton, generateDisabled && styles.generateButtonDisabled]}
          onPress={onGenerate}
          disabled={generateDisabled}
          accessibilityRole="button"
          accessibilityLabel={`Generate episode from ${item.url}`}
          accessibilityHint="Creates a short podcast episode using only this source"
          accessibilityState={{ disabled: generateDisabled, busy: isGenerating }}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        >
          {isGenerating ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Sparkles color={colors.primary} size={19} />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.iconButton}
          onPress={onDelete}
          accessibilityRole="button"
          accessibilityLabel={`Remove source ${item.url}`}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        >
          <Trash2 color={colors.dangerText} size={18} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.surface,
      borderRadius: 12,
      paddingVertical: 10,
      paddingLeft: 14,
      paddingRight: 6,
      marginVertical: 5,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
    },
    left: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      flex: 1,
      marginRight: 8,
    },
    textGroup: {
      flex: 1,
    },
    url: {
      color: colors.text,
      fontSize: 13,
      fontWeight: '600',
    },
    type: {
      color: colors.textMuted,
      fontSize: 11,
      marginTop: 2,
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    // Icon only — no box/border. The 44px touch area is invisible, only the icon shows.
    generateButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    generateButtonDisabled: { opacity: 0.45 },
    iconButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });

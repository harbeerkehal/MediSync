import { View, StyleSheet } from "react-native";
import { Surface, Text, IconButton } from "react-native-paper";
import { colors } from "../styles/CommonStyles";

const DashboardCard = ({ title, value, icon, onPress }) => {
  return (
    <Surface style={styles.card} elevation={2}>
      <IconButton icon={icon} size={24} style={styles.icon} />
      <View style={styles.content}>
        <Text variant="labelLarge" style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text variant="titleLarge" style={styles.value} numberOfLines={1}>
          {value}
        </Text>
      </View>
    </Surface>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 12,
    margin: 8,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    width: "45%",
    minHeight: 80,
    elevation: 2,
  },
  icon: {
    margin: 0,
    marginRight: 4,
    color: colors.icon,
  },
  content: {
    flex: 1,
  },
  title: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  value: {
    fontWeight: "bold",
    color: colors.text,
    fontSize: 20,
  },
});

export default DashboardCard;

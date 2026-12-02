import { View, StyleSheet } from "react-native";
import { Text, Surface, Button } from "react-native-paper";
import AntDesign from "@expo/vector-icons/AntDesign";
import { useUser } from "../context/UserContext";
import { useNavigation } from "@react-navigation/native";
import { colors } from "../styles/CommonStyles";

const Header = () => {
  const { user, logout } = useUser();
  const navigation = useNavigation();

  const handleLogout = () => {
    logout();
    // Navigate to the Login page; using replace prevents the user from going back
    navigation.replace("Login");
  };

  return (
    <Surface style={styles.header} elevation={2}>
      <View style={styles.container}>
        <View style={styles.userInfo}>
          <Text variant="titleLarge" style={styles.userName}>
            {user?.name || "Guest"}
          </Text>
          <Text variant="bodyMedium" style={styles.role}>
            {user?.role || "User"}
          </Text>
        </View>

        {/* Logout button */}
        <Button 
          mode="outlined" 
          onPress={handleLogout} 
          style={styles.logoutButton}
          textColor={colors.primary}
        >
          Logout
        </Button>

        <AntDesign
          name="user"
          size={30}
          color={colors.icon}
          style={styles.profilePic}
        />
      </View>
    </Surface>
  );
};

const styles = StyleSheet.create({
  header: {
    width: "100%",
    padding: 16,
    backgroundColor: colors.surface,
    elevation: 2,
  },
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontWeight: "bold",
    color: colors.text,
  },
  role: {
    color: colors.textSecondary,
  },
  logoutButton: {
    marginHorizontal: 8,
    borderRadius: 8,
    borderColor: colors.border,
  },
  profilePic: {
    borderRadius: 20,
    marginRight: 16,
    color: colors.icon,
  },
});

export default Header;

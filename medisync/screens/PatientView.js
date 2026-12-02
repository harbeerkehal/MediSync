import { SafeAreaView, ScrollView, View, StyleSheet } from "react-native";
import { Text, Card, Button } from "react-native-paper";
import Header from "../components/Header";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import PatientQuestionnaire from "../components/PatientQuestionnaire";
import { commonStyles, colors } from "../styles/CommonStyles";

const PatientView = ({ route, navigation }) => {
  const { user } = route.params; // Logged-in user's data (must have role === "patient")

  const displayValue = (value) => {
    if (!value || (typeof value === "string" && value.trim() === "")) {
      return "Not provided";
    }
    return value;
  };

  // Simple date formatting
  const formatDate = (dateString) => {
    if (!dateString) return "Not provided";
    try {
      const dateObj = new Date(dateString);
      if (isNaN(dateObj)) return "Not provided";
      // Convert to local date string, e.g. "3/13/2025"
      return dateObj.toLocaleDateString();
    } catch {
      return "Not provided";
    }
  };

  return (
    <SafeAreaView style={commonStyles.container}>
      <Header />
      <ScrollView style={commonStyles.scrollView}>
        <View style={commonStyles.content}>
          {/* Patient Info Card */}
          <Card style={commonStyles.card} elevation={4}>
            <Card.Content>
              <View style={styles.fieldContainer}>
                <MaterialCommunityIcons
                  name="card-account-details"
                  size={24}
                  color={colors.icon}
                />
                <Text style={styles.fieldText}>
                  Patient ID: {displayValue(user.id)}
                </Text>
              </View>

              <View style={styles.fieldContainer}>
                <MaterialCommunityIcons
                  name="account"
                  size={24}
                  color={colors.icon}
                />
                <Text style={styles.fieldText}>
                  Name: {displayValue(user.name)}
                </Text>
              </View>

              <View style={styles.fieldContainer}>
                <MaterialCommunityIcons
                  name="calendar"
                  size={24}
                  color={colors.icon}
                />
                <Text style={styles.fieldText}>
                  Date of Birth: {formatDate(user.dob)}
                </Text>
              </View>

              <View style={styles.fieldContainer}>
                <MaterialCommunityIcons
                  name="phone"
                  size={24}
                  color={colors.icon}
                />
                <Text style={styles.fieldText}>
                  Phone: {displayValue(user.phone_number)}
                </Text>
              </View>

              <View style={styles.fieldContainer}>
                <MaterialCommunityIcons
                  name="email"
                  size={24}
                  color={colors.icon}
                />
                <Text style={styles.fieldText}>
                  Email: {displayValue(user.email)}
                </Text>
              </View>

              <View style={styles.fieldContainer}>
                <MaterialCommunityIcons
                  name="home"
                  size={24}
                  color={colors.icon}
                />
                <Text style={styles.fieldText}>
                  Address: {displayValue(user.address)}
                </Text>
              </View>

              <View style={styles.fieldContainer}>
                <MaterialCommunityIcons
                  name="account-group"
                  size={24}
                  color={colors.icon}
                />
                <Text style={styles.fieldText}>
                  Family Member: {displayValue(user.family_member_name)}
                </Text>
              </View>
            </Card.Content>
          </Card>

          {/* Medical History Section */}
          <Card style={commonStyles.card} elevation={4}>
            <Card.Content>
              <PatientQuestionnaire patientId={user.id} />
            </Card.Content>
          </Card>

          {/* Book Appointment Button */}
          <Button
            mode="contained"
            icon="calendar"
            style={styles.appointmentButton}
            buttonColor={colors.primary}
            textColor={colors.white}
            onPress={() => navigation.navigate("Schedule")}
          >
            Book Appointment
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  fieldContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 12,
  },
  fieldText: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
  },
  appointmentButton: {
    borderRadius: 8,
    marginTop: 16,
    marginHorizontal: 8,
  },
});

export default PatientView;

import {
  View,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  Platform,
  TouchableOpacity,
} from "react-native";
import { Text, Button, Card, IconButton, TextInput } from "react-native-paper";
import Header from "../components/Header";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import { API_URL } from "../config/constants";
import { formatPhoneNumber } from "../utils/formatters";
import DateTimePicker from "@react-native-community/datetimepicker";
import PatientQuestionnaire from "../components/PatientQuestionnaire";
import DocumentManager from "../components/DocumentManager";
import { commonStyles, colors } from "../styles/CommonStyles";

// Helper functions for consistent date handling
const formatDateForAPI = (date) => {
  if (!date || !(date instanceof Date) || isNaN(date)) {
    return "";
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatDateForDisplay = (dateValue) => {
  if (!dateValue) return "Not provided";
  try {
    if (dateValue instanceof Date && !isNaN(dateValue)) {
      return dateValue.toLocaleDateString();
    }
    if (typeof dateValue === "string") {
      if (dateValue.match(/^\d{4}-\d{2}-\d{2}$/)) {
        const [year, month, day] = dateValue.split("-");
        const date = new Date(year, parseInt(month) - 1, day);
        return !isNaN(date) ? date.toLocaleDateString() : "Not provided";
      }
      const date = new Date(dateValue);
      return !isNaN(date) ? date.toLocaleDateString() : "Not provided";
    }
    return "Not provided";
  } catch (e) {
    console.error("Date formatting error:", e);
    return "Not provided";
  }
};

const parseInputDate = (dateString) => {
  if (!dateString) return null;
  try {
    if (dateString.match(/^\d{4}-\d{2}-\d{2}$/)) {
      const [year, month, day] = dateString.split("-");
      return new Date(year, parseInt(month) - 1, parseInt(day));
    }
    const date = new Date(dateString);
    return !isNaN(date) ? date : null;
  } catch (e) {
    console.error("Date parsing error:", e);
    return null;
  }
};

const PatientProfile = ({ route, navigation }) => {
  const { patient } = route.params;
  const [isEditing, setIsEditing] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // States for delete functionality
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Initialize the date properly
  const initializeDate = () => {
    if (patient.dob) {
      if (patient.dob instanceof Date && !isNaN(patient.dob)) {
        return patient.dob;
      }
      if (typeof patient.dob === "string") {
        const parsedDate = parseInputDate(patient.dob);
        if (parsedDate) return parsedDate;
      }
    }
    return new Date();
  };

  const [formData, setFormData] = useState({
    name: patient.name || "",
    phone_number: patient.phone_number || "",
    email: patient.email || "",
    address: patient.address || "",
    family_member_name: patient.family_member_name || "",
    dob: initializeDate(),
  });

  const [errors, setErrors] = useState({});

  const handleChange = (field, value) => {
    if (field === "phone_number") {
      value = formatPhoneNumber(value);
    }
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: null,
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Invalid email format";
    }
    if (formData.phone_number) {
      const cleanNumber = formData.phone_number.replace(/\D/g, "");
      if (cleanNumber.length !== 10) {
        newErrors.phone_number = "Phone number must be 10 digits";
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }
    try {
      const dateToSave = formatDateForAPI(formData.dob);
      const response = await fetch(`${API_URL}/patients/${patient.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          dob: dateToSave,
          phone_number: formData.phone_number.replace(/\D/g, ""),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to update patient");
      }
      Alert.alert("Success", "Patient information updated successfully");
      setIsEditing(false);
      navigation.setParams({
        patient: {
          ...patient,
          ...formData,
          dob: dateToSave,
        },
      });
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to update patient");
    }
  };

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(Platform.OS === "ios");
    if (selectedDate && !isNaN(selectedDate)) {
      setFormData((prev) => ({
        ...prev,
        dob: selectedDate,
      }));
    }
  };

  const CrossPlatformDatePicker = () => {
    if (Platform.OS === "web") {
      return (
        <View style={styles.fieldContainer}>
          <MaterialCommunityIcons name="calendar" size={24} color={colors.icon} />
          <View style={styles.inputContainer}>
            {isEditing ? (
              <>
                <Text style={styles.inputLabel}>Date of Birth</Text>
                <input
                  type="date"
                  value={formatDateForAPI(formData.dob)}
                  onChange={(e) => {
                    if (e.target.value) {
                      const newDate = parseInputDate(e.target.value);
                      if (newDate) handleChange("dob", newDate);
                    }
                  }}
                  style={{
                    height: 56,
                    width: "100%",
                    borderRadius: 4,
                    border: `1px solid ${errors.dob ? colors.error : colors.border}`,
                    paddingLeft: 12,
                    fontSize: 16,
                  }}
                />
              </>
            ) : (
              <Text variant="bodyLarge" style={styles.fieldText}>
                Date of Birth: {formatDateForDisplay(formData.dob)}
              </Text>
            )}
          </View>
        </View>
      );
    }
    return (
      <View style={styles.fieldContainer}>
        <MaterialCommunityIcons name="calendar" size={24} color={colors.icon} />
        <View style={styles.inputContainer}>
          {isEditing ? (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setShowDatePicker(true)}
              style={{ width: "100%" }}
            >
              <TextInput
                mode="outlined"
                label="Date of Birth"
                value={formatDateForDisplay(formData.dob)}
                style={[styles.input, { backgroundColor: colors.surface }]}
                error={!!errors.dob}
                editable={false}
                right={<TextInput.Icon icon="calendar" />}
              />
            </TouchableOpacity>
          ) : (
            <Text variant="bodyLarge" style={styles.fieldText}>
              Date of Birth: {formatDateForDisplay(formData.dob)}
            </Text>
          )}
          {showDatePicker && (
            <DateTimePicker
              testID="dateTimePicker"
              value={
                formData.dob instanceof Date && !isNaN(formData.dob)
                  ? formData.dob
                  : new Date()
              }
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={onDateChange}
              maximumDate={new Date()}
            />
          )}
        </View>
      </View>
    );
  };

  const renderDatePicker = CrossPlatformDatePicker;

  const renderField = (icon, label, value, field) => {
    return (
      <View style={styles.fieldContainer}>
        <MaterialCommunityIcons name={icon} size={24} color={colors.icon} />
        {isEditing ? (
          <View style={styles.inputContainer}>
            <TextInput
              mode="outlined"
              label={label}
              value={formData[field]}
              onChangeText={(text) => handleChange(field, text)}
              style={styles.input}
              error={!!errors[field]}
              keyboardType={field === "phone_number" ? "phone-pad" : "default"}
              autoCapitalize={field === "email" ? "none" : "sentences"}
            />
            {errors[field] && (
              <Text style={styles.errorText}>{errors[field]}</Text>
            )}
          </View>
        ) : (
          <Text variant="bodyLarge" style={styles.fieldText}>
            {label}: {value || "Not provided"}
          </Text>
        )}
      </View>
    );
  };

  // Direct delete (no confirmation prompt)
  const handleDelete = async () => {
    try {
      setDeleteLoading(true);
      const response = await fetch(`${API_URL}/patients/${patient.id}`, {
        method: "DELETE",
      });
      console.log("Response status:", response.status);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to delete patient");
      }
      Alert.alert("Success", "Patient deleted successfully", [
        {
          text: "OK",
          onPress: () => navigation.navigate("AllPatients"),
        },
      ]);
    } catch (error) {
      console.error("Error in deletion:", error);
      setDeleteError(error.message);
      Alert.alert("Error", error.message);
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <SafeAreaView style={commonStyles.container}>
      <Header />
      <ScrollView style={commonStyles.scrollView}>
        <View style={commonStyles.content}>
          <View style={commonStyles.titleContainer}>
            <View style={commonStyles.titleLeftContainer}>
              <IconButton
                icon="arrow-left"
                size={24}
                onPress={() => navigation.goBack()}
                iconColor={colors.icon}
              />
              <Text variant="headlineMedium" style={commonStyles.title}>
                Patient Profile
              </Text>
            </View>
            <IconButton
              icon={isEditing ? "close" : "pencil"}
              size={24}
              onPress={() => {
                if (isEditing) {
                  setFormData({
                    name: patient.name,
                    phone_number: patient.phone_number || "",
                    email: patient.email || "",
                    address: patient.address || "",
                    family_member_name: patient.family_member_name || "",
                    dob: new Date(patient.dob),
                  });
                  setErrors({});
                }
                setIsEditing(!isEditing);
              }}
              iconColor={colors.icon}
            />
          </View>

          <Card style={commonStyles.card}>
            <Card.Content>
              <View style={styles.fieldContainer}>
                <MaterialCommunityIcons
                  name="card-account-details"
                  size={24}
                  color={colors.icon}
                />
                <Text variant="bodyLarge" style={styles.fieldText}>
                  Patient ID: {patient.id}
                </Text>
              </View>
              {renderField("account", "Name", formData.name, "name")}
              {renderDatePicker()}
              {renderField("phone", "Phone", formData.phone_number, "phone_number")}
              {renderField("email", "Email", formData.email, "email")}
              {renderField("home", "Address", formData.address, "address")}
              {renderField(
                "account-group",
                "Family Member",
                formData.family_member_name,
                "family_member_name"
              )}
            </Card.Content>
          </Card>

          {isEditing && (
            <View style={commonStyles.buttonContainer}>
              <Button
                mode="outlined"
                onPress={() => setIsEditing(false)}
                style={commonStyles.button}
                textColor={colors.primary}
              >
                Cancel
              </Button>
              <Button
                mode="contained"
                onPress={handleSave}
                style={commonStyles.button}
                buttonColor={colors.primary}
              >
                Save Changes
              </Button>
            </View>
          )}

          <PatientQuestionnaire patientId={patient.id} />
          <DocumentManager patientId={patient.id} />

          <View style={[commonStyles.quickActions, styles.actionButtonsContainer]}>
            <Text
              variant="titleMedium"
              style={[commonStyles.summaryTitle, { color: colors.text }]}
            >
              Patient Actions
            </Text>
            <View style={commonStyles.actionButtons}>
              <Button
                mode="outlined"
                icon="calendar"
                style={commonStyles.actionButton}
                textColor={colors.primary}
                onPress={() => navigation.navigate("Schedule")}
              >
                Book Appointment
              </Button>
            </View>
          </View>

          {/* Delete Patient Button */}
          <View style={styles.deleteButtonContainer}>
            <Button
              mode="contained"
              icon="delete"
              style={styles.deleteButton}
              textColor={colors.white}
              onPress={handleDelete}
              loading={deleteLoading}
            >
              Delete Patient
            </Button>
          </View>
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
  inputContainer: {
    flex: 1,
  },
  fieldText: {
    flex: 1,
    color: colors.text,
  },
  errorText: {
    color: colors.error,
    fontSize: 12,
    marginTop: 4,
  },
  inputLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
    marginLeft: 4,
  },
  datePicker: {
    width: "100%",
    backgroundColor: colors.surface,
    marginTop: 8,
  },
  actionButtonsContainer: {
    marginTop: 16,
  },
  questionnaireText: {
    color: colors.primary,
    backgroundColor: "transparent",
  },
  deleteButtonContainer: {
    marginVertical: 20,
    alignItems: "center",
  },
  deleteButton: {
    backgroundColor: colors.error,
    width: "90%",
  },
});

export default PatientProfile;

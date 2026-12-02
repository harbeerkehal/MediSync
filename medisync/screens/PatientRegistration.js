import React, { useState } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  Alert,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import { TextInput, Button, Text, IconButton } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import Header from "../components/Header";
import DateTimePicker from "@react-native-community/datetimepicker";
import { formatPhoneNumber } from "../utils/formatters";
import { API_URL } from "../config/constants";
import { commonStyles, colors } from "../styles/CommonStyles";

const PatientRegistration = ({ navigation }) => {
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    dob: new Date(),
    family_member_name: "",
    phone_number: "",
    email: "",
    address: "",
    latitude: null,
    longitude: null,
  });

  const [errors, setErrors] = useState({});
  const [showDatePicker, setShowDatePicker] = useState(false);

  const handleChange = (name, value) => {
    if (name === "phone_number") {
      value = formatPhoneNumber(value);
    }
    setFormData({
      ...formData,
      [name]: value,
    });
    setErrors({
      ...errors,
      [name]: "",
    });
  };

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setFormData({
        ...formData,
        dob: selectedDate,
      });
    }
  };

  const showWebDatePicker = () => {
    const date = window.prompt(
      "Enter date (YYYY-MM-DD)",
      formData.dob.toISOString().substring(0, 10)
    );
    if (date) {
      const newDate = new Date(date);
      if (!isNaN(newDate.getTime())) {
        setFormData({ ...formData, dob: newDate });
      }
    }
  };

  const renderDatePicker = () => {
    if (Platform.OS === "web") {
      return (
        <View>
          <Text style={styles.inputLabel}>Date of Birth</Text>
          <input
            type="date"
            value={formData.dob ? formData.dob.toISOString().split("T")[0] : ""}
            onChange={(e) => {
              const newDate = new Date(e.target.value);
              if (!isNaN(newDate)) {
                setFormData({ ...formData, dob: newDate });
              }
            }}
            style={{
              height: 56,
              width: "100%",
              borderRadius: 4,
              border: `1px solid ${errors.dob ? "#B00020" : "#0000001f"}`,
              paddingLeft: 12,
              marginBottom: 12,
              fontSize: 16,
            }}
          />
        </View>
      );
    }

    return (
      <>
        <TextInput
          mode="flat"
          label="Date of Birth"
          value={formData.dob ? formData.dob.toLocaleDateString() : ""}
          onPressIn={() => setShowDatePicker(true)}
          style={styles.input}
          error={!!errors.dob}
          editable={false}
        />
        {showDatePicker && (
          <DateTimePicker
            value={formData.dob || new Date()}
            mode="date"
            display="default"
            onChange={onDateChange}
          />
        )}
      </>
    );
  };

  const validateForm = () => {
    let newErrors = {};

    if (!formData.id.trim()) newErrors.id = "Patient ID is required.";
    if (!formData.name.trim()) newErrors.name = "Full Name is required.";
    if (!formData.address.trim()) newErrors.address = "Address is required.";

    if (formData.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        newErrors.email = "Invalid email format.";
      }
    }

    if (formData.phone_number) {
      const cleanNumber = formData.phone_number.replace(/\D/g, "");
      if (cleanNumber.length !== 10) {
        newErrors.phone_number = "Phone number must be 10 digits.";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      const submissionData = {
        ...formData,
        phone_number: formData.phone_number.replace(/\D/g, ""),
      };

      const response = await fetch(`${API_URL}/patients`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(submissionData),
      });

      const data = await response.json();

      if (response.ok) {
        navigation.navigate("Dashboard", {
          showMessage: true,
          patientName: formData.name,
          patientId: formData.id,
        });
      } else {
        Alert.alert("Error", data.error || "Failed to register patient.");
      }
    } catch (error) {
      Alert.alert("Network Error", "Could not connect to server.");
    }
  };

  return (
    <SafeAreaView style={commonStyles.container}>
      <Header />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={commonStyles.scrollView}
          keyboardShouldPersistTaps="handled"
        >
          <View style={commonStyles.titleContainer}>
            <View style={commonStyles.titleLeftContainer}>
              <IconButton
                icon="arrow-left"
                size={24}
                onPress={() => navigation.navigate("Dashboard")}
                iconColor={colors.icon}
              />
              <Text variant="headlineMedium" style={commonStyles.title}>
                Register Patient
              </Text>
            </View>
          </View>

          <View style={[commonStyles.card, styles.content]}>
            <TextInput
              mode="outlined"
              label="Patient ID"
              value={formData.id}
              onChangeText={(text) => handleChange("id", text)}
              style={styles.input}
              error={!!errors.id}
              outlineColor={colors.border}
              activeOutlineColor={colors.primary}
            />
            {errors.id && <Text style={styles.errorText}>{errors.id}</Text>}

            <TextInput
              mode="outlined"
              label="Full Name"
              value={formData.name}
              onChangeText={(text) => handleChange("name", text)}
              style={styles.input}
              error={!!errors.name}
              outlineColor={colors.border}
              activeOutlineColor={colors.primary}
            />
            {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}

            {renderDatePicker()}
            {errors.dob && <Text style={styles.errorText}>{errors.dob}</Text>}

            <TextInput
              mode="outlined"
              label="Family Member (Optional)"
              value={formData.family_member_name}
              onChangeText={(text) => handleChange("family_member_name", text)}
              style={styles.input}
              outlineColor={colors.border}
              activeOutlineColor={colors.primary}
            />

            <TextInput
              mode="outlined"
              label="Phone Number"
              value={formData.phone_number}
              onChangeText={(text) => handleChange("phone_number", text)}
              keyboardType="phone-pad"
              style={styles.input}
              error={!!errors.phone_number}
              maxLength={15}
              outlineColor={colors.border}
              activeOutlineColor={colors.primary}
            />

            <TextInput
              mode="outlined"
              label="Email (Optional)"
              value={formData.email}
              onChangeText={(text) => handleChange("email", text)}
              keyboardType="email-address"
              style={styles.input}
              error={!!errors.email}
              autoCapitalize="none"
              outlineColor={colors.border}
              activeOutlineColor={colors.primary}
            />

            <TextInput
              mode="outlined"
              label="Address"
              value={formData.address}
              onChangeText={(text) => handleChange("address", text)}
              style={styles.input}
              error={!!errors.address}
              multiline
              outlineColor={colors.border}
              activeOutlineColor={colors.primary}
            />
            {errors.address && (
              <Text style={styles.errorText}>{errors.address}</Text>
            )}

            <View style={commonStyles.buttonContainer}>
              <Button
                mode="outlined"
                onPress={() => navigation.goBack()}
                style={commonStyles.outlinedButton}
                textColor={colors.primary}
              >
                Cancel
              </Button>
              <Button
                mode="contained"
                onPress={handleSubmit}
                style={commonStyles.button}
                buttonColor={colors.primary}
                textColor={colors.white}
              >
                Register
              </Button>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: 20,
    margin: 16,
  },
  input: {
    marginBottom: 12,
    backgroundColor: colors.surface,
  },
  errorText: {
    color: colors.error,
    fontSize: 12,
    marginTop: -8,
    marginBottom: 8,
    paddingLeft: 5,
  },
  inputLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
  },
});

export default PatientRegistration;

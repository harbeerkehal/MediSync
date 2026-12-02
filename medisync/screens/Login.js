import { useState } from "react";
import { ScrollView, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  TextInput,
  Button,
  Text,
  Provider as PaperProvider,
  Surface,
  HelperText,
} from "react-native-paper";
import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";
import * as Network from "expo-network";
import { loginStyles } from "../styles/LoginStyles";
import { API_URL } from "../config/constants";
import { useUser } from "../context/UserContext";
import { colors } from "../styles/CommonStyles";

// Function to check network connectivity and return API URL
const getApiUrl = async () => {
  try {
    const networkState = await Network.getNetworkStateAsync();
    if (!networkState.isConnected) {
      throw new Error("No internet connection");
    }
    console.log("Using API URL:", API_URL);
    return API_URL;
  } catch (error) {
    console.error("Network Error:", error);
    Alert.alert("Network Error", "Please check your internet connection and try again.");
    throw error;
  }
};

// Save token securely after successful login
const saveToken = async (token) => {
  try {
    await SecureStore.setItemAsync("userToken", token);
  } catch (error) {
    console.error("Error saving token", error);
  }
};

// Retrieve token for biometric login
const getToken = async () => {
  try {
    return await SecureStore.getItemAsync("userToken");
  } catch (error) {
    console.error("Error getting token", error);
    return null;
  }
};

const LoginScreen = ({ navigation }) => {
  const { login } = useUser();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isPatientLogin, setIsPatientLogin] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    name: "",
    role: "",
    worker_id: "",
    phone_number: "",
    patient_id: "",
  });

  // Handle regular login / signup / patient login
  const handleSubmit = async () => {
    setLoading(true);
    setError("");

    try {
      if (isPatientLogin) {
        const data = await patientLogin(formData.patient_id);
        navigation.navigate("PatientView", { user: data.patient });
      } else if (isLogin) {
        const data = await loginUser(formData);
        // Save token securely for future biometric login
        await saveToken(data.token);
        login(data.user, data.token);
        navigation.replace("Dashboard");
      } else {
        const data = await signupUser(formData);
        Alert.alert("Success", "Registration successful! You can now login.");
        setFormData({
          email: "",
          password: "",
          confirmPassword: "",
          name: "",
          role: "",
          worker_id: "",
          phone_number: "",
          patient_id: "",
        });
        setTimeout(() => setIsLogin(true), 1000);
      }
    } catch (err) {
      setError(err.message || "An error occurred");
      Alert.alert("Error", err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  // Handle biometric login
  const handleBiometricAuth = async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      if (!hasHardware) {
        Alert.alert("Error", "Biometric authentication is not available on this device.");
        return;
      }
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!isEnrolled) {
        Alert.alert("Error", "No biometrics found. Please enroll in your device settings.");
        return;
      }
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Login with Face Recognition",
        fallbackLabel: "Enter Password",
      });
      if (result.success) {
        // Retrieve the saved token after successful biometric check
        const storedToken = await getToken();
        if (storedToken) {
          // For this demo, we assume the token is valid.
          login({ name: "Biometric User" }, storedToken);
          navigation.replace("Dashboard");
        } else {
          Alert.alert("Error", "No saved credentials found. Please login with email and password first.");
        }
      } else {
        Alert.alert("Authentication Failed", "Unable to authenticate using biometrics.");
      }
    } catch (error) {
      console.error("Biometric auth error:", error);
      Alert.alert("Error", "An error occurred during biometric authentication.");
    }
  };

  const handleChange = (name, value) => {
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  return (
    <PaperProvider>
      <SafeAreaView style={loginStyles.container}>
        <ScrollView contentContainerStyle={loginStyles.scrollContent}>
          <Surface style={[loginStyles.card, { backgroundColor: colors.surface }]}>
            <Text style={[loginStyles.title, { color: colors.text }]}>
              {isPatientLogin ? "Patient Login" : (isLogin ? "Login" : "Sign Up")}
            </Text>

            {error ? (
              <HelperText type="error" visible={true} style={{ color: colors.error }}>
                {error}
              </HelperText>
            ) : null}

            {isPatientLogin ? (
              <TextInput
                style={loginStyles.input}
                mode="outlined"
                label="Patient ID"
                value={formData.patient_id}
                onChangeText={(text) => handleChange("patient_id", text)}
                outlineColor={colors.border}
                activeOutlineColor={colors.primary}
                textColor={colors.text}
                theme={{ colors: { onSurfaceVariant: colors.text } }}
              />
            ) : (
              <>
                <TextInput
                  style={loginStyles.input}
                  mode="outlined"
                  label="Email"
                  value={formData.email}
                  onChangeText={(text) => handleChange("email", text)}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  outlineColor={colors.border}
                  activeOutlineColor={colors.primary}
                  textColor={colors.text}
                  theme={{ colors: { onSurfaceVariant: colors.text } }}
                />
                <TextInput
                  style={loginStyles.input}
                  mode="outlined"
                  label="Password"
                  value={formData.password}
                  onChangeText={(text) => handleChange("password", text)}
                  secureTextEntry
                  outlineColor={colors.border}
                  activeOutlineColor={colors.primary}
                  textColor={colors.text}
                  theme={{ colors: { onSurfaceVariant: colors.text } }}
                />
                {!isLogin && (
                  <>
                    <TextInput
                      style={loginStyles.input}
                      mode="outlined"
                      label="Confirm Password"
                      value={formData.confirmPassword}
                      onChangeText={(text) => handleChange("confirmPassword", text)}
                      secureTextEntry
                      outlineColor={colors.border}
                      activeOutlineColor={colors.primary}
                      textColor={colors.text}
                      theme={{ colors: { onSurfaceVariant: colors.text } }}
                    />
                    <TextInput
                      style={loginStyles.input}
                      mode="outlined"
                      label="Name"
                      value={formData.name}
                      onChangeText={(text) => handleChange("name", text)}
                      outlineColor={colors.border}
                      activeOutlineColor={colors.primary}
                      textColor={colors.text}
                      theme={{ colors: { onSurfaceVariant: colors.text } }}
                    />
                    <TextInput
                      style={loginStyles.input}
                      mode="outlined"
                      label="Phone Number"
                      value={formData.phone_number}
                      onChangeText={(text) => handleChange("phone_number", text)}
                      keyboardType="phone-pad"
                      outlineColor={colors.border}
                      activeOutlineColor={colors.primary}
                      textColor={colors.text}
                      theme={{ colors: { onSurfaceVariant: colors.text } }}
                    />
                    <TextInput
                      style={loginStyles.input}
                      mode="outlined"
                      label="Worker ID"
                      value={formData.worker_id}
                      onChangeText={(text) => handleChange("worker_id", text)}
                      outlineColor={colors.border}
                      activeOutlineColor={colors.primary}
                      textColor={colors.text}
                      theme={{ colors: { onSurfaceVariant: colors.text } }}
                    />
                    <TextInput
                      style={loginStyles.input}
                      mode="outlined"
                      label="Role"
                      value={formData.role}
                      onChangeText={(text) => handleChange("role", text)}
                      outlineColor={colors.border}
                      activeOutlineColor={colors.primary}
                      textColor={colors.text}
                      theme={{ colors: { onSurfaceVariant: colors.text } }}
                    />
                  </>
                )}
              </>
            )}

            <Button
              style={loginStyles.button}
              mode="contained"
              onPress={handleSubmit}
              loading={loading}
              buttonColor={colors.primary}
              textColor={colors.white}
            >
              {isPatientLogin ? "Patient Login" : isLogin ? "Login" : "Sign Up"}
            </Button>

            <Button
              style={loginStyles.button}
              mode="contained"
              onPress={handleBiometricAuth}
              buttonColor={colors.primary}
              textColor={colors.white}
            >
              Login with Face Recognition
            </Button>

            {/* Toggle buttons */}
            {isPatientLogin ? (
              <Button
                style={loginStyles.switchButton}
                mode="text"
                onPress={() => setIsPatientLogin(false)}
                textColor={colors.primary}
              >
                Switch to Regular Login
              </Button>
            ) : (
              <>
                <Button
                  style={loginStyles.switchButton}
                  mode="text"
                  onPress={() => setIsLogin(!isLogin)}
                  textColor={colors.primary}
                >
                  {isLogin
                    ? "Don't have an account? Sign Up"
                    : "Already have an account? Login"}
                </Button>
                <Button
                  style={loginStyles.switchButton}
                  mode="text"
                  onPress={() => setIsPatientLogin(true)}
                  textColor={colors.primary}
                >
                  Patient Login
                </Button>
              </>
            )}
          </Surface>
        </ScrollView>
      </SafeAreaView>
    </PaperProvider>
  );
};

const loginUser = async (credentials) => {
  try {
    const apiUrl = await getApiUrl();
    console.log("Attempting login to:", apiUrl);
    const response = await fetch(`${apiUrl}/users/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: credentials.email,
        password: credentials.password,
      }),
      timeout: 10000,
    });
    console.log("Response status:", response.status);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Login failed");
    }
    return data;
  } catch (error) {
    console.error("Login Error:", error);
    if (error.name === "AbortError") {
      throw new Error("Request timed out");
    }
    throw error;
  }
};

const signupUser = async (userData) => {
  try {
    if (userData.password !== userData.confirmPassword) {
      throw new Error("Passwords do not match");
    }
    const apiUrl = await getApiUrl();
    console.log("Attempting signup to:", apiUrl);
    const response = await fetch(`${apiUrl}/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: userData.email,
        password: userData.password,
        name: userData.name,
        role: userData.role,
        phone_number: userData.phone_number,
        worker_id: userData.worker_id,
      }),
      timeout: 10000,
    });
    console.log("Response status:", response.status);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Registration failed");
    }
    return data;
  } catch (error) {
    console.error("Signup Error:", error);
    if (error.name === "AbortError") {
      throw new Error("Request timed out");
    }
    throw error;
  }
};

const patientLogin = async (patient_id) => {
  const apiUrl = await getApiUrl();
  console.log("Attempting Patient Login to:", apiUrl);
  const response = await fetch(`${apiUrl}/patients/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ patient_id }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Patient login failed");
  }
  return data;
};

export default LoginScreen;

import { useState, useEffect } from "react";
import { View, StyleSheet, SafeAreaView, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import {
  Text,
  Card,
  ActivityIndicator,
  Button,
  IconButton,
  TextInput,
} from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Header from "../components/Header";
import { API_URL } from "../config/constants";
import { commonStyles, colors } from "../styles/CommonStyles";

const AllPatients = ({ navigation }) => {
  const [patients, setPatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/patients`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch patients");
      }
      setPatients(data);
      setFilteredPatients(data);
    } catch (err) {
      console.error("Error fetching patients:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredPatients(patients);
    } else {
      const lowerCaseQuery = searchQuery.toLowerCase();
      const filtered = patients.filter(
        (patient) =>
          patient.name.toLowerCase().includes(lowerCaseQuery) ||
          patient.id.toString().includes(lowerCaseQuery)
      );
      setFilteredPatients(filtered);
    }
  }, [searchQuery, patients]);

  const formatDateForDisplay = (dateString) => {
    if (!dateString) return "Not provided";
    try {
      if (dateString.match(/^\d{4}-\d{2}-\d{2}$/)) {
        const [year, month, day] = dateString.split("-");
        const date = new Date(
          parseInt(year),
          parseInt(month) - 1,
          parseInt(day)
        );
        return !isNaN(date) ? date.toLocaleDateString() : "Not provided";
      }
      const date = new Date(dateString);
      return !isNaN(date) ? date.toLocaleDateString() : "Not provided";
    } catch (e) {
      return "Not provided";
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={commonStyles.container}>
        <Header />
        <View style={commonStyles.loadingContainer}>
          <ActivityIndicator size="large" />
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={commonStyles.container}>
        <Header />
        <View style={commonStyles.errorContainer}>
          <Text variant="bodyLarge" style={styles.errorText}>
            {error}
          </Text>
          <Button mode="contained" onPress={fetchPatients}>
            Retry
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={commonStyles.container}>
      <Header />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView style={commonStyles.scrollView}>
          <View style={commonStyles.titleContainer}>
            <View style={commonStyles.titleLeftContainer}>
              <IconButton
                icon="arrow-left"
                size={24}
                onPress={() => navigation.navigate("Dashboard")}
                iconColor={colors.icon}
              />
              <Text variant="headlineMedium" style={commonStyles.title}>
                All Patients
              </Text>
            </View>
            <Button 
              mode="outlined"
              icon="refresh" 
              onPress={fetchPatients}
              style={styles.refreshButton}
              textColor={colors.primary}
            >
              Refresh
            </Button>
          </View>

          <View style={[commonStyles.card, styles.content]}>
            <TextInput
              label="Search Patients"
              placeholder="Enter patient name or ID"
              value={searchQuery}
              onChangeText={setSearchQuery}
              mode="outlined"
              style={styles.searchInput}
              outlineColor={colors.border}
              activeOutlineColor={colors.primary}
              textColor={colors.text}
              theme={{ colors: { onSurfaceVariant: colors.text } }}
            />

            {filteredPatients.length === 0 ? (
              <Text style={styles.noPatients}>No patients found</Text>
            ) : (
              filteredPatients.map((patient) => (
                <Card key={patient.id} style={[commonStyles.card, styles.patientCard]}>
                  <Card.Content>
                    <Text variant="headlineSmall" style={styles.cardName}>
                      {patient.name}
                    </Text>
                    <View style={styles.infoContainer}>
                      <View style={styles.infoRow}>
                        <MaterialCommunityIcons
                          name="card-account-details"
                          size={20}
                          color={colors.icon}
                        />
                        <Text variant="bodyMedium" style={styles.infoText}>
                          ID: {patient.id}
                        </Text>
                      </View>
                      <View style={styles.infoRow}>
                        <MaterialCommunityIcons
                          name="calendar"
                          size={20}
                          color={colors.icon}
                        />
                        <Text variant="bodyMedium" style={styles.infoText}>
                          DOB:{" "}
                          {patient.dob
                            ? formatDateForDisplay(patient.dob)
                            : "Not provided"}
                        </Text>
                      </View>
                      {patient.phone_number && (
                        <View style={styles.infoRow}>
                          <MaterialCommunityIcons
                            name="phone"
                            size={20}
                            color={colors.icon}
                          />
                          <Text variant="bodyMedium" style={styles.infoText}>
                            Phone: {patient.phone_number}
                          </Text>
                        </View>
                      )}
                      {patient.email && (
                        <View style={styles.infoRow}>
                          <MaterialCommunityIcons
                            name="email"
                            size={20}
                            color={colors.icon}
                          />
                          <Text variant="bodyMedium" style={styles.infoText}>
                            Email: {patient.email}
                          </Text>
                        </View>
                      )}
                      {patient.address && (
                        <View style={styles.infoRow}>
                          <MaterialCommunityIcons
                            name="home"
                            size={20}
                            color={colors.icon}
                          />
                          <Text variant="bodyMedium" style={styles.infoText}>
                            Address: {patient.address}
                          </Text>
                        </View>
                      )}
                    </View>
                    <Button
                      mode="contained"
                      style={styles.profileButton}
                      icon="account-details"
                      onPress={() =>
                        navigation.navigate("Patient Profile", { patient })
                      }
                      textColor={colors.white}
                    >
                      View Profile
                    </Button>
                  </Card.Content>
                </Card>
              ))
            )}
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
  searchInput: {
    marginBottom: 16,
    backgroundColor: colors.surface,
  },
  patientCard: {
    marginBottom: 12,
  },
  infoContainer: {
    gap: 8,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  errorText: {
    color: colors.error,
    marginBottom: 16,
    textAlign: "center",
  },
  noPatients: {
    textAlign: "center",
    marginTop: 32,
    fontSize: 16,
    color: colors.textSecondary,
  },
  profileButton: {
    borderRadius: 8,
    marginTop: 8,
    backgroundColor: colors.primary,
  },
  cardName: {
    fontWeight: "bold",
    marginBottom: 16,
    color: colors.text,
  },
  infoText: {
    color: colors.text,
    fontSize: 16,
  },
  refreshButton: {
    borderColor: colors.primary,
    borderRadius: 8,
  },
});

export default AllPatients;

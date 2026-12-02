import { View, StyleSheet, SafeAreaView, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Text, ActivityIndicator, Button, Menu, IconButton, Card } from 'react-native-paper';
import Header from '../components/Header';
import { useState, useEffect } from 'react';
import { API_URL } from '../config/constants';
import { commonStyles, colors } from '../styles/CommonStyles';

const AppointmentHistory = ({ navigation }) => {
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [menuVisible, setMenuVisible] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [patientsRes, appointmentsRes] = await Promise.all([
        fetch(`${API_URL}/patients`),
        fetch(`${API_URL}/appointments`)
      ]);
      
      const patientsData = await patientsRes.json();
      const appointmentsData = await appointmentsRes.json();
      
      setPatients(patientsData);
      setAppointments(appointmentsData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPatientAppointments = () => {
    if (!selectedPatient) return [];
    return appointments
      .filter(apt => apt.patient_id === selectedPatient.id)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  };

  const handleDelete = async (appointmentId) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/appointments/${appointmentId}`, {
        method: 'DELETE'
      });
      if (!response.ok) {
        throw new Error('Failed to delete appointment');
      }
      setAppointments((prev) => prev.filter((apt) => apt.appointment_id !== appointmentId));
    } catch (error) {
      console.error('Error deleting appointment:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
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
                Appointment History
              </Text>
            </View>
          </View>

          <View style={[commonStyles.card, styles.content]}>
            <Text variant="titleMedium" style={commonStyles.inputLabel}>Select Patient</Text>
            <Menu
              visible={menuVisible}
              onDismiss={() => setMenuVisible(false)}
              anchor={
                <Button 
                  mode="outlined" 
                  onPress={() => setMenuVisible(true)}
                  style={[commonStyles.dropdown, { borderColor: colors.primary }]}
                  textColor={colors.primary}
                >
                  {selectedPatient ? `${selectedPatient.id} - ${selectedPatient.name}` : "Select Patient"}
                </Button>
              }
            >
              {patients.map((patient) => (
                <Menu.Item
                  key={patient.id}
                  onPress={() => {
                    setSelectedPatient(patient);
                    setMenuVisible(false);
                  }}
                  title={`${patient.id} - ${patient.name}`}
                />
              ))}
            </Menu>

            {selectedPatient && (
              <View style={styles.historyContainer}>
                <Text variant="titleMedium" style={styles.sectionTitle}>
                  History for {selectedPatient.name}
                </Text>
                {getPatientAppointments().length > 0 ? (
                  getPatientAppointments().map((appointment) => (
                    <Card key={appointment.appointment_id} style={styles.appointmentCard}>
                      <Card.Content>
                        <Text variant="titleSmall" style={styles.date}>
                          {formatDate(appointment.date)}
                        </Text>
                        <Text variant="bodyMedium" style={styles.description}>
                          {appointment.description || 'No description'}
                        </Text>
                      </Card.Content>
                      <Card.Actions>
                      <IconButton 
                        icon="delete" 
                        onPress={() => handleDelete(appointment.appointment_id)} 
                      />
                      </Card.Actions>
                    </Card>
                  ))
                ) : (
                  <Text style={styles.noAppointments}>
                    No appointment history found for this patient.
                  </Text>
                )}
              </View>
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
  historyContainer: {
    marginTop: 24,
  },
  sectionTitle: {
    marginBottom: 16,
    fontWeight: "bold",
    color: colors.text,
  },
  appointmentCard: {
    marginBottom: 12,
    backgroundColor: colors.surface,
    borderRadius: 8,
    elevation: 2,
  },
  date: {
    marginBottom: 8,
    color: colors.textSecondary,
  },
  description: {
    color: colors.text,
  },
  noAppointments: {
    textAlign: 'center',
    color: colors.textSecondary,
    marginTop: 24,
    fontSize: 16,
  },
});

export default AppointmentHistory;

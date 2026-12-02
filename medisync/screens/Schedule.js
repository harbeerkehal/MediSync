import { View, StyleSheet, SafeAreaView, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Text, ActivityIndicator, Button, Menu, IconButton, TextInput, Card } from 'react-native-paper';
import Header from '../components/Header';
import { useState, useEffect } from 'react';
import CalendarStrip from 'react-native-calendar-strip';
import { API_URL } from '../config/constants';
import { commonStyles, colors } from '../styles/CommonStyles';

const Schedule = ({ navigation }) => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [description, setDescription] = useState('');
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    fetchPatients();
    fetchAppointments();
  }, []);

  const fetchPatients = async () => {
    try {
      const response = await fetch(`${API_URL}/patients`);
      const data = await response.json();
      setPatients(data);
    } catch (error) {
      console.error('Error fetching patients:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAppointments = async () => {
    try {
      const response = await fetch(`${API_URL}/appointments`);
      const data = await response.json();
      setAppointments(data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };

  const openMenu = () => setMenuVisible(true);
  const closeMenu = () => setMenuVisible(false);

  const getToday = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  };

  useEffect(() => {
    const today = getToday();
    if (selectedDate < today) {
      setSelectedDate(today);
    }
  }, []);

  const formatDate = (date) => {
    if (!date) return '';
    const dateObj = date._d || date;
    return new Date(dateObj).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getAppointmentsForDate = (date) => {
    return appointments.filter(appointment => {
      const appointmentDate = new Date(appointment.date);
      return appointmentDate.toDateString() === date.toDateString();
    });
  };

  const handleDateSelection = (date) => {
    const today = getToday();
    const selectedDate = date._d || date;
    
    if (selectedDate >= today) {
      setSelectedDate(selectedDate);
    } else {
      setSelectedDate(today);
    }
  };

  const handleSchedule = async () => {
    if (!selectedPatient || !selectedDate) return;

    try {
      const response = await fetch(`${API_URL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          date: selectedDate,
          description: description,
          patient_id: selectedPatient.id
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to schedule appointment');
      }

      const data = await response.json();
      navigation.navigate('Dashboard');
    } catch (error) {
      console.error('Error scheduling appointment:', error);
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

  return (
    <SafeAreaView style={commonStyles.container}>
      <Header />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView style={commonStyles.scrollView} keyboardShouldPersistTaps="handled">
          <View style={commonStyles.titleContainer}>
            <View style={commonStyles.titleLeftContainer}>
              <IconButton
                icon="arrow-left"
                size={24}
                onPress={() => navigation.navigate("Dashboard")}
                iconColor={colors.icon}
              />
              <Text variant="headlineMedium" style={commonStyles.title}>
                Schedule Appointment
              </Text>
            </View>
          </View>

          <View style={[commonStyles.card, styles.content]}>
            <Text variant="titleMedium" style={commonStyles.inputLabel}>Select Patient</Text>
            <View style={styles.patientSelector}>
              <Menu
                visible={menuVisible}
                onDismiss={closeMenu}
                anchor={
                  <Button 
                    mode="outlined" 
                    onPress={openMenu}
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
                      closeMenu();
                    }}
                    title={`${patient.id} - ${patient.name}`}
                  />
                ))}
              </Menu>
            </View>

            <Text variant="titleMedium" style={commonStyles.inputLabel}>Select Date</Text>
            <CalendarStrip
              style={styles.calendarStrip}
              calendarColor={'#fff'}
              dateNumberStyle={{...commonStyles.dateNumber, fontSize: 14}}
              dateNameStyle={{...commonStyles.dateName, fontSize: 12}}
              highlightDateNumberStyle={{...commonStyles.highlightDateNumber, fontSize: 14}}
              highlightDateNameStyle={{...commonStyles.highlightDateName, fontSize: 12}}
              disabledDateNameStyle={{...commonStyles.disabledDateName, fontSize: 12}}
              disabledDateNumberStyle={{...commonStyles.disabledDateNumber, fontSize: 14}}
              iconContainer={{flex: 0.1}}
              selectedDate={selectedDate}
              onDateSelected={handleDateSelection}
              minDate={getToday()}
              scrollable={true}
              showDayName={true}
              showDayNumber={true}
              showMonth={false}
              updateWeek={false}
              markedDates={appointments.map(apt => ({
                date: new Date(apt.date),
                dots: [{color: colors.primary}]
              }))}
              styleWeekend={true}
            />

            {getAppointmentsForDate(selectedDate).length > 0 && (
              <View style={commonStyles.existingAppointments}>
                <Text variant="titleMedium" style={commonStyles.inputLabel}>
                  Existing Appointments
                </Text>
                {getAppointmentsForDate(selectedDate).map((appointment) => (
                  <Card key={appointment.appointment_id} style={commonStyles.appointmentCard}>
                    <Card.Content>
                      <Text variant="titleSmall">
                        Patient ID: {appointment.patient_id}
                      </Text>
                      <Text variant="bodyMedium">
                        {appointment.description || 'No description'}
                      </Text>
                    </Card.Content>
                  </Card>
                ))}
              </View>
            )}

            {selectedPatient && (
              <View style={commonStyles.selectedInfo}>
                <Text variant="titleMedium" style={commonStyles.summaryTitle}>
                  Appointment Summary
                </Text>
                <Text style={commonStyles.summaryText}>
                  Patient: {selectedPatient.name}
                </Text>
                <Text style={commonStyles.summaryText}>
                  Date: {formatDate(selectedDate)}
                </Text>
                
                <Text variant="titleMedium" style={[commonStyles.inputLabel, { marginTop: 16 }]}>
                  Description
                </Text>
                <TextInput
                  mode="outlined"
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Enter appointment description"
                  multiline
                  numberOfLines={3}
                  style={styles.descriptionInput}
                />
              </View>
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
                onPress={handleSchedule}
                style={commonStyles.button}
                disabled={!selectedPatient}
                textColor={colors.white}
              >
                Schedule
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
  calendarStrip: {
    height: 100,
    marginBottom: 16,
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: colors.surface,
  },
  patientSelector: {
    marginBottom: 16,
  },
  descriptionInput: {
    marginTop: 8,
  },
});

export default Schedule;

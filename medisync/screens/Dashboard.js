import { View, SafeAreaView, ScrollView } from "react-native";
import { Text, Button, Snackbar, ActivityIndicator } from "react-native-paper";
import Header from "../components/Header";
import DashboardCard from "../components/DashboardCard";
import { useUser } from "../context/UserContext";
import { useState, useEffect } from "react";
import { API_URL } from '../config/constants';
import { commonStyles, colors } from '../styles/CommonStyles';

const Dashboard = ({ navigation, route }) => {
  const { user } = useUser();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalPatients: "...",
    activePatients: "...",
    todayAppointments: "...",
    pendingTasks: "...",
  });

  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");

  useEffect(() => {
    if (route.params?.showMessage) {
      setSnackbarMessage(
        `Patient ${route.params.patientName} has been successfully registered with ID: ${route.params.patientId}`
      );
      setSnackbarVisible(true);

      navigation.setParams({
        showMessage: undefined,
        patientName: undefined,
        patientId: undefined,
      });
    }
  }, [route.params]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [patientsRes, appointmentsRes] = await Promise.all([
          fetch(`${API_URL}/patients`),
          fetch(`${API_URL}/appointments`)
        ]);

        const patientsData = await patientsRes.json();
        const appointmentsData = await appointmentsRes.json();

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const nextWeek = new Date(today);
        nextWeek.setDate(nextWeek.getDate() + 7);

        const todayAppointments = appointmentsData.filter(apt => {
          const aptDate = new Date(apt.date);
          aptDate.setHours(0, 0, 0, 0);
          return aptDate.getTime() === today.getTime();
        }).length;

        const activeCases = appointmentsData.filter(apt => {
          const aptDate = new Date(apt.date);
          return aptDate >= today && aptDate <= nextWeek;
        }).length;

        const pastAppointments = appointmentsData.filter(apt => {
          const aptDate = new Date(apt.date);
          return aptDate < today;
        }).length;

        setStats({
          totalPatients: patientsData.length.toString(),
          activePatients: activeCases.toString(),
          todayAppointments: todayAppointments.toString(),
          pendingTasks: pastAppointments.toString()
        });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        setSnackbarMessage('Failed to load dashboard data');
        setSnackbarVisible(true);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={commonStyles.container}>
        <Header />
        <View style={commonStyles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={commonStyles.container}>
      <Header />
      <ScrollView style={commonStyles.scrollView}>
        <View style={commonStyles.welcomeSection}>
          <Text variant="headlineSmall" style={[commonStyles.title, { marginBottom: 8 }]}>
            Welcome back, {user?.name?.split(" ")[0] || "User"}
          </Text>
          <Text variant="bodyLarge" style={{ color: colors.textSecondary }}>
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </Text>
        </View>

        <View style={commonStyles.cardsContainer}>
          <DashboardCard
            title="Total Patients"
            value={stats.totalPatients}
            icon="account-group"
          />
          <DashboardCard
            title="Active Cases"
            value={stats.activePatients}
            icon="account-clock"
          />
          <DashboardCard
            title="Today's Appointments"
            value={stats.todayAppointments}
            icon="calendar-today"
          />
          <DashboardCard
            title="Pending Tasks"
            value={stats.pendingTasks}
            icon="clipboard-list"
          />
        </View>

        <View style={commonStyles.quickActions}>
          <Text variant="titleMedium" style={[commonStyles.summaryTitle, { color: colors.text }]}>
            Quick Actions
          </Text>
          <View style={commonStyles.actionButtons}>
            <View style={commonStyles.actionButtonRow}>
              <Button
                mode="outlined"
                icon="account-plus"
                style={commonStyles.actionButton}
                textColor={colors.primary}
                onPress={() => navigation.navigate("Patient Registration")}
              >
                New Patient
              </Button>
              <Button
                mode="outlined"
                icon="calendar-plus"
                style={commonStyles.actionButton}
                textColor={colors.primary}
                onPress={() => navigation.navigate("Schedule")}
              >
                Schedule
              </Button>
            </View>
            <View style={commonStyles.actionButtonRow}>
              <Button
                mode="outlined"
                icon="clipboard-text-outline"
                style={commonStyles.actionButton}
                textColor={colors.primary}
                onPress={() => navigation.navigate("Questionnaire")}
              >
                Questionnaire
              </Button>
            </View>
          </View>
        </View>

        <View style={commonStyles.quickActions}>
          <Text variant="titleMedium" style={[commonStyles.summaryTitle, { color: colors.text }]}>
            Patient Actions
          </Text>
          <View style={commonStyles.actionButtons}>
            <View style={commonStyles.actionButtonRow}>
              <Button
                mode="outlined"
                icon="chart-bar"
                style={commonStyles.actionButton}
                textColor={colors.primary}
                onPress={() => navigation.navigate("Analytics")}
              >
                Analytics
              </Button>
              <Button
                mode="outlined"
                icon="account-group"
                style={commonStyles.actionButton}
                textColor={colors.primary}
                onPress={() => navigation.navigate("All Patients")}
              >
                All Patients
              </Button>
            </View>
            <View style={commonStyles.actionButtonRow}>
              <Button
                mode="outlined"
                icon="history"
                style={commonStyles.actionButton}
                textColor={colors.primary}
                onPress={() => navigation.navigate("Appointment History")}
              >
                Appointment History
              </Button>
            </View>
          </View>
        </View>
      </ScrollView>

      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        action={{
          label: "OK",
          onPress: () => setSnackbarVisible(false),
          textColor: colors.primary
        }}
        duration={5000}
        style={{ backgroundColor: colors.surface }}
        theme={{ colors: { surface: colors.surface, text: colors.text } }}
      >
        {snackbarMessage}
      </Snackbar>
    </SafeAreaView>
  );
};

export default Dashboard;

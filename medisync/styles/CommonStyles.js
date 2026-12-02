import { StyleSheet } from "react-native";

export const colors = {
  primary: "#0d47a1",
  background: "#e8eaf6",
  surface: "#ffffff",
  text: "#000000",
  textSecondary: "#546e7a",
  border: "#90a4ae",
  icon: "#455a64",
  error: "#d32f2f",
  white: "#ffffff",
};

export const commonStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    position: "relative",
  },
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  card: {
    margin: 8,
    borderRadius: 12,
    elevation: 2,
    backgroundColor: colors.surface,
  },
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
  },
  titleLeftContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.text,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  inputLabel: {
    marginBottom: 8,
    color: colors.text,
    fontWeight: "600",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
    gap: 8,
  },
  button: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  outlinedButton: {
    flex: 1,
    borderColor: colors.primary,
  },
  buttonText: {
    color: colors.white,
  },
  dropdown: {
    marginBottom: 16,
  },
  // Calendar styles
  dateNumber: {
    color: colors.text,
  },
  dateName: {
    color: colors.text,
  },
  highlightDateNumber: {
    color: colors.primary,
    fontWeight: "bold",
  },
  highlightDateName: {
    color: colors.primary,
  },
  disabledDateName: {
    color: colors.textSecondary,
  },
  disabledDateNumber: {
    color: colors.textSecondary,
  },
  // Appointment styles
  existingAppointments: {
    marginTop: 16,
  },
  appointmentCard: {
    marginTop: 8,
    marginBottom: 8,
  },
  selectedInfo: {
    marginTop: 16,
  },
  summaryTitle: {
    marginBottom: 8,
    fontWeight: "bold",
  },
  summaryText: {
    marginBottom: 4,
    color: colors.text,
  },
  // Dashboard specific styles
  welcomeSection: {
    padding: 16,
    backgroundColor: colors.surface,
    marginBottom: 8,
  },
  cardsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 8,
    justifyContent: "space-between",
  },
  quickActions: {
    padding: 16,
    backgroundColor: colors.surface,
    margin: 8,
    borderRadius: 12,
  },
  actionButtons: {
    gap: 12,
  },
  actionButtonRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  actionButton: {
    flex: 1,
  },
});

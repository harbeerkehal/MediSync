import React, { useState, useEffect } from "react";
import { View, StyleSheet, SafeAreaView, ScrollView } from "react-native";
import {
  Text,
  Button,
  RadioButton,
  SegmentedButtons,
  TextInput,
  IconButton,
  Menu,
} from "react-native-paper";
import Header from "../components/Header";
import { colors, commonStyles } from "../styles/CommonStyles";
import { API_URL } from "../config/constants";

const Questionnaire = ({ navigation }) => {
  const [answers, setAnswers] = useState({ patient_id: "" });
  const [patients, setPatients] = useState([]);
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const response = await fetch(`${API_URL}/patients`);
      const data = await response.json();
      setPatients(data);
    } catch (error) {
      console.error("Error fetching patients:", error);
    }
  };

  const handleAnswer = (key, value) => {
    setAnswers((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const submitForm = async () => {
    if (!answers.patient_id) {
      console.error("Patient ID is required");
      return;
    }

    try {
      const formattedAnswers = {
        patient_id: answers.patient_id,
        vision_loss: answers.vision_loss === "yes" ? 1 : 0,
        vision_loss_pain: answers.vision_loss_pain === "yes" ? 1 : 0,
        redness: answers.redness === "yes" ? 1 : 0,
        redness_pain: answers.redness_pain === "yes" ? 1 : 0,
        watering: answers.watering === "yes" ? 1 : 0,
        watering_pain: answers.watering_pain === "yes" ? 1 : 0,
        itching: answers.itching === "yes" ? 1 : 0,
        pain: answers.pain === "yes" ? 1 : 0,
        htn: answers.htn === "yes" ? 1 : 0,
        diabetes: answers.diabetes === "yes" ? 1 : 0,
        heart: answers.heart === "yes" ? 1 : 0,
        drops_allergy: answers.drops_allergy === "yes" ? 1 : 0,
        medicine_allergy: answers.medicine_allergy === "yes" ? 1 : 0,
        seasonal_allergy: answers.seasonal_allergy === "yes" ? 1 : 0,
        contacts: answers.contacts === "yes" ? 1 : 0,
        cataract: answers.cataract === "yes" ? 1 : 0,
        retinal: answers.retinal === "yes" ? 1 : 0,

        vision_loss_eye: answers.vision_loss_eye || null,
        vision_loss_onset: answers.vision_loss_onset || null,
        vision_loss_duration: answers.vision_loss_duration || null,

        redness_eye: answers.redness_eye || null,
        redness_onset: answers.redness_onset || null,
        redness_duration: answers.redness_duration || null,

        watering_eye: answers.watering_eye || null,
        watering_onset: answers.watering_onset || null,
        watering_duration: answers.watering_duration || null,
        watering_discharge: answers.watering_discharge || null,

        itching_eye: answers.itching_eye || null,
        itching_duration: answers.itching_duration || null,

        pain_eye: answers.pain_eye || null,
        pain_onset: answers.pain_onset || null,
        pain_duration: answers.pain_duration || null,

        contacts_duration: answers.contacts_duration
          ? parseInt(answers.contacts_duration)
          : null,
        contacts_frequency: answers.contacts_frequency || null,
      };


      const response = await fetch(`${API_URL}/surveys`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formattedAnswers),
      });

      const data = await response.json();

      if (response.ok) {
        navigation.goBack();
      } else {
        console.error("Error submitting form:", data);
      }
    } catch (error) {
      console.error("Network error:", error);
    }
  };

  const commonSegmentedTheme = {
    colors: {
      secondaryContainer: colors.primary,
      onSecondaryContainer: colors.white,
      onSurface: colors.text,
    },
  };

  const renderSegmentedButtons = (value, onValueChange, buttons) => (
    <SegmentedButtons
      value={value}
      onValueChange={onValueChange}
      buttons={buttons}
      style={{ backgroundColor: colors.white }}
      theme={commonSegmentedTheme}
    />
  );

  const renderVisionLossQuestions = () => {
    if (answers.vision_loss !== "yes") return null;
    return (
      <View style={styles.conditionalQuestions}>
        <View style={styles.questionGroup}>
          <Text variant="bodyLarge" style={styles.questionLabel}>Which Eye</Text>
          {renderSegmentedButtons(
            answers.vision_loss_eye || "",
            (value) => handleAnswer("vision_loss_eye", value),
            [
              { value: "R", label: "Right" },
              { value: "L", label: "Left" },
              { value: "Both", label: "Both" },
            ]
          )}
        </View>
        <View style={styles.questionGroup}>
          <Text variant="bodyLarge" style={styles.questionLabel}>Onset</Text>
          {renderSegmentedButtons(
            answers.vision_loss_onset || "",
            (value) => handleAnswer("vision_loss_onset", value),
            [
              { value: "Sudden", label: "Sudden" },
              { value: "Gradual", label: "Gradual" },
            ]
          )}
        </View>
        <View style={styles.questionGroup}>
          <RadioButton.Group
            onValueChange={(value) => handleAnswer("vision_loss_pain", value)}
            value={answers.vision_loss_pain || "no"}
          >
            <Text variant="bodyLarge" style={styles.questionLabel}>Pain</Text>
            <View style={styles.radioRow}>
              <RadioButton.Item
                label="Yes"
                value="yes"
                color={colors.primary}
                uncheckedColor={colors.border}
                labelStyle={{ color: colors.text }}
              />
              <RadioButton.Item
                label="No"
                value="no"
                color={colors.primary}
                uncheckedColor={colors.border}
                labelStyle={{ color: colors.text }}
              />
            </View>
          </RadioButton.Group>
        </View>
        <View style={styles.questionGroup}>
          <Text variant="bodyLarge" style={styles.questionLabel}>Duration</Text>
          {renderSegmentedButtons(
            answers.vision_loss_duration || "",
            (value) => handleAnswer("vision_loss_duration", value),
            [
              { value: "<2", label: "<2 years" },
              { value: "2-5", label: "2-5 years" },
              { value: "5+", label: "5+ years" },
            ]
          )}
        </View>
      </View>
    );
  };

  const renderRedWaterQuestions = (baseKey) => {
    if (answers[baseKey] !== "yes") return null;
    return (
      <View style={styles.conditionalQuestions}>
        <View style={styles.questionGroup}>
          <Text variant="bodyLarge" style={styles.questionLabel}>Which Eye</Text>
          {renderSegmentedButtons(
            answers[`${baseKey}_eye`] || "",
            (value) => handleAnswer(`${baseKey}_eye`, value),
            [
              { value: "R", label: "Right" },
              { value: "L", label: "Left" },
              { value: "Both", label: "Both" },
            ]
          )}
        </View>
        <View style={styles.questionGroup}>
          <Text variant="bodyLarge" style={styles.questionLabel}>Onset</Text>
          {renderSegmentedButtons(
            answers[`${baseKey}_onset`] || "",
            (value) => handleAnswer(`${baseKey}_onset`, value),
            [
              { value: "Sudden", label: "Sudden" },
              { value: "Gradual", label: "Gradual" },
            ]
          )}
        </View>
        <View style={styles.questionGroup}>
          <RadioButton.Group
            onValueChange={(value) => handleAnswer(`${baseKey}_pain`, value)}
            value={answers[`${baseKey}_pain`] || "no"}
          >
            <Text variant="bodyLarge" style={styles.questionLabel}>Pain</Text>
            <View style={styles.radioRow}>
              <RadioButton.Item
                label="Yes"
                value="yes"
                color={colors.primary}
                uncheckedColor={colors.border}
                labelStyle={{ color: colors.text }}
              />
              <RadioButton.Item
                label="No"
                value="no"
                color={colors.primary}
                uncheckedColor={colors.border}
                labelStyle={{ color: colors.text }}
              />
            </View>
          </RadioButton.Group>
        </View>
        <View style={styles.questionGroup}>
          <Text variant="bodyLarge" style={styles.questionLabel}>Duration</Text>
          {renderSegmentedButtons(
            answers[`${baseKey}_duration`] || "",
            (value) => handleAnswer(`${baseKey}_duration`, value),
            [
              { value: "<1", label: "<1 week" },
              { value: "1-4", label: "1-4 weeks" },
              { value: "4+", label: "4+ weeks" },
            ]
          )}
        </View>
        {baseKey === "watering" && (
          <View style={styles.questionGroup}>
            <Text variant="bodyLarge" style={styles.questionLabel}>Discharge Type</Text>
            {renderSegmentedButtons(
              answers.watering_discharge || "",
              (value) => handleAnswer("watering_discharge", value),
              [
                { value: "Clear", label: "Clear" },
                { value: "Sticky", label: "Sticky" },
              ]
            )}
          </View>
        )}
      </View>
    );
  };

  const renderContactLensQuestions = () => {
    if (answers.contacts !== "yes") return null;
    return (
      <View style={styles.conditionalQuestions}>
        <View style={styles.questionGroup}>
          <Text variant="bodyLarge" style={styles.questionLabel}>How long (in years)</Text>
          <TextInput
            value={answers.contacts_duration || ""}
            onChangeText={(text) => handleAnswer("contacts_duration", text)}
            keyboardType="numeric"
            mode="outlined"
          />
        </View>
        <View style={styles.questionGroup}>
          <Text variant="bodyLarge" style={styles.questionLabel}>Frequency of Use</Text>
          {renderSegmentedButtons(
            answers.contacts_frequency || "",
            (value) => handleAnswer("contacts_frequency", value),
            [
              { value: "Daily", label: "Daily" },
              { value: "Non-daily", label: "Non-daily" },
            ]
          )}
        </View>
      </View>
    );
  };

  const renderItchingQuestions = () => {
    if (answers.itching !== "yes") return null;
    return (
      <View style={styles.conditionalQuestions}>
        <View style={styles.questionGroup}>
          <Text variant="bodyLarge" style={styles.questionLabel}>Which Eye</Text>
          {renderSegmentedButtons(
            answers.itching_eye || "",
            (value) => handleAnswer("itching_eye", value),
            [
              { value: "R", label: "Right" },
              { value: "L", label: "Left" },
              { value: "Both", label: "Both" },
            ]
          )}
        </View>
        <View style={styles.questionGroup}>
          <Text variant="bodyLarge" style={styles.questionLabel}>Duration</Text>
          {renderSegmentedButtons(
            answers.itching_duration || "",
            (value) => handleAnswer("itching_duration", value),
            [
              { value: "<1", label: "<1 week" },
              { value: "1-4", label: "1-4 weeks" },
              { value: "4+", label: "4+ weeks" },
            ]
          )}
        </View>
      </View>
    );
  };

  const renderPainQuestions = () => {
    if (answers.pain !== "yes") return null;
    return (
      <View style={styles.conditionalQuestions}>
        <View style={styles.questionGroup}>
          <Text variant="bodyLarge" style={styles.questionLabel}>Which Eye</Text>
          {renderSegmentedButtons(
            answers.pain_eye || "",
            (value) => handleAnswer("pain_eye", value),
            [
              { value: "R", label: "Right" },
              { value: "L", label: "Left" },
              { value: "Both", label: "Both" },
            ]
          )}
        </View>
        <View style={styles.questionGroup}>
          <Text variant="bodyLarge" style={styles.questionLabel}>Onset</Text>
          {renderSegmentedButtons(
            answers.pain_onset || "",
            (value) => handleAnswer("pain_onset", value),
            [
              { value: "Sudden", label: "Sudden" },
              { value: "Gradual", label: "Gradual" },
            ]
          )}
        </View>
        <View style={styles.questionGroup}>
          <Text variant="bodyLarge" style={styles.questionLabel}>Duration</Text>
          {renderSegmentedButtons(
            answers.pain_duration || "",
            (value) => handleAnswer("pain_duration", value),
            [
              { value: "<1", label: "<1 week" },
              { value: "1-4", label: "1-4 weeks" },
              { value: "4+", label: "4+ weeks" },
            ]
          )}
        </View>
      </View>
    );
  };

  const renderYesNoQuestion = (key, label) => (
    <View style={styles.questionContainer}>
      <Text variant="titleMedium" style={styles.questionText}>
        {label}
      </Text>
      <RadioButton.Group
        onValueChange={(value) => handleAnswer(key, value)}
        value={answers[key] || "no"}
      >
        <View style={styles.radioRow}>
          <RadioButton.Item
            label="Yes"
            value="yes"
            color={colors.primary}
            uncheckedColor={colors.border}
            labelStyle={{ color: colors.text }}
          />
          <RadioButton.Item
            label="No"
            value="no"
            color={colors.primary}
            uncheckedColor={colors.border}
            labelStyle={{ color: colors.text }}
          />
        </View>
      </RadioButton.Group>
      {key === "vision_loss" && renderVisionLossQuestions()}
      {(key === "redness" || key === "watering") &&
        renderRedWaterQuestions(key)}
      {key === "itching" && renderItchingQuestions()}
      {key === "pain" && renderPainQuestions()}
      {key === "contacts" && renderContactLensQuestions()}
    </View>
  );

  return (
    <SafeAreaView style={commonStyles.container}>
      <Header />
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
              Medical History
            </Text>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.inputContainer}>
            <Text variant="bodyLarge" style={{ marginBottom: 8 }} color={colors.text}>
              Select Patient:
            </Text>
            <Menu
              visible={menuVisible}
              onDismiss={() => setMenuVisible(false)}
              contentStyle={{ backgroundColor: colors.white }}
              anchor={
                <Button
                  mode="outlined"
                  onPress={() => setMenuVisible(true)}
                  style={{ width: "100%" }}
                  textColor={colors.text}
                >
                  {selectedPatient
                    ? `${selectedPatient.name} (ID: ${selectedPatient.id})`
                    : "Select Patient"}
                </Button>
              }
            >
              {patients.map((patient) => (
                <Menu.Item
                  key={patient.id}
                  onPress={() => {
                    setSelectedPatient(patient);
                    handleAnswer("patient_id", patient.id);
                    setMenuVisible(false);
                  }}
                  title={`${patient.name} (ID: ${patient.id})`}
                  titleStyle={{ color: colors.text }}
                />
              ))}
            </Menu>
          </View>

          <View style={styles.section}>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Ophthalmology History
            </Text>
            {renderYesNoQuestion("vision_loss", "Loss of Vision")}
            {renderYesNoQuestion("redness", "Redness")}
            {renderYesNoQuestion("watering", "Watering")}
            {renderYesNoQuestion("itching", "Itching")}
            {renderYesNoQuestion("pain", "Pain")}
          </View>

          <View style={styles.section}>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Systemic History
            </Text>
            {renderYesNoQuestion("htn", "HTN (Hypertension)")}
            {renderYesNoQuestion("diabetes", "Diabetes Mellitus (DM)")}
            {renderYesNoQuestion("heart", "Heart Disease")}
          </View>

          <View style={styles.section}>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Allergy History
            </Text>
            {renderYesNoQuestion("drops_allergy", "Allergy to any drops")}
            {renderYesNoQuestion(
              "medicine_allergy",
              "Allergy to any tablets/antibiotics"
            )}
            {renderYesNoQuestion("seasonal_allergy", "Seasonal allergies")}
          </View>

          <View style={styles.section}>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Contact Lens History
            </Text>
            {renderYesNoQuestion("contacts", "Do you use contact lenses")}
          </View>

          <View style={styles.section}>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Eye Surgical History
            </Text>
            {renderYesNoQuestion("cataract", "Cataract or injury")}
            {renderYesNoQuestion("retinal", "Retinal Lasers")}
          </View>

          <View style={styles.buttonContainer}>
            <Button
              mode="outlined"
              onPress={() => navigation.goBack()}
              style={styles.button}
              textColor={colors.primary}
              buttonColor={colors.surface}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={submitForm}
              style={styles.button}
              buttonColor={colors.primary}
              textColor={colors.white}
            >
              Submit
            </Button>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  title: {
    color: colors.text,
    marginBottom: 24,
    fontWeight: "bold",
  },
  inputContainer: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    elevation: 2,
  },
  section: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    elevation: 2,
  },
  sectionTitle: {
    color: colors.primary,
    fontWeight: "bold",
    marginBottom: 16,
  },
  questionContainer: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: 16,
    marginBottom: 16,
  },
  questionText: {
    color: colors.text,
    marginBottom: 8,
  },
  radioRow: {
    flexDirection: "row",
  },
  conditionalQuestions: {
    marginLeft: 16,
    marginTop: 8,
    padding: 16,
    backgroundColor: colors.white,
    borderRadius: 8,
    gap: 12,
    elevation: 2,
  },
  questionGroup: {
    gap: 8,
    backgroundColor: colors.white,
    padding: 12,
    borderRadius: 8,
  },
  questionLabel: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 16,
    marginBottom: 4,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    gap: 8,
    marginTop: 16,
    marginBottom: 32,
  },
  button: {
    flex: 1,
    borderRadius: 8,
  },
});

export default Questionnaire;

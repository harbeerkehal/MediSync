import { View, StyleSheet } from "react-native";
import {
  Text,
  Card,
  ActivityIndicator,
  Button,
  IconButton,
  Divider,
  Surface,
} from "react-native-paper";
import { useState, useEffect } from "react";
import { API_URL } from "../config/constants";
import { colors, commonStyles } from "../styles/CommonStyles";

const PatientQuestionnaire = ({ patientId}) => {
  const { created_at } = {};
  const [questionnaires, setQuestionnaires] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expandedSurvey, setExpandedSurvey] = useState(null);

  // Add function to fetch patient questionnaires
  const fetchPatientQuestionnaires = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${API_URL}/surveys/patient/${patientId}`);
      if (!response.ok) {
        throw new Error("Failed to fetch patient questionnaires");
      }

      const data = await response.json();
      setQuestionnaires(data);
    } catch (error) {
      console.error("Error fetching patient questionnaires:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (questionnaireId) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/surveys/${questionnaireId}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error("Failed to delete questionnaire");
      }
      // Update the state to remove the deleted questionnaire
      setQuestionnaires((prev) =>
        prev.filter((questionnaire) => questionnaire.id !== questionnaireId)
      );
    } catch (error) {
      console.error("Error deleting questionnaire:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };
  // Call this function on component mount or when patientId changes
  useEffect(() => {
    if (patientId) {
      fetchPatientQuestionnaires();
    }
  }, [patientId]);

  // Format date for better readability
  const formatDate = (dateString) => {
    if (!dateString) return "Unknown date";

    const date = new Date(dateString);
    if (isNaN(date)) return "Unknown date";

    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Helper to transform 0/1 boolean values to Yes/No with styling
  const booleanToYesNo = (value) => {
    if (value == 1) return <Text style={styles.yesValue}>Yes</Text>;
    if (value == 0) return <Text style={styles.noValue}>No</Text>;
    return <Text style={styles.unknownValue}>Not specified</Text>;
  };

  // Helper to render eye section data
  const renderEyeSection = (prefix, data) => {
    if (
      !data[`${prefix}_eye`] &&
      !data[`${prefix}_onset`] &&
      !data[`${prefix}_pain`] &&
      !data[`${prefix}_duration`]
    ) {
      return null;
    }

    return (
      <Surface style={styles.detailsSurface}>
        <View style={styles.subsection}>
          {data[`${prefix}_eye`] && (
            <Text style={styles.detailText}>
              <Text style={styles.detailLabel}>Eye: </Text>
              {data[`${prefix}_eye`] === "Both"
                ? "Both eyes"
                : `${data[`${prefix}_eye`] === "R" ? "Right" : "Left"} eye`}
            </Text>
          )}
          {data[`${prefix}_onset`] && (
            <Text style={styles.detailText}>
              <Text style={styles.detailLabel}>Onset: </Text>
              {data[`${prefix}_onset`]}
            </Text>
          )}
          {data[`${prefix}_pain`] !== undefined && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>With pain: </Text>
              {booleanToYesNo(data[`${prefix}_pain`])}
            </View>
          )}
          {data[`${prefix}_duration`] && (
            <Text style={styles.detailText}>
              <Text style={styles.detailLabel}>Duration: </Text>
              {data[`${prefix}_duration`]}
            </Text>
          )}
          {prefix === "watering" && data.watering_discharge && (
            <Text style={styles.detailText}>
              <Text style={styles.detailLabel}>Discharge type: </Text>
              {data.watering_discharge}
            </Text>
          )}
        </View>
      </Surface>
    );
  };

  // Component to render a questionnaire
  const renderQuestionnaire = (questionnaire) => {
    const isExpanded = expandedSurvey === questionnaire.id;
    const createDate = formatDate(created_at);

    return (
      <Card
        style={styles.questionnaireCard}
        key={questionnaire.id}
        mode="elevated"
      >
        <Card.Title
          title={`Medical Record #${questionnaire.id}`}
          subtitle={`Created: ${createDate}`}
          titleStyle={styles.cardTitle}
          subtitleStyle={styles.cardSubtitle}
          right={(props) => (
            <View style={{ flexDirection: "row" }}>
              <IconButton
                {...props}
                icon="delete"
                onPress={() => handleDelete(questionnaire.id)}
              />
              <IconButton
                {...props}
                icon={isExpanded ? "chevron-up" : "chevron-down"}
                onPress={() =>
                  setExpandedSurvey(isExpanded ? null : questionnaire.id)
                }
              />
            </View>
          )}
        />

        {isExpanded && (
          <Card.Content style={styles.cardContent}>
            <View style={styles.questionnaireSection}>
              <Surface style={styles.sectionHeader}>
                <Text variant="titleMedium" style={styles.sectionTitle}>
                  Ophthalmology History
                </Text>
              </Surface>

              <View style={styles.questionItem}>
                <Text style={styles.questionText}>Vision Loss:</Text>
                {booleanToYesNo(questionnaire.vision_loss)}
              </View>
              {questionnaire.vision_loss === 1 &&
                renderEyeSection("vision_loss", questionnaire)}

              <View style={styles.questionItem}>
                <Text style={styles.questionText}>Redness:</Text>
                {booleanToYesNo(questionnaire.redness)}
              </View>
              {questionnaire.redness === 1 &&
                renderEyeSection("redness", questionnaire)}

              <View style={styles.questionItem}>
                <Text style={styles.questionText}>Watering:</Text>
                {booleanToYesNo(questionnaire.watering)}
              </View>
              {questionnaire.watering === 1 &&
                renderEyeSection("watering", questionnaire)}

              <View style={styles.questionItem}>
                <Text style={styles.questionText}>Itching:</Text>
                {booleanToYesNo(questionnaire.itching)}
              </View>
              {questionnaire.itching === 1 &&
                renderEyeSection("itching", questionnaire)}

              <View style={styles.questionItem}>
                <Text style={styles.questionText}>Pain:</Text>
                {booleanToYesNo(questionnaire.pain)}
              </View>
              {questionnaire.pain === 1 &&
                renderEyeSection("pain", questionnaire)}
            </View>

            <Divider style={styles.divider} />

            <View style={styles.questionnaireSection}>
              <Surface style={styles.sectionHeader}>
                <Text variant="titleMedium" style={styles.sectionTitle}>
                  Systemic History
                </Text>
              </Surface>

              <View style={styles.questionItem}>
                <Text style={styles.questionText}>Hypertension (HTN):</Text>
                {booleanToYesNo(questionnaire.htn)}
              </View>

              <View style={styles.questionItem}>
                <Text style={styles.questionText}>Diabetes:</Text>
                {booleanToYesNo(questionnaire.diabetes)}
              </View>

              <View style={styles.questionItem}>
                <Text style={styles.questionText}>Heart Disease:</Text>
                {booleanToYesNo(questionnaire.heart)}
              </View>
            </View>

            <Divider style={styles.divider} />

            <View style={styles.questionnaireSection}>
              <Surface style={styles.sectionHeader}>
                <Text variant="titleMedium" style={styles.sectionTitle}>
                  Allergy History
                </Text>
              </Surface>

              <View style={styles.questionItem}>
                <Text style={styles.questionText}>Eye Drops Allergy:</Text>
                {booleanToYesNo(questionnaire.drops_allergy)}
              </View>

              <View style={styles.questionItem}>
                <Text style={styles.questionText}>Medicine Allergy:</Text>
                {booleanToYesNo(questionnaire.medicine_allergy)}
              </View>

              <View style={styles.questionItem}>
                <Text style={styles.questionText}>Seasonal Allergies:</Text>
                {booleanToYesNo(questionnaire.seasonal_allergy)}
              </View>
            </View>

            <Divider style={styles.divider} />

            <View style={styles.questionnaireSection}>
              <Surface style={styles.sectionHeader}>
                <Text variant="titleMedium" style={styles.sectionTitle}>
                  Contact Lens History
                </Text>
              </Surface>

              <View style={styles.questionItem}>
                <Text style={styles.questionText}>Uses Contact Lenses:</Text>
                {booleanToYesNo(questionnaire.contacts)}
              </View>

              {questionnaire.contacts === 1 && (
                <Surface style={styles.detailsSurface}>
                  <View style={styles.subsection}>
                    {questionnaire.contacts_duration && (
                      <Text style={styles.detailText}>
                        <Text style={styles.detailLabel}>
                          Years using contacts:{" "}
                        </Text>
                        {questionnaire.contacts_duration}
                      </Text>
                    )}
                    {questionnaire.contacts_frequency && (
                      <Text style={styles.detailText}>
                        <Text style={styles.detailLabel}>Frequency: </Text>
                        {questionnaire.contacts_frequency}
                      </Text>
                    )}
                  </View>
                </Surface>
              )}
            </View>

            <Divider style={styles.divider} />

            <View style={styles.questionnaireSection}>
              <Surface style={styles.sectionHeader}>
                <Text variant="titleMedium" style={styles.sectionTitle}>
                  Eye Surgical History
                </Text>
              </Surface>

              <View style={styles.questionItem}>
                <Text style={styles.questionText}>Cataract or Injury:</Text>
                {booleanToYesNo(questionnaire.cataract)}
              </View>

              <View style={styles.questionItem}>
                <Text style={styles.questionText}>Retinal Lasers:</Text>
                {booleanToYesNo(questionnaire.retinal)}
              </View>
            </View>
          </Card.Content>
        )}
      </Card>
    );
  };

  return (
    <View style={styles.outerContainer}>
      <Surface style={styles.sectionHeader}>
        <Text variant="titleMedium" style={styles.sectionTitle}>
          Medical History
        </Text>
      </Surface>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" />
          <Text>Loading medical history...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <Button
            icon="refresh"
            mode="contained"
            onPress={fetchPatientQuestionnaires}
          >
            Retry
          </Button>
        </View>
      ) : questionnaires.length === 0 ? (
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.emptyText}>
              No medical history records found for this patient.
            </Text>
          </Card.Content>
        </Card>
      ) : (
        <View style={styles.questionnairesContainer}>
          {questionnaires.map(renderQuestionnaire)}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  container: {
    padding: 8,
    borderRadius: 12,
  },
  sectionHeader: {
    marginBottom: 16,
    backgroundColor: 'transparent',
    elevation: 0,
  },
  card: {
    marginBottom: 16,
    borderRadius: 12,
    backgroundColor: colors.surface,
    elevation: 2,
  },
  questionnaireCard: {
    marginBottom: 8,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: colors.surface,
    elevation: 2,
  },
  cardTitle: {
    fontWeight: "bold",
    fontSize: 17,
    color: colors.text,
  },
  cardSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  cardContent: {
    padding: 8,
  },
  questionnaireSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontWeight: "bold",
    color: colors.primary,
    backgroundColor: 'transparent',
  },
  questionItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: colors.background,
    marginBottom: 6,
    borderRadius: 6,
  },
  questionText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
    color: colors.text,
  },
  yesValue: {
    color: colors.primary,
    fontWeight: "bold",
  },
  noValue: {
    color: colors.error,
  },
  unknownValue: {
    color: colors.textSecondary,
    fontStyle: "italic",
  },
  subsection: {
    padding: 10,
    gap: 6,
  },
  detailsSurface: {
    marginLeft: 20,
    marginBottom: 14,
    marginTop: 2,
    backgroundColor: colors.background,
    borderRadius: 8,
    elevation: 1,
  },
  detailText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
  detailLabel: {
    fontWeight: "600",
    color: colors.textSecondary,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  loadingContainer: {
    ...commonStyles.loadingContainer,
    padding: 24,
    borderRadius: 8,
  },
  errorContainer: {
    alignItems: "center",
    padding: 24,
    borderRadius: 8,
  },
  errorText: {
    color: colors.error,
    fontSize: 14,
    marginBottom: 12,
  },
  emptyText: {
    fontStyle: "italic",
    textAlign: "center",
    color: colors.textSecondary,
    padding: 20,
  },
  questionnairesContainer: {
    gap: 8,
  },
  divider: {
    marginVertical: 16,
    height: 1,
    backgroundColor: colors.border,
  },
});

export default PatientQuestionnaire;

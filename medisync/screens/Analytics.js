import { View, StyleSheet, SafeAreaView, ScrollView, Dimensions, KeyboardAvoidingView, Platform } from "react-native";
import { Text, Card, ActivityIndicator, Button, IconButton } from "react-native-paper";
import { useState, useEffect } from "react";
import Header from "../components/Header";
import { BarChart, PieChart, LineChart, ProgressChart } from "react-native-chart-kit";
import { API_URL } from "../config/constants";
import { commonStyles, colors } from '../styles/CommonStyles';

const Analytics = ({ navigation }) => {
  const [surveys, setSurveys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const screenWidth = Dimensions.get("window").width;

  useEffect(() => {
    fetchSurveyData();
  }, []);

  const fetchSurveyData = async () => {
    try {
      const response = await fetch(`${API_URL}/surveys`);
      const data = await response.json();
      setSurveys(data);
      setLoading(false);
    } catch (err) {
      setError("Failed to fetch survey data");
      setLoading(false);
    }
  };

  const processSymptomData = () => {
    const symptoms = {
      'Vision Loss': surveys.filter(s => s.vision_loss).length,
      'Redness': surveys.filter(s => s.redness).length,
      'Watering': surveys.filter(s => s.watering).length,
      'Itching': surveys.filter(s => s.itching).length,
      'Pain': surveys.filter(s => s.pain).length,
    };
    return symptoms;
  };

  const processMedicalHistory = () => {
    return {
      labels: ["HTN", "Diabetes", "Heart Disease"],
      datasets: [{
        data: [
          surveys.filter(s => s.htn).length,
          surveys.filter(s => s.diabetes).length,
          surveys.filter(s => s.heart).length,
        ]
      }]
    };
  };

  const processAllergies = () => {
    const data = [
      surveys.filter(s => s.drops_allergy).length,
      surveys.filter(s => s.medicine_allergy).length,
      surveys.filter(s => s.seasonal_allergy).length,
    ].map(value => value / surveys.length);

    return {
      labels: ["Drops", "Medicine", "Seasonal"],
      data: data
    };
  };

  const chartColors = [
    '#1e88e5', // blue
    '#43a047', // green
    '#e53935', // red
    '#fb8c00', // orange
    '#8e24aa', // purple
  ];

  const chartConfig = {
    backgroundGradientFrom: colors.surface,
    backgroundGradientTo: colors.surface,
    color: (opacity = 1) => `rgba(13, 71, 161, ${opacity})`,
    strokeWidth: 2,
    barPercentage: 0.8,
    decimalPlaces: 0,
    labelColor: () => colors.text,
    style: {
      borderRadius: 16,
    },
    propsForLabels: {
      fontSize: 14,
      fontWeight: '600',
    },
  };

  const symptomData = processSymptomData();
  const pieChartData = Object.keys(symptomData).map((key, index) => ({
    name: key,
    population: symptomData[key],
    color: chartColors[index % chartColors.length],
    legendFontColor: colors.text,
    legendFontSize: 12,
  }));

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
        <View style={commonStyles.loadingContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <Button mode="contained" onPress={fetchSurveyData}>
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
                Analytics Dashboard
              </Text>
            </View>
            <Button 
              mode="outlined"
              icon="refresh" 
              onPress={fetchSurveyData}
              style={styles.refreshButton}
              textColor={colors.primary}
            >
              Refresh
            </Button>
          </View>

          <View style={[commonStyles.card, styles.content]}>
            <Card style={styles.chartCard}>
              <Card.Title 
                title="Common Symptoms" 
                titleStyle={styles.cardTitle}
              />
              <Card.Content style={styles.cardContent}>
                <PieChart
                  data={pieChartData}
                  width={screenWidth - 40}
                  height={220}
                  chartConfig={chartConfig}
                  accessor="population"
                  backgroundColor="transparent"
                  paddingLeft="15"
                  absolute
                />
              </Card.Content>
            </Card>

            <Card style={styles.chartCard}>
              <Card.Title 
                title="Medical History" 
                titleStyle={styles.cardTitle}
              />
              <Card.Content style={styles.cardContent}>
                <BarChart
                  data={processMedicalHistory()}
                  width={screenWidth - 40}
                  height={220}
                  chartConfig={chartConfig}
                  yAxisLabel=""
                  fromZero
                />
              </Card.Content>
            </Card>

            <Card style={styles.chartCard}>
              <Card.Title 
                title="Allergy Distribution" 
                titleStyle={styles.cardTitle}
              />
              <Card.Content style={styles.cardContent}>
                <ProgressChart
                  data={processAllergies()}
                  width={screenWidth - 40}
                  height={220}
                  chartConfig={chartConfig}
                  hideLegend={false}
                />
              </Card.Content>
            </Card>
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
  chartCard: {
    marginBottom: 16,
    elevation: 4,
    backgroundColor: colors.surface,
    borderRadius: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 8,
  },
  cardContent: {
    paddingHorizontal: 8,
    paddingVertical: 16,
    backgroundColor: colors.surface,
  },
  errorText: {
    color: colors.error,
    marginBottom: 16,
    textAlign: 'center',
  },
  refreshButton: {
    borderColor: colors.primary,
    borderRadius: 8,
  },
});

export default Analytics;

import { StatusBar } from "expo-status-bar";
import { Provider as PaperProvider } from "react-native-paper";
import { StyleSheet, View, Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import LoginScreen from "./screens/Login";
import Dashboard from "./screens/Dashboard";
import Questionnaire from "./screens/Questionnaire";
import PatientRegistration from "./screens/PatientRegistration";
import AllPatients from "./screens/AllPatients";
import PatientProfile from "./screens/PatientProfile";
import Schedule from "./screens/Schedule";
import Analytics from "./screens/Analytics";
import PatientView from "./screens/PatientView"
import AppointmentHistory from "./screens/AppointmentHistory";
import * as Updates from "expo-updates";
import { useEffect, useState } from "react";
import Constants from "expo-constants";
import { UserProvider } from "./context/UserContext";


const Stack = createNativeStackNavigator();

export default function App() {
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    async function updateApp() {
      // Skip updates in development mode
      if (__DEV__) {
        console.log("Update checking is disabled in development mode");
        return;
      }

      try {
        setIsUpdating(true);
        console.log("Checking for updates...", {
          runtimeVersion: Constants.manifest.runtimeVersion,
          updateUrl: Constants.manifest.updates?.url,
        });

        const update = await Updates.checkForUpdateAsync();
        console.log("Update check result:", update);

        if (update.isAvailable) {
          console.log("Downloading update...");
          await Updates.fetchUpdateAsync();
          console.log("Update downloaded, reloading...");
          await Updates.reloadAsync();
        }
      } catch (error) {
        console.error("Update error:", {
          message: error.message,
          stack: error.stack,
        });
      } finally {
        setIsUpdating(false);
      }
    }

    updateApp();
  }, []);

  if (isUpdating) {
    return (
      <View style={styles.container}>
        <Text>Updating application...</Text>
      </View>
    );
  }

  return (
    <UserProvider>
      <PaperProvider>
        <SafeAreaProvider>
          <NavigationContainer>
            <Stack.Navigator initialRouteName="Login">
              <Stack.Screen
                name="Login"
                component={LoginScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="Dashboard"
                component={Dashboard}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="Questionnaire"
                component={Questionnaire}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="Patient Registration"
                component={PatientRegistration}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="All Patients"
                component={AllPatients}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="Patient Profile"
                component={PatientProfile}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="Schedule"
                component={Schedule}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="Analytics"
                component={Analytics}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="Appointment History"
                component={AppointmentHistory}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="PatientView"
                component={PatientView}
             />
            </Stack.Navigator>
            <StatusBar style="auto" />
          </NavigationContainer>
        </SafeAreaProvider>
      </PaperProvider>
    </UserProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
    alignItems: "center",
  },
});

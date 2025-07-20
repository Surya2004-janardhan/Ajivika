import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import Login from "./src/Login";
import HomeScreen from "./src/HomeScreen";
import ProfileScreen from "./src/ProfileScreen";
import ApplicationsScreen  from "./src/ApplicationsScreen";
import Updates from "./src/Updates";
import ContactScreen from "./src/ContactScreen";
import JobDetails from "./src/JobDetails";


import { ActivityIndicator, View, Alert } from "react-native";
import * as SecureStore from 'expo-secure-store';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';

const Stack = createStackNavigator();

export default function App() {
  const [initialRouteReady, setInitialRouteReady] = useState(false);
  const [deviceToken, setDeviceToken] = useState(null);

  useEffect(() => {
    const getDeviceToken = async () => {
      try {
        let token = await SecureStore.getItemAsync("device_token");

        if (!token) {
          console.log("🔄 No token found, registering...");
          token = await registerForPushNotificationsAsync();
          if (token) {
            await SecureStore.setItemAsync("device_token", token);
            console.log("✅ Token stored:", token);
          } else {
            console.log("❌ Failed to get token.");
          }
        } else {
          console.log("✅ Found stored token:", token);
        }

        setDeviceToken(token);
        setInitialRouteReady(true);
      } catch (error) {
        console.error("Error getting token:", error);
        setInitialRouteReady(true); 
      }
    };

    getDeviceToken();
  }, []);

  if (!initialRouteReady) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={Login} initialParams={{ device_token: deviceToken }} />
        <Stack.Screen name="HomeScreen" component={HomeScreen} />
        <Stack.Screen name="ProfileScreen" component={ProfileScreen} />
        <Stack.Screen name="ApplicationsScreen" component={ApplicationsScreen} />
        <Stack.Screen name="Updates" component={Updates} />
        <Stack.Screen name="ContactScreen" component={ContactScreen} />
        <Stack.Screen name="JobDetails" component={JobDetails} />

      </Stack.Navigator>
    </NavigationContainer>
  );
}

// 🔒 Register for Expo push notifications
async function registerForPushNotificationsAsync() {
  if (!Device.isDevice) {
    Alert.alert("Push notifications require a physical device.");
    return null;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    Alert.alert("Permission for push notifications not granted.");
    return null;
  }

  const tokenData = await Notifications.getExpoPushTokenAsync();
  return tokenData.data;
}

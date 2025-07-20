import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  StatusBar,
} from "react-native";
import Toast from "react-native-toast-message";
import Icon from "react-native-vector-icons/Ionicons";
import CONFIG from "../config";

const Login = ({ navigation, route }) => {
  const deviceToken = route?.params?.device_token;

  const [isRegistering, setIsRegistering] = useState(false);
  const [roll_number, setId] = useState("");
  const [user_name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [phone_number, setPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const verifyToken = async () => {
      if (deviceToken) {
        try {
          const response = await fetch(`${CONFIG.API_BASE_URL}/verify-token`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ token: deviceToken }),
          });

          const data = await response.json();
          if (data && data.valid) {
            const userId = data.roll_number;
            navigation.navigate("HomeScreen", { userId, deviceToken });
          }
        } catch (error) {
          Toast.show({
            type: "error",
            text1: "Token Verification Failed",
            text2: "Please login again",
            position: "top",
          });
        }
      }
    };

    verifyToken();
  }, [deviceToken]);

  const handleLogin = async () => {
    if (!roll_number || !password) {
      Toast.show({
        type: "error",
        text1: "Validation Error",
        text2: "Please enter both user ID and Password",
        position: "top",
      });
      return;
    }

    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roll_number, password }),
      });

      const data = await response.json();

      if (data.success) {
        const userId = roll_number;
        const token = deviceToken || "";

        await fetch(`${CONFIG.API_BASE_URL}/store-token`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ roll_number: userId, token }),
        });

        Toast.show({
          type: "success",
          text1: "Login Successful",
          text2: "Redirecting to user Dashboard",
          position: "top",
          visibilityTime: 300,
          onHide: () => {
            navigation.navigate("HomeScreen", { userId, deviceToken });
          },
        });
      } else {
        Toast.show({
          type: "error",
          text1: "Login Failed",
          text2: "Invalid credentials",
          position: "top",
        });
      }
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Login failed. Please try again.",
        position: "top",
      });
    }
  };

  const handleRegister = async () => {
    if (!roll_number || !user_name || !password || !phone_number) {
      Toast.show({
        type: "error",
        text1: "Validation Error",
        text2: "Please fill all fields",
        position: "top",
      });
      return;
    }

    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roll_number, user_name, password, phone_number }),
      });

      const data = await response.json();

      if (data.message && data.message.toLowerCase().includes("successfully")) {
        Toast.show({
          type: "success",
          text1: "Registration Successful",
          text2: "You can now log in",
          position: "top",
        });
        setIsRegistering(false);
      } else {
        Toast.show({
          type: "error",
          text1: "Registration Failed",
          text2: data.message || "Please try again",
          position: "top",
        });
      }
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Registration failed. Try again.",
        position: "top",
      });
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <StatusBar backgroundColor="#FFF8DC" barStyle="dark-content" />
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.innerContainer}>
          <View style={styles.logoContainer}>
            <Image
              source={require("../assets/main.png")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          <View style={styles.formContainer}>
            <View style={styles.inputWrapper}>
              <View style={styles.inputContainer}>
                <Icon
                  name="person-outline"
                  size={24}
                  color="#666"
                  style={styles.inputIcon}
                />
                <TextInput
                  placeholder="User ID"
                  value={roll_number}
                  onChangeText={setId}
                  style={styles.input}
                  placeholderTextColor="#999"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputContainer}>
                <Icon
                  name="lock-closed-outline"
                  size={24}
                  color="#666"
                  style={styles.inputIcon}
                />
                <TextInput
                  placeholder="Password"
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                  style={styles.input}
                  placeholderTextColor="#999"
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeIconContainer}
                >
                  <Icon
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={24}
                    color="#666"
                  />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              onPress={handleLogin}
              style={styles.loginButton}
            >
              <Text style={styles.loginButtonText}>
                Login
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableWithoutFeedback>
      <Toast />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "f5f5f5",
  },
  innerContainer: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 40,
  },
 logo: {
  width: 200,
  height: 200,
  borderRadius: 100, 
  marginBottom: 20,
},

  formContainer: {
    backgroundColor: "white",
    borderRadius: 20,
    padding: 25,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4.65,
    elevation: 8,
  },
  inputWrapper: {
    marginBottom: 20,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
    marginBottom: 15,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: 16,
    color: "#333",
  },
  eyeIconContainer: {
    padding: 10,
  },
  loginButton: {
    backgroundColor: "#FFA500",
    borderRadius: 10,
    padding: 15,
    alignItems: "center",
  },
  loginButtonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
});

export default Login;
import React, { useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert
} from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from "../context/AuthContext";

interface SignupScreenProps {
    onNavigateToSignin: () => void;
    onSignupSuccess: (email: string) => void;
}

const SignupScreen: React.FC<SignupScreenProps> = ({ onNavigateToSignin, onSignupSuccess }) => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const { signUp } = useAuth();

    const handleSignup = async () => {
        if (!email || !password) {
            Alert.alert("Error", "Please fill in all fields");
            return;
        }

        if (password.length < 6) {
            Alert.alert("Error", "Password must be at least 6 characters long");
            return;
        }

        setLoading(true);
        try {
            await signUp(email, password);
            // Navigate to email verification screen
            onSignupSuccess(email);
            // Clear form
            setEmail("");
            setPassword("");
        } catch (error) {
            Alert.alert("Error", error instanceof Error ? error.message : "Signup failed");
        } finally {
            setLoading(false);
        }
    };

    const handleLogin = () => {
        onNavigateToSignin();
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.formContainer}>
                <Text style={styles.title}>Create Account</Text>
                <Text style={styles.subtitle}>Enter your details to create a new account</Text>

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Email</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="you@example.com"
                        placeholderTextColor="#9CA3AF"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                    />
                </View>

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Password</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="••••••••"
                        placeholderTextColor="#9CA3AF"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                        autoCapitalize="none"
                    />
                    <Text style={styles.helperText}>Minimum 6 characters</Text>
                </View>

                <TouchableOpacity
                    style={[styles.signupButton, loading && styles.disabledButton]}
                    onPress={handleSignup}
                    disabled={loading}
                >
                    <Text style={styles.signupButtonText}>
                        {loading ? "Creating Account..." : "Sign Up"}
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.loginLink} onPress={handleLogin}>
                    <Text style={styles.loginLinkText}>Already have an account? Login</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F3F4F6",
        justifyContent: "center",
        paddingHorizontal: 20,
    },
    formContainer: {
        backgroundColor: "white",
        borderRadius: 16,
        padding: 32,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
    },
    title: {
        fontSize: 28,
        fontWeight: "600",
        color: "#374151",
        textAlign: "center",
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: "#9CA3AF",
        textAlign: "center",
        marginBottom: 32,
    },
    inputContainer: {
        marginBottom: 20,
    },
    label: {
        fontSize: 16,
        fontWeight: "500",
        color: "#374151",
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderColor: "#D1D5DB",
        borderRadius: 8,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 16,
        color: "#374151",
        backgroundColor: "#FFFFFF",
    },
    helperText: {
        fontSize: 14,
        color: "#9CA3AF",
        marginTop: 4,
    },
    signupButton: {
        backgroundColor: "#3B82F6",
        borderRadius: 8,
        paddingVertical: 16,
        marginTop: 12,
        marginBottom: 24,
    },
    signupButtonText: {
        color: "white",
        fontSize: 16,
        fontWeight: "600",
        textAlign: "center",
    },
    loginLink: {
        alignItems: "center",
    },
    loginLinkText: {
        fontSize: 16,
        color: "#3B82F6",
        fontWeight: "500",
    },
    disabledButton: {
        opacity: 0.6,
    },
});

export default SignupScreen;
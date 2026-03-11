import React from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    ScrollView
} from "react-native";

import { useAuth } from "../hooks/useAuth";

export function Login({ navigation }: { navigation?: any }) {

    const {
        email,
        password,
        setEmail,
        setPassword,
        handleLogin,
        isLoading,
        error
    } = useAuth(navigation);

    return (

        <View style={styles.container}>

            <Text style={styles.logo}>Stocknet</Text>

            <View style={styles.card}>

                <Text style={styles.title}>Bienvenido</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Correo electrónico"
                    value={email}
                    onChangeText={setEmail}
                    editable={!isLoading}
                    placeholderTextColor="#999"
                />

                <TextInput
                    style={styles.input}
                    placeholder="Contraseña"
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                    editable={!isLoading}
                    placeholderTextColor="#999"
                />

                <TouchableOpacity
                    style={[styles.button, isLoading && styles.buttonDisabled]}
                    onPress={handleLogin}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text style={styles.buttonText}>
                            Iniciar Sesión
                        </Text>
                    )}
                </TouchableOpacity>

                {error && (
                    <ScrollView 
                        style={styles.errorContainer}
                        nestedScrollEnabled={true}
                        scrollEnabled={true}
                    >
                        <Text style={styles.errorText}>{error}</Text>
                    </ScrollView>
                )}

                <TouchableOpacity
                    onPress={() => navigation?.navigate("Recover")}
                    disabled={isLoading}
                >
                    <Text style={[styles.recover, isLoading && { opacity: 0.5 }]}>
                        Recuperar contraseña
                    </Text>
                </TouchableOpacity>

            </View>

        </View>

    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        justifyContent: "center",
        padding: 20,
        backgroundColor: "#0f172a"
    },

    logo: {
        fontSize: 40,
        color: "white",
        textAlign: "center",
        marginBottom: 40,
        fontWeight: "bold"
    },

    card: {
        backgroundColor: "white",
        padding: 25,
        borderRadius: 10
    },

    title: {
        fontSize: 22,
        textAlign: "center",
        marginBottom: 20,
        fontWeight: "bold"
    },

    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        padding: 12,
        marginBottom: 15,
        borderRadius: 6
    },

    button: {
        backgroundColor: "#2563eb",
        padding: 15,
        borderRadius: 6,
        alignItems: "center"
    },

    buttonText: {
        color: "white",
        fontWeight: "bold"
    },

    buttonDisabled: {
        opacity: 0.6
    },

    errorContainer: {
        backgroundColor: "#fee2e2",
        borderWidth: 1,
        borderColor: "#fecaca",
        padding: 10,
        borderRadius: 6,
        marginVertical: 10,
        maxHeight: 120
    },

    errorText: {
        color: "#dc2626",
        fontSize: 13,
        lineHeight: 18
    },

    recover: {
        textAlign: "center",
        marginTop: 15,
        color: "#2563eb"
    },

    debugInfo: {
        color: "#999",
        fontSize: 11,
        textAlign: "center",
        marginTop: 15,
        fontStyle: "italic"
    }

});
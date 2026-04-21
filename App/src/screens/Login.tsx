import React, { useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    ScrollView,
    Modal,
    Alert
} from "react-native";
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from "../hooks/useAuth";
import { useChangePassword } from "../hooks/useChangePassword";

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

    const {
        step,
        loading: recoverLoading,
        error: recoverError,
        success: recoverSuccess,
        code,
        setCode,
        newPassword,
        setNewPassword,
        confirmPassword,
        setConfirmPassword,
        email: recoverEmail,
        setEmail: setRecoverEmail,
        requestCode,
        verifyCode,
        changePassword
    } = useChangePassword();

    const [showRecoverModal, setShowRecoverModal] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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
                    keyboardType="email-address"
                />

                <View style={styles.passwordContainer}>
                    <TextInput
                        style={styles.inputPassword}
                        placeholder="Contraseña"
                        secureTextEntry={!showPassword}
                        value={password}
                        onChangeText={setPassword}
                        editable={!isLoading}
                        placeholderTextColor="#999"
                    />
                    <TouchableOpacity
                        onPress={() => setShowPassword(!showPassword)}
                        style={styles.passwordToggle}
                    >
                        <Ionicons
                            name={showPassword ? 'eye' : 'eye-off'}
                            size={20}
                            color="#999"
                        />
                    </TouchableOpacity>
                </View>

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
                    onPress={() => setShowRecoverModal(true)}
                    disabled={isLoading}
                >
                    <Text style={[styles.recover, isLoading && { opacity: 0.5 }]}>
                        Recuperar contraseña
                    </Text>
                </TouchableOpacity>

            </View>

            {/* Modal de Recuperación de Contraseña */}
            <Modal
                visible={showRecoverModal}
                transparent
                animationType="slide"
                onRequestClose={() => setShowRecoverModal(false)}
            >
                <View style={styles.modalContainer}>
                    <ScrollView 
                        style={styles.modalContent}
                        contentContainerStyle={{ flexGrow: 1 }}
                    >
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Recuperar Contraseña</Text>
                            <TouchableOpacity
                                onPress={() => setShowRecoverModal(false)}
                                style={styles.closeBtn}
                            >
                                <Text style={styles.closeBtnText}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Step 1: Request Code */}
                        {step === 'request-code' && (
                            <View style={styles.stepContainer}>
                                <Text style={styles.stepTitle}>Paso 1: Ingresa tu correo</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Correo electrónico"
                                    value={recoverEmail}
                                    onChangeText={setRecoverEmail}
                                    editable={!recoverLoading}
                                    placeholderTextColor="#999"
                                    keyboardType="email-address"
                                />

                                {recoverError && (
                                    <Text style={styles.errorText}>{recoverError}</Text>
                                )}
                                {recoverSuccess && (
                                    <Text style={styles.successText}>{recoverSuccess}</Text>
                                )}

                                <TouchableOpacity
                                    style={[styles.button, recoverLoading && styles.buttonDisabled]}
                                    onPress={requestCode}
                                    disabled={recoverLoading}
                                >
                                    {recoverLoading ? (
                                        <ActivityIndicator color="white" />
                                    ) : (
                                        <Text style={styles.buttonText}>Enviar Código</Text>
                                    )}
                                </TouchableOpacity>
                            </View>
                        )}

                        {/* Step 2: Verify Code */}
                        {step === 'verify-code' && (
                            <View style={styles.stepContainer}>
                                <Text style={styles.stepTitle}>Paso 2: Verifica el código</Text>
                                <Text style={styles.stepDescription}>
                                    Ingresa el código que recibiste en {recoverEmail}
                                </Text>

                                <TextInput
                                    style={styles.input}
                                    placeholder="Código de verificación"
                                    value={code}
                                    onChangeText={setCode}
                                    editable={!recoverLoading}
                                    placeholderTextColor="#999"
                                    keyboardType="numeric"
                                />

                                {recoverError && (
                                    <Text style={styles.errorText}>{recoverError}</Text>
                                )}
                                {recoverSuccess && (
                                    <Text style={styles.successText}>{recoverSuccess}</Text>
                                )}

                                <TouchableOpacity
                                    style={[styles.button, recoverLoading && styles.buttonDisabled]}
                                    onPress={verifyCode}
                                    disabled={recoverLoading}
                                >
                                    {recoverLoading ? (
                                        <ActivityIndicator color="white" />
                                    ) : (
                                        <Text style={styles.buttonText}>Verificar Código</Text>
                                    )}
                                </TouchableOpacity>
                            </View>
                        )}

                        {/* Step 3: Change Password */}
                        {step === 'change-password' && (
                            <View style={styles.stepContainer}>
                                <Text style={styles.stepTitle}>Paso 3: Nueva contraseña</Text>

                                <View style={styles.passwordContainer}>
                                    <TextInput
                                        style={styles.inputPassword}
                                        placeholder="Nueva contraseña"
                                        secureTextEntry={!showNewPassword}
                                        value={newPassword}
                                        onChangeText={setNewPassword}
                                        editable={!recoverLoading}
                                        placeholderTextColor="#999"
                                    />
                                    <TouchableOpacity
                                        onPress={() => setShowNewPassword(!showNewPassword)}
                                        style={styles.passwordToggle}
                                    >
                                        <Ionicons
                                            name={showNewPassword ? 'eye' : 'eye-off'}
                                            size={20}
                                            color="#999"
                                        />
                                    </TouchableOpacity>
                                </View>

                                <View style={styles.passwordContainer}>
                                    <TextInput
                                        style={styles.inputPassword}
                                        placeholder="Confirmar contraseña"
                                        secureTextEntry={!showConfirmPassword}
                                        value={confirmPassword}
                                        onChangeText={setConfirmPassword}
                                        editable={!recoverLoading}
                                        placeholderTextColor="#999"
                                    />
                                    <TouchableOpacity
                                        onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                                        style={styles.passwordToggle}
                                    >
                                        <Ionicons
                                            name={showConfirmPassword ? 'eye' : 'eye-off'}
                                            size={20}
                                            color="#999"
                                        />
                                    </TouchableOpacity>
                                </View>

                                {recoverError && (
                                    <Text style={styles.errorText}>{recoverError}</Text>
                                )}
                                {recoverSuccess && (
                                    <Text style={styles.successText}>{recoverSuccess}</Text>
                                )}

                                <TouchableOpacity
                                    style={[styles.button, recoverLoading && styles.buttonDisabled]}
                                    onPress={async () => {
                                        const success = await changePassword();
                                        if (success) {
                                            Alert.alert('Éxito', 'Contraseña cambiada correctamente', [
                                                { text: 'OK', onPress: () => setShowRecoverModal(false) }
                                            ]);
                                        }
                                    }}
                                    disabled={recoverLoading}
                                >
                                    {recoverLoading ? (
                                        <ActivityIndicator color="white" />
                                    ) : (
                                        <Text style={styles.buttonText}>Cambiar Contraseña</Text>
                                    )}
                                </TouchableOpacity>
                            </View>
                        )}
                    </ScrollView>
                </View>
            </Modal>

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
        color: "#000000",
        borderWidth: 1,
        borderColor: "#ccc",
        padding: 12,
        marginBottom: 15,
        borderRadius: 6
    },

    passwordContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 6,
        marginBottom: 15,
        paddingRight: 12
    },

    inputPassword: {
        flex: 1,
        color: '#000000',
        padding: 12
    },

    passwordToggle: {
        padding: 8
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
        lineHeight: 18,
        marginBottom: 10
    },

    successText: {
        color: "#059669",
        fontSize: 13,
        lineHeight: 18,
        marginBottom: 10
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
    },

    /* Modal Styles */
    modalContainer: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "flex-end"
    },

    modalContent: {
        backgroundColor: "white",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingBottom: 30
    },

    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: "#e5e7eb"
    },

    modalTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#1f2937"
    },

    closeBtn: {
        padding: 5
    },

    closeBtnText: {
        fontSize: 24,
        color: "#6b7280"
    },

    stepContainer: {
        padding: 20
    },

    stepTitle: {
        fontSize: 16,
        fontWeight: "600",
        marginBottom: 10,
        color: "#1f2937"
    },

    stepDescription: {
        fontSize: 13,
        color: "#6b7280",
        marginBottom: 15
    }

});
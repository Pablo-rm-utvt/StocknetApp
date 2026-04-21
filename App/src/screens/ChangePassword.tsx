import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useChangePassword } from '../hooks/useChangePassword';
import { Ionicons } from '@expo/vector-icons';

export function ChangePassword({ navigation }: { navigation?: any }) {
  const authContext = useContext(AuthContext);
  const [showNewPassword, setShowNewPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  
  const {
    step,
    loading,
    error,
    success,
    code,
    setCode,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    email,
    setEmail,
    requestCode,
    verifyCode,
    changePassword,
    resetForm,
  } = useChangePassword();

  const handleRequestCode = async () => {
    const success = await requestCode();
    if (!success) {
      Alert.alert('Error', error || 'No se pudo enviar el código');
    }
  };

  const handleVerifyCode = async () => {
    const success = await verifyCode();
    if (!success) {
      Alert.alert('Error', error || 'Código inválido');
    }
  };

  const handleChangePassword = async () => {
    const success = await changePassword();
    if (success) {
      Alert.alert('Éxito', 'Contraseña cambiada correctamente');
      setTimeout(() => {
        navigation.goBack();
      }, 1500);
    } else {
      Alert.alert('Error', error || 'No se pudo cambiar la contraseña');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {/* Header */}
        

        {/* Progress Indicator */}
        <View style={styles.progressContainer}>
          <View
            style={[
              styles.progressStep,
              step === 'request-code' || step === 'verify-code' || step === 'change-password'
                ? styles.progressStepActive
                : styles.progressStepInactive,
            ]}
          >
            <Text style={styles.progressStepText}>1</Text>
          </View>
          <View style={[styles.progressLine, step !== 'request-code' && styles.progressLineActive]} />

          <View
            style={[
              styles.progressStep,
              step === 'verify-code' || step === 'change-password'
                ? styles.progressStepActive
                : styles.progressStepInactive,
            ]}
          >
            <Text style={styles.progressStepText}>2</Text>
          </View>
          <View style={[styles.progressLine, step === 'change-password' && styles.progressLineActive]} />

          <View
            style={[
              styles.progressStep,
              step === 'change-password' ? styles.progressStepActive : styles.progressStepInactive,
            ]}
          >
            <Text style={styles.progressStepText}>3</Text>
          </View>
        </View>

        <View style={styles.content}>
          {/* Error Message */}
          {error && (
            <View style={styles.alertContainer}>
              <Ionicons name="alert-circle" size={20} color="#EF4444" />
              <Text style={styles.alertText}>{error}</Text>
            </View>
          )}

          {/* Success Message */}
          {success && (
            <View style={[styles.alertContainer, styles.successAlert]}>
              <Ionicons name="checkmark-circle" size={20} color="#10B981" />
              <Text style={[styles.alertText, { color: '#10B981' }]}>{success}</Text>
            </View>
          )}

          {/* Step 1: Request Code */}
          {step === 'request-code' && (
            <View style={styles.stepContainer}>
              <Text style={styles.stepTitle}>Solicitar Código de Verificación</Text>
              <Text style={styles.stepDescription}>
                Ingresa tu correo electrónico para recibir un código de verificación
              </Text>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Correo Electrónico</Text>
                <View style={styles.inputContainer}>
                  <Ionicons name="mail" size={20} color="#64748B" />
                  <TextInput
                    style={styles.input}
                    placeholder="tu@correo.com"
                    placeholderTextColor="#cbd5e1"
                    value={email}
                    onChangeText={setEmail}
                    editable={!loading}
                    keyboardType="email-address"
                  />
                </View>
              </View>

              <TouchableOpacity
                style={[styles.button, styles.primaryButton, loading && styles.buttonDisabled]}
                onPress={handleRequestCode}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <>
                    <Ionicons name="send" size={20} color="white" />
                    <Text style={styles.buttonText}>Enviar Código</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* Step 2: Verify Code */}
          {step === 'verify-code' && (
            <View style={styles.stepContainer}>
              <Text style={styles.stepTitle}>Verificar Código</Text>
              <Text style={styles.stepDescription}>
                Ingresa el código que recibiste en {email}
              </Text>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Código de Verificación</Text>
                <View style={styles.inputContainer}>
                  <Ionicons name="key" size={20} color="#64748B" />
                  <TextInput
                    style={styles.input}
                    placeholder="Ingresa el código"
                    placeholderTextColor="#cbd5e1"
                    value={code}
                    onChangeText={setCode}
                    editable={!loading}
                    maxLength={6}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <View style={styles.buttonGroup}>
                <TouchableOpacity
                  style={[styles.button, styles.secondaryButton]}
                  onPress={() => {
                    resetForm();
                    handleRequestCode();
                  }}
                  disabled={loading}
                >
                  <Text style={[styles.buttonText, { color: '#10B981' }]}>Volver</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.button, styles.primaryButton, loading && styles.buttonDisabled]}
                  onPress={handleVerifyCode}
                  disabled={loading || !code.trim()}
                >
                  {loading ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <>
                      <Ionicons name="checkmark" size={20} color="white" />
                      <Text style={styles.buttonText}>Verificar</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Step 3: Change Password */}
          {step === 'change-password' && (
            <View style={styles.stepContainer}>
              <Text style={styles.stepTitle}>Crear Nueva Contraseña</Text>
              <Text style={styles.stepDescription}>
                Ingresa tu nueva contraseña (mínimo 6 caracteres)
              </Text>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Nueva Contraseña</Text>
                <View style={styles.inputContainer}>
                  <Ionicons name="key" size={20} color="#64748B" />
                  <TextInput
                    style={styles.input}
                    placeholder="Nueva contraseña"
                    placeholderTextColor="#cbd5e1"
                    secureTextEntry={!showNewPassword}
                    value={newPassword}
                    onChangeText={setNewPassword}
                    editable={!loading}
                  />
                  <TouchableOpacity
                    onPress={() => setShowNewPassword(!showNewPassword)}
                    style={styles.eyeButton}
                  >
                    <Ionicons
                      name={showNewPassword ? 'eye' : 'eye-off'}
                      size={20}
                      color="#64748B"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Confirmar Contraseña</Text>
                <View style={styles.inputContainer}>
                  <Ionicons name="key" size={20} color="#64748B" />
                  <TextInput
                    style={styles.input}
                    placeholder="Confirma tu contraseña"
                    placeholderTextColor="#cbd5e1"
                    secureTextEntry={!showConfirmPassword}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    editable={!loading}
                  />
                  <TouchableOpacity
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={styles.eyeButton}
                  >
                    <Ionicons
                      name={showConfirmPassword ? 'eye' : 'eye-off'}
                      size={20}
                      color="#64748B"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {newPassword && confirmPassword && newPassword !== confirmPassword && (
                <View style={[styles.alertContainer, { marginBottom: 16 }]}>
                  <Ionicons name="warning" size={20} color="#F59E0B" />
                  <Text style={[styles.alertText, { color: '#F59E0B' }]}>
                    Las contraseñas no coinciden
                  </Text>
                </View>
              )}

              <View style={styles.buttonGroup}>
                <TouchableOpacity
                  style={[styles.button, styles.secondaryButton]}
                  onPress={() => {
                    resetForm();
                    navigation.goBack();
                  }}
                  disabled={loading}
                >
                  <Text style={[styles.buttonText, { color: '#10B981' }]}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.button,
                    styles.primaryButton,
                    (loading || newPassword !== confirmPassword || !newPassword) &&
                      styles.buttonDisabled,
                  ]}
                  onPress={handleChangePassword}
                  disabled={loading || newPassword !== confirmPassword || !newPassword}
                >
                  {loading ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <>
                      <Ionicons name="save" size={20} color="white" />
                      <Text style={styles.buttonText}>Cambiar Contraseña</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  scrollContainer: {
    flex: 1,
  },

  header: {
    backgroundColor: '#10B981',
    paddingTop: 40,
    paddingBottom: 20,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },

  title: {
    fontSize: 20,
    fontWeight: '700',
    color: 'white',
    flex: 1,
    textAlign: 'center',
  },

  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 24,
    justifyContent: 'center',
  },

  progressStep: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#E2E8F0',
  },

  progressStepActive: {
    backgroundColor: '#10B981',
  },

  progressStepInactive: {
    backgroundColor: '#E2E8F0',
  },

  progressStepText: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
  },

  progressLine: {
    flex: 1,
    height: 2,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 8,
  },

  progressLineActive: {
    backgroundColor: '#10B981',
  },

  content: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },

  alertContainer: {
    flexDirection: 'row',
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 16,
    alignItems: 'center',
    gap: 10,
  },

  successAlert: {
    backgroundColor: '#DCFCE7',
  },

  alertText: {
    flex: 1,
    color: '#EF4444',
    fontSize: 13,
    fontWeight: '500',
  },

  stepContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
  },

  stepTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 8,
  },

  stepDescription: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 20,
  },

  formGroup: {
    marginBottom: 16,
  },

  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 8,
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },

  input: {
    flex: 1,
    color: '#000000',
    fontSize: 14,
  },

  eyeButton: {
    padding: 4,
  },

  buttonGroup: {
    flexDirection: 'row',
    gap: 12,
  },

  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  primaryButton: {
    backgroundColor: '#10B981',
  },

  secondaryButton: {
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: '#10B981',
  },

  buttonDisabled: {
    opacity: 0.5,
  },

  buttonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
});

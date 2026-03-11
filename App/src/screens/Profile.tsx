import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { useAuth } from '../hooks/useAuth';

export function Profile({ navigation }: { navigation?: any }) {
  const authContext = useContext(AuthContext);
  const { handleLogout } = useAuth(navigation);
  const [user, setUser] = useState({
    nombre_usuario: '',
    correo_usuario: '',
    tipo_usuario: '',
    num_telefono: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const obtenerUsuario = async () => {
      try {
        setLoading(true);
        setError('');

        // Usar la información del contexto de autenticación
        if (authContext?.email) {
          setUser({
            nombre_usuario: authContext.username || authContext.email.split('@')[0],
            correo_usuario: authContext.email,
            tipo_usuario: 'usuario',
            num_telefono: '',
          });
        } else {
          setError('No hay sesión activa');
        }
      } catch (err: any) {
        console.error('Error al cargar perfil:', err);
        setError('Error al cargar la información del usuario');
      } finally {
        setLoading(false);
      }
    };

    obtenerUsuario();
  }, [authContext?.email]);

  const handleChangePassword = () => {
    Alert.alert(
      'Cambiar Contraseña',
      'Esta función está disponible próximamente',
      [{ text: 'OK' }]
    );
  };

  const getUserTypeColor = (type: string) => {
    return type === 'admin' ? '#dc2626' : '#f59e0b';
  };

  const getUserTypeLabel = (type: string) => {
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Mi Perfil</Text>
        <Text style={styles.subtitle}>Información de tu cuenta</Text>
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
          </View>
        )}

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#10b981" />
            <Text style={styles.loadingText}>Cargando información...</Text>
          </View>
        ) : (
          <>
            {/* Información de la Cuenta */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Información de la Cuenta</Text>

              <View style={styles.card}>
                <View style={styles.infoItem}>
                  <Text style={styles.label}>Nombre de Usuario</Text>
                  <View style={styles.valueContainer}>
                    <Text style={styles.value}>
                      {user.nombre_usuario || 'N/A'}
                    </Text>
                  </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.infoItem}>
                  <Text style={styles.label}>Correo Electrónico</Text>
                  <View style={styles.valueContainer}>
                    <Text style={styles.value}>
                      {user.correo_usuario || 'N/A'}
                    </Text>
                  </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.infoItem}>
                  <Text style={styles.label}>Tipo de Usuario</Text>
                  <View style={styles.badgeContainer}>
                    <View
                      style={[
                        styles.badge,
                        { backgroundColor: getUserTypeColor(user.tipo_usuario) },
                      ]}
                    >
                      <Text style={styles.badgeText}>
                        {getUserTypeLabel(user.tipo_usuario) || 'N/A'}
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.infoItem}>
                  <Text style={styles.label}>Teléfono</Text>
                  <View style={styles.valueContainer}>
                    <Text style={styles.value}>
                      {user.num_telefono || 'Sin registrar'}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Seguridad */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Seguridad</Text>

              <View style={styles.card}>
                <View style={styles.alertContainer}>
                  <Text style={styles.alertText}>✓ Tu sesión está segura</Text>
                </View>

                <View style={styles.securityItem}>
                  <Text style={styles.securityLabel}>Último acceso</Text>
                  <Text style={styles.securityValue}>Hoy</Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.securityItem}>
                  <Text style={styles.securityLabel}>Estado de la cuenta</Text>
                  <View style={styles.statusContainer}>
                    <Text style={styles.statusText}>✓ Cuenta activa</Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.changePasswordButton}
                  onPress={handleChangePassword}
                >
                  <Text style={styles.changePasswordText}>Cambiar Contraseña</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Acciones */}
            <View style={styles.section}>
              <TouchableOpacity
                style={styles.logoutButton}
                onPress={() => {
                  Alert.alert(
                    'Cerrar Sesión',
                    '¿Estás seguro de que deseas cerrar sesión?',
                    [
                      { text: 'Cancelar', onPress: () => {} },
                      {
                        text: 'Cerrar Sesión',
                        onPress: handleLogout,
                        style: 'destructive',
                      },
                    ]
                  );
                }}
              >
                <Text style={styles.logoutButtonText}>Cerrar Sesión</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },

  header: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },

  subtitle: {
    fontSize: 14,
    color: '#cbd5e1',
  },

  scrollContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 20,
  },

  errorContainer: {
    backgroundColor: '#7f1d1d',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
  },

  errorText: {
    color: '#fecaca',
    fontSize: 14,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },

  loadingText: {
    color: '#cbd5e1',
    marginTop: 12,
    fontSize: 14,
  },

  section: {
    marginBottom: 24,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
    marginBottom: 12,
  },

  card: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },

  infoItem: {
    marginBottom: 12,
  },

  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94a3b8',
    marginBottom: 8,
    textTransform: 'uppercase',
  },

  valueContainer: {
    backgroundColor: '#0f172a',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },

  value: {
    fontSize: 14,
    color: 'white',
    fontWeight: '600',
  },

  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },

  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '700',
  },

  divider: {
    height: 1,
    backgroundColor: '#334155',
    marginVertical: 12,
  },

  alertContainer: {
    backgroundColor: '#065f46',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
  },

  alertText: {
    color: '#d1fae5',
    fontSize: 14,
    fontWeight: '500',
  },

  securityItem: {
    marginBottom: 12,
  },

  securityLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94a3b8',
    marginBottom: 8,
  },

  securityValue: {
    fontSize: 14,
    color: 'white',
    fontWeight: '600',
  },

  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  statusText: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '600',
  },

  changePasswordButton: {
    backgroundColor: '#f59e0b',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 16,
  },

  changePasswordText: {
    color: '#000',
    fontSize: 14,
    fontWeight: '700',
  },

  logoutButton: {
    backgroundColor: '#dc2626',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },

  logoutButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
});

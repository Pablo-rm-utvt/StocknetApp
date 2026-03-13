import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useContext } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AuthContext } from '../context/AuthContext';
import { useAuth } from '../hooks/useAuth';

const { width } = Dimensions.get('window');

export function Home({ navigation }: { navigation?: any }) {
  const authContext = useContext(AuthContext);
  const { handleLogout } = useAuth(navigation);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 18) return 'Buenas tardes';
    return 'Buenas noches';
  };

  const getUserRole = () => {
    return authContext?.type_usuario === 'admin' ? 'Administrador' : 'Empleado';
  };

  const getRoleIcon = () => {
    return authContext?.type_usuario === 'admin' ? 'shield-account' : 'briefcase';
  };

  const getRoleBgColor = () => {
    return authContext?.type_usuario === 'admin' ? '#7f1d1d' : '#78350f';
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.greeting}>{getGreeting()},</Text>
          <Text style={styles.username}>{authContext?.username || 'Usuario'}</Text>
        </View>
        <View style={[styles.roleBadge, { backgroundColor: getRoleBgColor() }]}>
          <MaterialCommunityIcons
            name={getRoleIcon()}
            size={24}
            color="white"
          />
        </View>
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Welcome Card */}
        <View style={styles.welcomeCard}>
          <Text style={styles.welcomeTitle}>¡Bienvenido!</Text>
          <Text style={styles.welcomeSubtitle}>
            Estás en el sistema como <Text style={styles.roleHighlight}>{getUserRole()}</Text>
          </Text>
          <Text style={styles.welcomeEmail}>{authContext?.email}</Text>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Acciones Rápidas</Text>

          {/* Grid de acciones */}
          <View style={styles.actionsGrid}>
            {/* Buscar Productos */}
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => navigation?.navigate('Search')}
            >
              <MaterialCommunityIcons
                name="magnify"
                size={32}
                color="#10b981"
                style={styles.actionIcon}
              />
              <Text style={styles.actionTitle}>Buscar Productos</Text>
              <Text style={styles.actionDesc}>Encuentra los mejores precios</Text>
            </TouchableOpacity>

            {/* Mi Perfil */}
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => navigation?.navigate('Profile')}
            >
              <MaterialCommunityIcons
                name="account-circle"
                size={32}
                color="#3b82f6"
                style={styles.actionIcon}
              />
              <Text style={styles.actionTitle}>Mi Perfil</Text>
              <Text style={styles.actionDesc}>Información de cuenta</Text>
            </TouchableOpacity>

            {/* Mis Compras */}
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => navigation?.navigate('ShoppingList')}
            >
              <MaterialCommunityIcons
                name="shopping-outline"
                size={32}
                color="#f59e0b"
                style={styles.actionIcon}
              />
              <Text style={styles.actionTitle}>Compras</Text>
              <Text style={styles.actionDesc}>Tu lista de productos</Text>
            </TouchableOpacity>

            {/* Scraping */}
            {authContext?.type_usuario === 'admin' && (
              <TouchableOpacity
                style={styles.actionCard}
                onPress={() => navigation?.navigate('Scraping')}
              >
                <MaterialCommunityIcons
                  name="web"
                  size={32}
                  color="#ef4444"
                  style={styles.actionIcon}
                />
                <Text style={styles.actionTitle}>Web Scraping</Text>
                <Text style={styles.actionDesc}>Administra tus scrapers</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Información útil */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Información Útil</Text>

          <View style={styles.infoCard}>
            <MaterialCommunityIcons
              name="lightbulb-outline"
              size={24}
              color="#f59e0b"
              style={styles.infoIcon}
            />
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Consejos para uso</Text>
              <Text style={styles.infoText}>
                Utiliza la búsqueda avanzada para encontrar los mejores precios en diferentes sitios web.
              </Text>
            </View>
          </View>

          <View style={styles.infoCard}>
            <MaterialCommunityIcons
              name="lock-outline"
              size={24}
              color="#10b981"
              style={styles.infoIcon}
            />
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Tu privacidad</Text>
              <Text style={styles.infoText}>
                Tus datos están protegidos y encriptados en nuestros servidores.
              </Text>
            </View>
          </View>
        </View>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  headerContent: {
    flex: 1,
  },

  greeting: {
    fontSize: 14,
    color: '#cbd5e1',
    fontWeight: '500',
  },

  username: {
    fontSize: 28,
    color: 'white',
    fontWeight: 'bold',
    marginTop: 4,
  },

  roleBadge: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#dc2626',
    marginLeft: 12,
  },

  scrollContainer: {
    flex: 1,
    paddingHorizontal: 15,
    paddingVertical: 20,
  },

  welcomeCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 20,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: '#334155',
  },

  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },

  welcomeSubtitle: {
    fontSize: 14,
    color: '#cbd5e1',
    marginBottom: 12,
  },

  roleHighlight: {
    color: '#10b981',
    fontWeight: 'bold',
  },

  welcomeEmail: {
    fontSize: 12,
    color: '#94a3b8',
  },

  section: {
    marginBottom: 30,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: 'white',
    marginBottom: 15,
  },

  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },

  actionCard: {
    width: (width - 50) / 2,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 15,
    borderWidth: 1,
    borderColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
  },

  actionIcon: {
    marginBottom: 10,
  },

  actionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
    textAlign: 'center',
    marginBottom: 4,
  },

  actionDesc: {
    fontSize: 11,
    color: '#94a3b8',
    textAlign: 'center',
  },

  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
    alignItems: 'flex-start',
  },

  infoIcon: {
    marginRight: 12,
    marginTop: 2,
  },

  infoContent: {
    flex: 1,
  },

  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
    marginBottom: 4,
  },

  infoText: {
    fontSize: 12,
    color: '#cbd5e1',
    lineHeight: 18,
  },

  logoutButton: {
    backgroundColor: '#dc2626',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 20,
  },

  logoutButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
});


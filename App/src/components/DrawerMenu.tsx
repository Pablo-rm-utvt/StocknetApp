import React, { useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { DrawerContentScrollView, DrawerContentComponentProps } from '@react-navigation/drawer';
import { appTheme } from '../styles/theme';
import { BtnTouch } from './BtnTouch';

interface Props{
    title: string;
    navigate: () => void;
    isActive?: boolean;
}

const BtnDrawer = ( { title, navigate, isActive }: Props ) => {
    return(
        <TouchableOpacity
            onPress={ navigate }
            style={[styles.drawerButton, isActive && styles.drawerButtonActive]}
        >
            <Text style={[styles.drawerButtonIcon, isActive && styles.drawerButtonIconActive]}>
                
            </Text>
            <Text
                style={[styles.drawerButtonText, isActive && styles.drawerButtonTextActive]}
            >
                { title }
            </Text>
        </TouchableOpacity>
    );
}

export const DrawerMenu = ( { navigation, state }: DrawerContentComponentProps ) => {
    const authContext = useContext( AuthContext );
    const { isLoggedIn, username, email, logout } = authContext || {
        isLoggedIn: false,
        username: null,
        email: null,
        logout: () => {}
    };
    
    const isadmin = authContext?.type_usuario === 'admin';

    const currentRoute = state?.routes?.[state?.index ?? 0]?.name;

    return(
        <DrawerContentScrollView 
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
        >
            {/* Header with user info */}
            <View style={styles.header}>
                <View style={styles.userAvatar}>
                    <Text style={styles.avatarText}>
                        {(username || email || 'U')?.charAt(0).toUpperCase()}
                    </Text>
                </View>
                <View style={styles.userInfo}>
                    <Text style={styles.userName} numberOfLines={1}>
                        {authContext?.type_usuario === 'admin' ? `Admin: ${username || email}` : username || email || "Empleado"}
                    </Text>
                    <Text style={styles.userEmail} numberOfLines={1}>
                        {email || "no@logeado.com"}
                    </Text>
                </View>
            </View>

            <View style={styles.divider} />

            {/* Navigation Items */}
            <View style={styles.menuSection}>
                <Text style={styles.sectionLabel}>MENÚ PRINCIPAL</Text>
                
                <BtnDrawer
                    title='Inicio'
                    navigate={ () => navigation.navigate("Home") }
                    isActive={currentRoute === "Home"}
                />
                <BtnDrawer
                    title='Registros'
                    navigate={ () => navigation.navigate("Search") }
                    isActive={currentRoute === "Search"}
                />
                {authContext?.type_usuario === 'admin' && (
                <BtnDrawer
                    title='Web Scraping'
                    navigate={ () => navigation.navigate("Scraping") }
                    isActive={currentRoute === "Scraping"}
                />
                )}
                <BtnDrawer
                    title='Lista de Compras'
                    navigate={ () => navigation.navigate("ShoppingList") }
                    isActive={currentRoute === "ShoppingList"}
                />
            </View>

            {/* Account Section */}
            <View style={styles.menuSection}>
                <Text style={styles.sectionLabel}>CUENTA</Text>
                
                <BtnDrawer
                    title='Mi Perfil'
                    navigate={ () => navigation.navigate("Profile") }
                    isActive={currentRoute === "Profile"}
                />
            </View>

            {/* Spacer */}
            <View style={{ flex: 1 }} />

            {/* Logout Button */}
            <View style={styles.footerSection}>
                <BtnTouch
                    titulo='Cerrar Sesión'
                    action={ () => logout() }
                    color='red'
                />
            </View>
        </DrawerContentScrollView>
    );
}

const styles = StyleSheet.create({
    scrollView: {
        flex: 1,
        backgroundColor: '#0f172a',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 20,
        backgroundColor: '#1e293b',
    },
    userAvatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#10b981',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    avatarText: {
        color: 'white',
        fontSize: 20,
        fontWeight: 'bold',
    },
    userInfo: {
        flex: 1,
    },
    userName: {
        fontSize: 16,
        fontWeight: '700',
        color: 'white',
        marginBottom: 4,
    },
    userEmail: {
        fontSize: 12,
        color: '#94a3b8',
    },
    divider: {
        height: 1,
        backgroundColor: '#334155',
        marginVertical: 12,
    },
    menuSection: {
        paddingHorizontal: 8,
        marginBottom: 20,
    },
    sectionLabel: {
        fontSize: 11,
        fontWeight: '700',
        color: '#64748b',
        marginBottom: 12,
        paddingHorizontal: 8,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    drawerButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 12,
        marginBottom: 4,
        borderRadius: 8,
    },
    drawerButtonActive: {
        backgroundColor: '#10b981',
    },
    drawerButtonIcon: {
        fontSize: 18,
        marginRight: 12,
        color: '#cbd5e1',
    },
    drawerButtonIconActive: {
        color: '#0f172a',
    },
    drawerButtonText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#cbd5e1',
    },
    drawerButtonTextActive: {
        fontWeight: '700',
        color: '#0f172a',
    },
    footerSection: {
        paddingHorizontal: 8,
        paddingVertical: 16,
    },
});
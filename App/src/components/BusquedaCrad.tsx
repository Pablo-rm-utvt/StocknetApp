import React from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    ActivityIndicator
} from "react-native";
import { useAuth } from "../hooks/useAuth";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useProductosPagnited } from "../hooks/useProductosPagnited";
import { ProductCard } from "./ProductCard";
import { useNavigation } from '@react-navigation/native';
import type { DrawerNavigationProp } from '@react-navigation/drawer';
import type { RootDrawerNavigator } from '../navigation/DrawerNavigator';

type BusquedaCardNavigationProp = DrawerNavigationProp<RootDrawerNavigator>;

export const BusquedaCrad = ({ nombre }: { nombre: string }) => {
    const authContext = useContext(AuthContext);
    const navigation = useNavigation<BusquedaCardNavigationProp>();
    const { handleLogout } = useAuth();
    const { productos = [], currentPage, totalPages, loading, error, nextPage, prevPage } = useProductosPagnited();

    if (error) {
        return (
            <View style={styles.container}>
                <Text style={styles.errorText}>{error}</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Resultados de búsqueda</Text>
                <Text style={styles.email}>
                    {authContext?.email}
                </Text>
            </View>
            
            {loading && !productos.length ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#10b981" />
                </View>
            ) : (
                <FlatList
                    data={productos}
                    keyExtractor={(item) => item.id.toString()}
                    numColumns={2}
                    renderItem={({ item }) => (
                        <ProductCard product={item} onPress={() => {
                            navigation.navigate('ProductDetail', { id: item.id });
                        }} />
                    )}
                    contentContainerStyle={styles.listContent}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f3f4f6',
        paddingHorizontal: 16,
        paddingTop: 40
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#111827'
    },
    email: {
        fontSize: 14,
        color: '#6b7280'
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    errorText: {
        color: '#ef4444',
        fontSize: 16,
        textAlign: 'center'
    },
    listContent: {
        paddingBottom: 16
    }});
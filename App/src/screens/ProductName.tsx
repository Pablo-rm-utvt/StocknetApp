import React from "react";
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    RefreshControl
} from "react-native";
import { useRoute } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import { useProductosNombre } from "../hooks/useProductosNombre";
import { ProductCard } from "../components/ProductCard";
import type { DrawerNavigationProp } from '@react-navigation/drawer';
import type { RouteProp } from '@react-navigation/native';
import type { RootDrawerNavigator } from '../navigation/DrawerNavigator';

type ProductNameNavigationProp = DrawerNavigationProp<RootDrawerNavigator, 'ProductName'>;
type ProductNameRouteProp = RouteProp<RootDrawerNavigator, 'ProductName'>;

export const ProductName = () => {
    const route = useRoute<ProductNameRouteProp>();
    const navigation = useNavigation<ProductNameNavigationProp>();
    const nombre = route.params?.nombre || "";
    const { productos, loading, error, fetchProductos, currentPage, totalPages, prevPage, nextPage } = useProductosNombre(nombre);

    React.useLayoutEffect(() => {
        navigation.setOptions({
            headerLeft: () => (
                <TouchableOpacity
                    style={{ marginLeft: 16 }}
                    onPress={() => navigation.navigate('Search')}
                >
                    <Text style={{ color: '#fff', fontSize: 18 }}>←</Text>
                </TouchableOpacity>
            ),
        });
    }, [navigation]);

    const renderProducto = ({ item }: any) => (
        <ProductCard product={item} onPress={() => {
            navigation.navigate('ProductDetail', { id: item.id });
        }} />
    );

    return (
        <View style={styles.container}>
            
            {error && (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            )}

            {loading && (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#0066cc" />
                </View>
            )}

            {!loading && productos.length === 0 && (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>No se encontraron productos</Text>
                </View>
            )}

            <FlatList
                data={productos}
                renderItem={renderProducto}
                keyExtractor={(item) => item.id.toString()}
                numColumns={2}
                refreshControl={
                    <RefreshControl
                        refreshing={loading}
                        onRefresh={() => fetchProductos(nombre)}
                    />
                }
            />

            <View style={styles.pagination}>
                            
                {currentPage > 1 && (
                    <TouchableOpacity style={styles.paginationButton} onPress={() => {prevPage() }}>
                        <Text style={{color:"white"}}>Anterior</Text>
                    </TouchableOpacity>
                )}
                <Text style={{color:"white", position:"absolute", left: "50%", transform: [{ translateX: -20 }] }}>{`${currentPage} / ${totalPages}`}</Text>
                {currentPage < totalPages && (
                    <TouchableOpacity style={styles.paginationButton} onPress={() => { nextPage() }}>
                        <Text style={{color:"white"}}>Siguiente</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#10192e",
    },
    headerSearch: {
        padding: 16,
        backgroundColor: "#10192e",
        borderBottomWidth: 1,
        borderBottomColor: "#10192e",
    },
    searchTitle: {
        fontSize: 16,
        fontWeight: "600",
        color: "#fff",
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    errorContainer: {
        backgroundColor: "#ffebee",
        padding: 12,
        margin: 16,
        borderRadius: 8,
    },
    errorText: {
        color: "#c62828",
        fontSize: 14,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    emptyText: {
        fontSize: 16,
        color: "#999",
    },
    listContainer: {
        justifyContent: "space-between",
        paddingHorizontal: 8,
        marginVertical: 8,
    },

    pagination: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 5,
        padding: 16,
    },

    paginationButton: {
        padding: 8,
        backgroundColor: '#152751',
        borderRadius: 20,
    },
});
//paginacion de productos http://localhost:8000/api/productos
import React, { useState } from 'react';
import { useProductosPagnited } from '../hooks/useProductosPagnited';
import { View, TextInput, TouchableOpacity, FlatList, Text, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ProductCard } from '../components/ProductCard';
import type { DrawerNavigationProp } from '@react-navigation/drawer';
import type { RootDrawerNavigator } from '../navigation/DrawerNavigator';

type SearchNavigationProp = DrawerNavigationProp<RootDrawerNavigator, 'Search'>;

export const Search = () => {
    const navigation = useNavigation<SearchNavigationProp>();
    const { productos, currentPage, totalPages, nextPage, prevPage, fetchProductos, loading } = useProductosPagnited();
    const [searchQuery, setSearchQuery] = useState('');
    
    const handleSearch = () => {
        if (searchQuery.trim()) {
            navigation.navigate('ProductName', { nombre: searchQuery });
        }
    };
    
    return (
        <View style={styles.container}>
            <View style={styles.containerInput}>
                <TextInput
                style={styles.searchInput}
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder='nombre del producto'/>
                <TouchableOpacity
                style={styles.searchButton}
                    onPress={handleSearch}
                >
                    <Text>🔍</Text>
                </TouchableOpacity>
            </View>
            <FlatList
                data={productos}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <ProductCard product={item} onPress={() => {
                        navigation.navigate('ProductDetail', { id: item.id });
                    }} />
                )}
                numColumns={2}
                refreshControl={
                    <RefreshControl refreshing={loading} onRefresh={fetchProductos} />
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
        backgroundColor: '#10192e',
        flex: 1,
        padding: 16,
    },
    item: {
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#ccc',
    },
    pagination: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 5,
        
    },
    error: {
        color: 'red',
        marginBottom: 16,
    },
    paginationButton: {
        padding: 8,
        backgroundColor: '#152751',
        borderRadius: 20,
    },
    searchInput: {
        backgroundColor: 'white', 
        padding: 8, 
        borderRadius: 8, 
        marginBottom: 16,
        width: '90%'

    },
    containerInput: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,

    },
    searchButton: {
        marginLeft: 8,
        bottom: 6,
        alignSelf: 'center',
        padding: 10,
        backgroundColor: '#182b56',
        borderRadius: 20,
    }
}); 
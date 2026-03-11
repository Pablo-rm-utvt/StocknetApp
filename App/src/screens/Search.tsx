//paginacion de productos http://localhost:8000/api/productos
import React, { useState } from 'react';
import { useProductosPagnited } from '../hooks/useProductosPagnited';
import { View, TextInput, TouchableOpacity, FlatList, Text, StyleSheet } from 'react-native';
import { ProductCard } from '../components/ProductCard';
export const Search = () => {
    const { productos, currentPage, totalPages, nextPage, prevPage } = useProductosPagnited();

    return (
        <View style={styles.container}>
            <View style={styles.containerInput}>
                <TextInput
                style={styles.searchInput}
                placeholder='nombre del producto'/>
                <TouchableOpacity
                    onPress={()=>{console.log("buscando producto")}}
                >
                    <Text>🔍</Text>
                </TouchableOpacity>
            </View>
            <FlatList
                data={productos}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => <ProductCard product={item} />}
                numColumns={2}
            />
            <View style={styles.pagination}>
                <TouchableOpacity style={styles.paginationButton} onPress={() => { currentPage > 1 && prevPage() }}>
                    <Text style={{color:"white"}}>Anterior</Text>
                </TouchableOpacity>
                <Text style={{color:"white"}}>{`${currentPage} / ${totalPages}`}</Text>
                <TouchableOpacity style={styles.paginationButton} onPress={() => {currentPage < totalPages && nextPage()}}>
                    <Text style={{ color: 'white' }}>Siguiente</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#354660',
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
        marginTop: 16,
    },
    error: {
        color: 'red',
        marginBottom: 16,
    },
    paginationButton: {
        padding: 8,
        backgroundColor: '#1e293b',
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

    }
}); 
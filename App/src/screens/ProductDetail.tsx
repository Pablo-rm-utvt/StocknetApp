import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    ActivityIndicator,
    TouchableOpacity,
    ScrollView,
    TextInput,
    Alert,
    Image,
} from "react-native";
import { useRoute } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { Ionicons } from '@expo/vector-icons';
import type { DrawerNavigationProp } from '@react-navigation/drawer';
import type { RouteProp } from '@react-navigation/native';
import type { RootDrawerNavigator } from '../navigation/DrawerNavigator';
import { useProductDetail } from "../hooks/useProductDetail";

type ProductDetailNavigationProp = DrawerNavigationProp<RootDrawerNavigator, 'ProductDetail'>;
type ProductDetailRouteProp = RouteProp<RootDrawerNavigator, 'ProductDetail'>;

export const ProductDetail = () => {
    const route = useRoute<ProductDetailRouteProp>();
    const navigation = useNavigation<ProductDetailNavigationProp>();
    const authContext = useContext(AuthContext);
    const productoId = route.params?.id || 0;

    const isAdmin = authContext?.type_usuario === 'admin';
    
    const { producto, loading, error, updating, updateProducto, deleteProducto } = useProductDetail(productoId);
    const [stockMax, setStockMax] = useState<string>("");
    const [stockMin, setStockMin] = useState<string>("");
    const [isEditMode, setIsEditMode] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    console.log('🔐 tipo_usuario en ProductDetail:', authContext?.type_usuario);
    console.log('👤 isAdmin:', isAdmin);

    React.useEffect(() => {
        if (producto) {
            setStockMax(producto.stock_max.toString());
            setStockMin(producto.stock_min.toString());
        }
    }, [producto]);

    const handleSave = async () => {
        const stockMaxNum = parseInt(stockMax);
        const stockMinNum = parseInt(stockMin);

        if (isNaN(stockMaxNum) || isNaN(stockMinNum)) {
            Alert.alert('Error', 'Por favor ingresa números válidos');
            return;
        }

        if (stockMinNum > stockMaxNum) {
            Alert.alert('Error', 'El stock mínimo no puede ser mayor al stock máximo');
            return;
        }

        const result = await updateProducto(stockMaxNum, stockMinNum);
        
        if (result.success) {
            Alert.alert('Éxito', result.message);
            setIsEditMode(false);
        } else {
            Alert.alert('Error', result.message);
        }
    };

    const handleDelete = async () => {
        Alert.alert(
            'Confirmar eliminación',
            `¿Eliminar el producto "${producto?.nombre_producto}"?`,
            [
                {
                    text: 'Cancelar',
                    onPress: () => {},
                    style: 'cancel',
                },
                {
                    text: 'Eliminar',
                    onPress: async () => {
                        setIsDeleting(true);
                        const result = await deleteProducto();
                        setIsDeleting(false);
                        
                        if (result.success) {
                            Alert.alert('Éxito', result.message, [
                                {
                                    text: 'OK',
                                    onPress: () => navigation.navigate('Search'),
                                },
                            ]);
                        } else {
                            Alert.alert('Error', result.message);
                        }
                    },
                    style: 'destructive',
                },
            ]
        );
    };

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
            headerRight: isAdmin ? () => (
                <TouchableOpacity
                    style={{ marginRight: 16 }}
                    onPress={handleDelete}
                    disabled={isDeleting}
                >
                    <Ionicons name="trash" size={24} color={isDeleting ? '#666' : '#ff4444'} />
                </TouchableOpacity>
            ) : undefined,
        });
    }, [navigation, isDeleting, isAdmin]);

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#0066cc" />
            </View>
        );
    }

    if (error && !producto) {
        return (
            <View style={styles.centerContainer}>
                <Text style={styles.errorText}>{error}</Text>
            </View>
        );
    }

    if (!producto) {
        return (
            <View style={styles.centerContainer}>
                <Text style={styles.errorText}>Producto no encontrado</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer} keyboardShouldPersistTaps="handled">
            <View style={styles.header}>
                <Text style={styles.title}>{producto.nombre_producto}</Text>
            </View>

            {producto.imagen_producto && (
                <View style={styles.imageContainer}>
                    <Image
                        source={{ uri: producto.imagen_producto }}
                        style={styles.productImage}
                        resizeMode="contain"
                    />
                </View>
            )}

            {error && (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            )}
            <View style={styles.card}>
                <View style={styles.row}>
                    <Text style={styles.label}>ID Producto:</Text>
                    <Text style={styles.value}>{producto.id}</Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.row}>
                    <Text style={styles.label}>Clave:</Text>
                    <Text style={styles.value}>{producto.clave_producto}</Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.row}>
                    <Text style={styles.label}>Precio:</Text>
                    <Text style={styles.value}>${producto.precio_producto.toFixed(2)}</Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.row}>
                    <Text style={styles.label}>Fecha Creación:</Text>
                    <Text style={styles.value}>
                        {new Date(producto.created_at).toLocaleDateString('es-MX')}
                    </Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.row}>
                    <Text style={styles.label}>Última Actualización:</Text>
                    <Text style={styles.value}>
                        {new Date(producto.updated_at).toLocaleDateString('es-MX')}
                    </Text>
                </View>
            </View>

            {authContext?.type_usuario === 'admin' ? (
            <View style={styles.stockCard}>
                <Text style={styles.sectionTitle}>Gestión de Stock</Text>

                <View style={styles.stockRow}>
                    <View style={styles.stockField}>
                        <Text style={styles.label}>Stock Máximo:</Text>
                        {isEditMode ? (
                            <TextInput
                                style={styles.input}
                                placeholder="Ingresa stock máximo"
                                placeholderTextColor="#666"
                                value={stockMax}
                                onChangeText={setStockMax}
                                keyboardType="numeric"
                                editable={!updating}
                            />
                        ) : (
                            <Text style={styles.value}>{stockMax} unidades</Text>
                        )}
                    </View>

                    <View style={styles.stockField}>
                        <Text style={styles.label}>Stock Mínimo:</Text>
                        {isEditMode ? (
                            <TextInput
                                style={styles.input}
                                placeholder="Ingresa stock mínimo"
                                placeholderTextColor="#666"
                                value={stockMin}
                                onChangeText={setStockMin}
                                keyboardType="numeric"
                                editable={!updating}
                            />
                        ) : (
                            <Text style={styles.value}>{stockMin} unidades</Text>
                        )}
                    </View>
                </View>

                <View style={styles.buttonContainer}>
                    {!isEditMode ? (
                        <>
                            <TouchableOpacity
                                style={styles.editButton}
                                onPress={() => setIsEditMode(true)}
                            >
                                <Text style={styles.buttonText}>Editar Stock</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.deleteButton, isDeleting && styles.disabledButton]}
                                onPress={handleDelete}
                                disabled={isDeleting}
                            >
                                <Ionicons name="trash" size={18} color="#fff" style={{ marginRight: 8 }} />
                                <Text style={styles.buttonText}>Eliminar</Text>
                            </TouchableOpacity>
                        </>
                    ) : (
                        <>
                            <TouchableOpacity
                                style={[styles.saveButton, updating && styles.disabledButton]}
                                onPress={handleSave}
                                disabled={updating}
                            >
                                {updating ? (
                                    <ActivityIndicator size="small" color="#fff" />
                                ) : (
                                    <Text style={styles.buttonText}>Guardar</Text>
                                )}
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.cancelButton, updating && styles.disabledButton]}
                                onPress={() => {
                                    setIsEditMode(false);
                                    setStockMax(producto.stock_max.toString());
                                    setStockMin(producto.stock_min.toString());
                                }}
                                disabled={updating}
                            >
                                <Text style={styles.buttonText}>❌ Cancelar</Text>
                            </TouchableOpacity>
                        </>
                    )}
                        
                    
                </View>
            </View>
            ) : ((<View style={styles.stockRow}>
                            <Text style={styles.label}>Stock Actual:</Text>
                            <Text style={styles.value}>{producto.stock_max} unidades</Text>
                        </View>))}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#0f172a",
    },
    contentContainer: {
        padding: 16,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: "#0f172a",
    },
    header: {
        marginBottom: 20,
        paddingBottom: 16,
        borderBottomWidth: 2,
        borderBottomColor: "#1e293b",
    },
    imageContainer: {
        backgroundColor: "#1e293b",
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: "#334155",
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 300,
    },
    productImage: {
        width: '100%',
        height: 300,
    },
    title: {
        fontSize: 24,
        fontWeight: "700",
        color: "#fff",
    },
    card: {
        backgroundColor: "#1e293b",
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: "#334155",
    },
    stockCard: {
        backgroundColor: "#1e293b",
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: "#334155",
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "600",
        color: "#fff",
        marginBottom: 16,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
    },
    stockRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 16,
        gap: 12,
    },
    stockField: {
        flex: 1,
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        color: "#cbd5e1",
    },
    value: {
        fontSize: 16,
        fontWeight: "700",
        color: "#0066cc",
        marginTop: 8,
    },
    divider: {
        height: 1,
        backgroundColor: "#334155",
    },
    input: {
        backgroundColor: "#0f172a",
        borderWidth: 1,
        borderColor: "#334155",
        borderRadius: 8,
        padding: 12,
        color: "#fff",
        fontSize: 16,
        marginTop: 8,
    },
    buttonContainer: {
        gap: 10,
    },
    editButton: {
        backgroundColor: "#0066cc",
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    saveButton: {
        backgroundColor: "#10b981",
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    cancelButton: {
        backgroundColor: "#ef4444",
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    deleteButton: {
        backgroundColor: "#dc2626",
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'center',
    },
    disabledButton: {
        opacity: 0.6,
    },
    buttonText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "600",
    },
    errorContainer: {
        backgroundColor: "#7f1d1d",
        borderLeftWidth: 4,
        borderLeftColor: "#dc2626",
        padding: 12,
        borderRadius: 8,
        marginBottom: 16,
    },
    errorText: {
        color: "#fecaca",
        fontSize: 14,
    },
});

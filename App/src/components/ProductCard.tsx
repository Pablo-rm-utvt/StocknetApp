import React from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image
} from "react-native";
import { Datum } from "../interfaces/productosInterface";

interface ProductCardProps {
    product: Datum;
    onPress?: () => void;
}

export function ProductCard({ product, onPress }: ProductCardProps) {
    const formatPrice = (price: number) => {
        return `$${price.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    const isInStock = product.stock_max > 0;

    return (
        <TouchableOpacity style={styles.card} onPress={onPress}>
            <View style={[styles.imageContainer, !isInStock && styles.outOfStock]}>
                {product.imagen_producto ? (
                    <Image
                        source={{ uri: product.imagen_producto }}
                        style={{ width: '100%', height: '100%' }}
                        resizeMode="cover"
                    />
                ) : (
                    <Text style={styles.productCode}>
                        {product.clave_producto}
                    </Text>
                )}
                {!isInStock && (
                    <View style={styles.outOfStockBadge}>
                        <Text style={styles.outOfStockText}>Agotado</Text>
                    </View>
                )}
            </View>

            <View style={styles.content}>
                <Text style={styles.productName} numberOfLines={2}>
                    {product.nombre_producto}
                </Text>

                <View style={styles.priceContainer}>
                    <Text style={styles.price}>
                        {formatPrice(product.precio_producto)}
                    </Text>
                </View>

                <View style={styles.stockContainer}>
                    <Text style={styles.stockLabel}>Stock:</Text>
                    <Text style={[
                        styles.stockValue,
                        isInStock ? styles.inStockText : styles.lowStockText
                    ]}>
                        {product.stock_max}
                    </Text>
                </View>

                <Text style={styles.minStock}>
                    Mínimo: {product.stock_min}
                </Text>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        flex: 1,
        backgroundColor: "#1e293b",
        borderRadius: 12,
        margin: 8,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3,
        elevation: 5
    },

    imageContainer: {
        height: 150,
        backgroundColor: "#0f172a",
        justifyContent: "center",
        alignItems: "center",
        position: "relative"
    },

    outOfStock: {
        opacity: 0.6
    },

    productCode: {
        fontSize: 36,
        fontWeight: "bold",
        color: "#64748b",
    },

    outOfStockBadge: {
        position: "absolute",
        top: 10,
        right: 10,
        backgroundColor: "#dc2626",
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 6
    },

    outOfStockText: {
        color: "white",
        fontWeight: "bold",
        fontSize: 12
    },

    content: {
        padding: 12,
        flex: 1,
        justifyContent: "space-between"
    },

    productName: {
        fontSize: 16,
        fontWeight: "600",
        color: "#f1f5f9",
        marginBottom: 8
    },

    priceContainer: {
        marginBottom: 10
    },

    price: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#10b981"
    },

    stockContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 6
    },

    stockLabel: {
        fontSize: 12,
        color: "#94a3b8",
        marginRight: 8
    },

    stockValue: {
        fontSize: 14,
        fontWeight: "bold"
    },

    inStockText: {
        color: "#10b981"
    },

    lowStockText: {
        color: "#f59e0b"
    },

    minStock: {
        fontSize: 12,
        color: "#94a3b8"
    }
});

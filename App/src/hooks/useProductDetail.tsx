import React from "react";
import { useState, useEffect } from "react";
import { Datum } from "../interfaces/productosInterface";
import { APi } from "../api/loginApi";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

export const useProductDetail = (productoId: number) => {
    const authContext = useContext(AuthContext);
    const [producto, setProducto] = useState<Datum | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [updating, setUpdating] = useState(false);

    const fetchProducto = async () => {
        try {
            setLoading(true);
            setError(null);
            const API_URL = `https://web-nebula.utvt.cloud/api/productos/${productoId}`;
            const response = await APi.get<Datum>(API_URL, {
                headers: {
                    Authorization: `Bearer ${authContext?.token}`
                }
            });
            
            setProducto(response.data);
        } catch (err: any) {
            setError('Error al cargar el producto');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const updateProducto = async (stock_max: number, stock_min: number) => {
        try {
            setUpdating(true);
            setError(null);
            const API_URL = `https://web-nebula.utvt.cloud/api/productos/${productoId}`;
            const response = await APi.put<Datum>(API_URL, {
                stock_max,
                stock_min
            }, {
                headers: {
                    Authorization: `Bearer ${authContext?.token}`
                }
            });
            
            setProducto(response.data);
            return { success: true, message: 'Producto actualizado correctamente' };
        } catch (err: any) {
            const errorMsg = err.response?.data?.message || 'Error al actualizar el producto';
            setError(errorMsg);
            console.error(err);
            return { success: false, message: errorMsg };
        } finally {
            setUpdating(false);
        }
    };

    const deleteProducto = async () => {
        try {
            setUpdating(true);
            setError(null);
            const API_URL = `https://web-nebula.utvt.cloud/api/productos/${productoId}`;
            await APi.delete(API_URL, {
                headers: {
                    Authorization: `Bearer ${authContext?.token}`
                }
            });
            
            return { success: true, message: 'Producto eliminado correctamente' };
        } catch (err: any) {
            const errorMsg = err.response?.data?.message || 'Error al eliminar el producto';
            setError(errorMsg);
            console.error(err);
            return { success: false, message: errorMsg };
        } finally {
            setUpdating(false);
        }
    };

    useEffect(() => {
        if (productoId && authContext?.token) {
            fetchProducto();
        }
    }, [productoId, authContext?.token]);

    return { producto, loading, error, updating, fetchProducto, updateProducto, deleteProducto };
};

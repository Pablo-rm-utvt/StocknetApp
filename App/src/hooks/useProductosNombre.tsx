import React from "react";
import { useState, useEffect } from "react";
import { Datum, Welcome } from "../interfaces/productosInterface";
import { APi } from "../api/loginApi";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

export const useProductosNombre = (nombre: string) => {
    const authContext = useContext(AuthContext);
    const [productos, setProductos] = useState<Datum[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    const fetchProductos = async (searchNombre: string, page: number = 1) => {
        if (!searchNombre.trim()) {
            setProductos([]);
            return;
        }
        try {
            setLoading(true);
            setError(null);
            const API_URL = `https://web-nebula.utvt.cloud/api/productos-nombre/${searchNombre}?page=${page}`;
            const response = await APi.get<Welcome>(API_URL, {
                headers: {
                    Authorization: `Bearer ${authContext?.token}`
                }
            });
            
            setProductos(response.data.data);
            setCurrentPage(response.data.current_page);
            setTotalPages(response.data.total_pages);
        } catch (err) {
            setError('Error al cargar productos');
            console.error(err);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchProductos(nombre, 1);
    }, [nombre, authContext?.token]);

    const nextPage = () => {
        if (currentPage < totalPages) {
            fetchProductos(nombre, currentPage + 1);
        }
    };

    const prevPage = () => {
        if (currentPage > 1) {
            fetchProductos(nombre, currentPage - 1);
        }
    };

    return { productos, currentPage, totalPages, loading, error, fetchProductos, nextPage, prevPage };
}
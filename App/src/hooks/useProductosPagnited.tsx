import React from "react";
import { useState, useContext, useEffect } from "react";
import { AuthContext } from "../context/AuthContext";
import { loginAPi } from "../api/loginApi";
import { Welcome, Datum } from "../interfaces/productosInterface";

export const useProductosPagnited = () => {
    const authContext = useContext(AuthContext);
    const [productos, setProductos] = useState<Datum[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchProductos = async (page: number = 1) => {
        try {
            setLoading(true);
            setError(null);
            const API_URL = "http://10.71.90.243:8000/api";
            const response = await loginAPi.get<Welcome>(`${API_URL}/productos?page=${page}`, {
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
    };

    useEffect(() => {
        fetchProductos(1);
    }, [authContext?.token]);

    const nextPage = () => {
        if (currentPage < totalPages) {
            fetchProductos(currentPage + 1);
        }
    };

    const prevPage = () => {
        if (currentPage > 1) {
            fetchProductos(currentPage - 1);
        }
    };

    const goToPage = (page: number) => {
        if (page >= 1 && page <= totalPages) {
            fetchProductos(page);
        }
    };

    return {
        productos,
        currentPage,
        totalPages,
        loading,
        error,
        nextPage,
        prevPage,
        goToPage,
        fetchProductos
    };
}
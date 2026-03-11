import React from "react";
import { useState, useEffect } from "react";
import { Datum, Welcome } from "../interfaces/productosInterface";
import { loginAPi } from "../api/loginApi";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

export const useProductosNombre = (nombre: string) => {
    const authContext = useContext(AuthContext);
    const [productos, setProductos] = useState<Datum[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchProductos = async (nombre: string) => {
        try {
            setLoading(true);
            setError(null);
            const API_URL = `http://10.71.90.243:8000/api/productos-nombre/${nombre}`;
            const response = await loginAPi.get<Welcome>(API_URL, {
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

    return { productos, currentPage, totalPages, loading, error, fetchProductos };
    }
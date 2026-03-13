import React from "react";
import { useState, useEffect } from "react";
import { Datum, Welcome } from "../interfaces/productosInterface";
import { loginAPi } from "../api/loginApi";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

export const useSearchPaginated = (query: string) => {
    const authContext = useContext(AuthContext);
    const [results, setResults] = useState<Datum[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchResults = async (producto: string) => {
        try {
            setLoading(true);
            setError(null);
            const API_URL = `https://web-nebula.utvt.cloud/api/basicos?q=${producto}`;
            const response = await loginAPi.get<Welcome>(API_URL, {
                headers: {
                    Authorization: `Bearer ${authContext?.token}`
                }
            });
        
            setResults(response.data.data);
            setCurrentPage(response.data.current_page);
            setTotalPages(response.data.total_pages);
        } catch (err) {
            setError('Error al cargar resultados');
            console.error(err);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (query) {
            fetchResults(query);
        } else {
            setResults([]);
            setCurrentPage(1);
            setTotalPages(1);
        }
    }, [query, authContext?.token]);

    const nextPage = () => {
        if (currentPage < totalPages) {
            fetchResults(query);
        }
    };

    const prevPage = () => {
        if (currentPage > 1) {
            fetchResults(query);
        }
    };

    const goToPage = (page: number) => {
        if (page >= 1 && page <= totalPages) {
            fetchResults(query);
        }
    };

    return { results, currentPage, totalPages, loading, error, nextPage, prevPage, goToPage };
}
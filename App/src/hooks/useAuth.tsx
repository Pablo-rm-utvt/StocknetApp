import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { APi } from "../api/loginApi";

export const useAuth = (navigation?: any) => {
    const authContext = useContext(AuthContext);
    
    if (!authContext) {
        throw new Error("useAuth debe ser usado dentro de AuthProvider");
    }

    const { login, logout } = authContext;
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleLogin = async () => {
        if (!email || !password) {
            setError("Por favor completa todos los campos");
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const API_URL = "https://web-nebula.utvt.cloud/api";
            const res = await APi.post(`${API_URL}/login`, {
                correo_usuario: email,
                contrasena_usuario: password
            });

            console.log('📨 Respuesta completa del login:', res.data);

            const token = res.data.token;
            const tipo_usuario = res.data.tipo_usuario || res.data.user?.tipo_usuario;
            const num_telefono = res.data.user?.num_telefono || '';
            const nombre_usuario = res.data.user?.nombre_usuario || email;
            const id_usuario = res.data.user?.id || res.data.id_usuario || 1;
            
            console.log('🔐 tipo_usuario extraído:', tipo_usuario);
            
            if (!token) {
                throw new Error("No se recibió token del servidor");
            }

            login(token, email, nombre_usuario, tipo_usuario, num_telefono, id_usuario);
            

            if (navigation) {
                navigation.navigate("Home");
            }

        } catch (error: any) {
            alert("Error de autenticación, revisa tu usuario y contraseña " );
        } finally {
            setIsLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        setEmail("");
        setPassword("");
        setError(null);
        if (navigation) {
            navigation.navigate("Login");
        }
    };
    return {

        email,
        password,
        setEmail,
        setPassword,
        handleLogin,
        handleLogout,
        isLoading,
        error
    };
};
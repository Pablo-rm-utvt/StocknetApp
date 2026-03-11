import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { loginAPi } from "../api/loginApi";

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
            const API_URL = "http://10.71.90.243:8000/api";
            const res = await loginAPi.post(`${API_URL}/login`, {
                correo_usuario: email,
                contrasena_usuario: password
            });

            const token = res.data.token;

            if (!token) {
                throw new Error("No se recibió token del servidor");
            }

            login(token, email);
            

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
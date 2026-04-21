import { useState } from 'react';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { APi } from '../api/loginApi';

interface Producto {
  nombre: string;
  precio: string;
  imagen?: string;
  link?: string;
}

export const useScraping = () => {
  const authContext = useContext(AuthContext);
  const [searchInput, setSearchInput] = useState('');
  const [minPrice, setMinPrice] = useState('0');
  const [maxPrice, setMaxPrice] = useState('9999');
  const [results, setResults] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sortOrder, setSortOrder] = useState('relevancia');
  const [savingIndex, setSavingIndex] = useState<number | null>(null);
  const [saveMessage, setSaveMessage] = useState('');

  const guardarProducto = async (producto: Producto, index: number) => {
    setSavingIndex(index);
    setSaveMessage('');

    try {
      const precio_limpio = parseFloat(
        (producto.precio || '0').replace(/[^0-9.]/g, '')
      );

      // Generar clave única basada en el nombre
      const hashStr = producto.nombre + new Date().getTime();
      let hash = 0;
      for (let i = 0; i < hashStr.length; i++) {
        const char = hashStr.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & 0x7fffffff;
      }
      const clave = (hash % 900000) + 100000;

      // Build payload - ensure imagen_producto always has a valid value
      const imagenProducto = producto.imagen && producto.imagen.trim() 
        ? producto.imagen 
        : 'https://via.placeholder.com/300x300?text=Producto';
      
      const payload: any = {
        clave_producto: clave,
        nombre_producto: producto.nombre,
        precio_producto: precio_limpio,
        tienda: 'scorpion',
        stock_max: 0,
        stock_min: 0,
        imagen_producto: imagenProducto,
      };

      console.log('📤 Payload enviado a useScraping:', payload);

      const response = await APi.post('https://web-nebula.utvt.cloud/api/productos', payload, {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      });
      console.log('📨 Respuesta del servidor:', response.data);
      console.log('Estado HTTP:', response.status);
      
      if (!response.status.toString().startsWith('2')) {
        const responseText = await response.data;
        setSaveMessage('Error: ' + responseText.substring(0, 100));
      } else {
        setSaveMessage('✓ Producto guardado correctamente');
        setTimeout(() => setSaveMessage(''), 3000);
      }
    } catch (err: any) {
      console.error('Error completo:', err);
      console.error('Error response:', err.response?.data);
      setSaveMessage('Error: ' + (err.response?.data?.message || err.message));
    } finally {
      setSavingIndex(null);
    }
  };

  const ejecutarScraping = async () => {
    if (!searchInput.trim()) {
      setError('Por favor ingresa un término de búsqueda');
      return;
    }

    setLoading(true);
    setError('');
    setResults([]);

    try {
      const query = encodeURIComponent(searchInput);
      
      console.log('🔍 Buscando:', searchInput);
      console.log('📝 Query encodificado:', query);
      console.log('🔐 Token:', authContext?.token ? 'Presente' : 'NO PRESENTE');
      
      const headers = {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(authContext?.token && { Authorization: `Bearer ${authContext.token}` })
      };

      console.log('📡 Headers enviados:', headers);

      // Buscar en ambas tiendas en paralelo
      const [responseBasicos, responseScopion] = await Promise.all([
        APi.get(`https://web-nebula.utvt.cloud/api/basicos?q=${query}`, { headers }).catch((err) => {
          console.error('❌ Error en Basicos:', {
            message: err.message,
            response: err.response?.data,
            status: err.response?.status,
            url: `https://web-nebula.utvt.cloud/api/basicos?q=${query}`
          });
          return { data: [] };
        }),
        APi.get(`https://web-nebula.utvt.cloud/api/scorpion?q=${query}`, { headers }).catch((err) => {
          console.error('❌ Error en Scorpion:', {
            message: err.message,
            response: err.response?.data,
            status: err.response?.status,
            url: `https://web-nebula.utvt.cloud/api/scorpion?q=${query}`
          });
          return { data: [] };
        })
      ]);

      console.log('📦 Resultados Basicos:', responseBasicos?.data?.length || 0, 'productos');
      if (responseBasicos?.data?.length > 0) {
        console.log('🏪 Primeros 3 de Basicos:', responseBasicos.data.slice(0, 3).map((p: any) => p.nombre || p.nombre_producto));
      }
      
      console.log('📦 Resultados Scorpion:', responseScopion?.data?.length || 0, 'productos');
      if (responseScopion?.data?.length > 0) {
        console.log('🏪 Primeros 3 de Scorpion:', responseScopion.data.slice(0, 3).map((p: any) => p.nombre || p.nombre_producto));
      }

      let productos: Producto[] = [
        ...((Array.isArray(responseBasicos?.data) ? responseBasicos.data : []) || []),
        ...((Array.isArray(responseScopion?.data) ? responseScopion.data : []) || [])
      ];

      console.log('📊 Total de productos antes de filtrar:', productos.length);

      // Filtrar por rango de precios
      productos = productos.filter((producto: Producto) => {
        const precio = parseFloat(
          (producto.precio || '0').replace(/[^0-9.]/g, '')
        );
        return (
          precio >= parseFloat(minPrice) && precio <= parseFloat(maxPrice)
        );
      });

      console.log('💰 Total después de filtrar por precio:', productos.length);
      console.log('✅ Rango de precio:', minPrice, '-', maxPrice);
      console.log('📋 Productos finales:', productos.length);

      // Ordenar resultados
      if (sortOrder === 'menor') {
        productos.sort((a: Producto, b: Producto) => {
          const precioA = parseFloat((a.precio || '0').replace(/[^0-9.]/g, ''));
          const precioB = parseFloat((b.precio || '0').replace(/[^0-9.]/g, ''));
          return precioA - precioB;
        });
      } else if (sortOrder === 'mayor') {
        productos.sort((a: Producto, b: Producto) => {
          const precioA = parseFloat((a.precio || '0').replace(/[^0-9.]/g, ''));
          const precioB = parseFloat((b.precio || '0').replace(/[^0-9.]/g, ''));
          return precioB - precioA;
        });
      }

      setResults(productos);
    } catch (err: any) {
      console.error('❌ Error general en búsqueda:', {
        message: err.message,
        stack: err.stack,
        response: err.response?.data,
        status: err.response?.status
      });
      setError(err.message || 'Error en la búsqueda');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return {
    searchInput,
    setSearchInput,
    minPrice,
    setMinPrice,
    maxPrice,
    setMaxPrice,
    results,
    loading,
    error,
    sortOrder,
    setSortOrder,
    savingIndex,
    saveMessage,
    guardarProducto,
    ejecutarScraping,
  };
};

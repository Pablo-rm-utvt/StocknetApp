import { useState } from 'react';
import { APi } from '../api/loginApi';

interface Producto {
  nombre: string;
  precio: string;
  imagen?: string;
  link?: string;
}

export const useScraping = () => {
  const [searchInput, setSearchInput] = useState('');
  const [websiteSelect, setWebsiteSelect] = useState('');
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

      const payload = {
        clave_producto: clave,
        nombre_producto: producto.nombre,
        precio_producto: precio_limpio,
        stock_max: 0,
        stock_min: 0,
      };

      console.log('Enviando payload:', payload);

      const response = await APi.post('https://web-nebula.utvt.cloud/api/productos', payload, {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      });

      console.log('Response status:', response.status);

      if (!response.status.toString().startsWith('2')) {
        const responseText = await response.data;
        setSaveMessage('Error: ' + responseText.substring(0, 100));
      } else {
        setSaveMessage('✓ Producto guardado correctamente');
        setTimeout(() => setSaveMessage(''), 3000);
      }
    } catch (err: any) {
      console.error('Error:', err);
      setSaveMessage('Error: ' + err.message);
    } finally {
      setSavingIndex(null);
    }
  };

  const ejecutarScraping = async () => {
    if (!websiteSelect) {
      setError('Por favor selecciona un sitio web');
      return;
    }
    if (!searchInput.trim()) {
      setError('Por favor ingresa un término de búsqueda');
      return;
    }

    setLoading(true);
    setError('');
    setResults([]);

    try {
      const endpoint =
        websiteSelect === 'basicos'
          ? 'https://web-nebula.utvt.cloud/api/basicos'
          : 'https://web-nebula.utvt.cloud/api/scorpion';
      const response = await APi.get(
        `${endpoint}?q=${encodeURIComponent(searchInput)}`
      );

      if (!response.status.toString().startsWith('2')) {
        throw new Error('Error en la búsqueda');
      }

      let productos: Producto[] = await response.data;

      // Filtrar por rango de precios
      productos = productos.filter((producto: Producto) => {
        const precio = parseFloat(
          (producto.precio || '0').replace(/[^0-9.]/g, '')
        );
        return (
          precio >= parseFloat(minPrice) && precio <= parseFloat(maxPrice)
        );
      });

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
      setError(err.message || 'Error en la búsqueda');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return {
    searchInput,
    setSearchInput,
    websiteSelect,
    setWebsiteSelect,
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

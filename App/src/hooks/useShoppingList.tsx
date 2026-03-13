import { useState, useEffect } from 'react';
import { APi } from '../api/loginApi';
export const useShoppingList = () => {
  const [productos, setProductos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarProductos();
  }, []);

  const cargarProductos = async () => {
    try {
      const response = await APi.get('https://web-nebula.utvt.cloud/api/productos');
      const data = await response.data;
      setProductos(data || []);
    } catch (err) {
      console.error('Error al cargar productos:', err);
    } finally {
      setLoading(false);
    }
  };

  const calcularTotal = () => {
    return productos
      .reduce((total, producto) => {
        return total + (parseFloat(producto.precio_producto) || 0);
      }, 0)
      .toFixed(2);
  };

  const eliminarProducto = async (id: number) => {
    try {
      await fetch(`https://web-nebula.utvt.cloud/api/productos/${id}`, {
        method: 'DELETE',
      });
      cargarProductos();
    } catch (err) {
      console.error('Error al eliminar:', err);
    }
  };

  return {
    productos,
    loading,
    calcularTotal,
    eliminarProducto,
  };
};

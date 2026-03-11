import { useState, useEffect } from 'react';

export const useShoppingList = () => {
  const [productos, setProductos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarProductos();
  }, []);

  const cargarProductos = async () => {
    try {
      const response = await fetch('http://10.71.90.243:8000/api/productos');
      const data = await response.json();
      setProductos(data.data || []);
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
      await fetch(`http://10.71.90.243:8000/api/productos/${id}`, {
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

import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { APi } from '../api/loginApi';

interface Producto {
  id: number;
  nombre_producto: string;
  precio_producto: string | number;
  clave_producto: string;
  tienda?: string;
}

interface Item {
  id: number;
  id_producto: number;
  cantidad: number;
  producto: Producto;
}

interface Lista {
  id: number;
  nombre_lista: string;
  items: Item[];
}

export const useShoppingList = () => {
  const authContext = useContext(AuthContext);
  const [listas, setListas] = useState<Lista[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);

  const userId = authContext?.id_usuario || 1;

  useEffect(() => {
    if (userId) {
      cargarDatos();
    }
  }, [userId]);

  const cargarDatos = async () => {
    try {
      setLoading(true);

      // Cargar listas del usuario
      const respListas = await APi.get(
        `https://web-nebula.utvt.cloud/api/listas/usuario/${userId}`
      );
      const dataListas = await respListas.data;
      if (dataListas.success) {
        setListas(dataListas.data || []);
      } else {
        setListas([]);
      }

      // Cargar productos disponibles
      const respProductos = await APi.get('https://web-nebula.utvt.cloud/api/productos');
      const dataProductos = await respProductos.data;
      setProductos(Array.isArray(dataProductos) ? dataProductos : dataProductos?.data || []);
    } catch (err) {
      console.error('Error al cargar datos:', err);
      setListas([]);
      setProductos([]);
    } finally {
      setLoading(false);
    }
  };

  const crearLista = async (nombre: string) => {
    if (!nombre.trim()) return false;

    try {
      const response = await APi.post('https://web-nebula.utvt.cloud/api/listas/crear', {
        id_usuario: userId,
        nombre_lista: nombre,
      });

      console.log('Respuesta crear lista:', response);

      if (response.status && response.status.toString().startsWith('2')) {
        await cargarDatos();
        return true;
      }
      return false;
    } catch (err: any) {
      console.error('Error al crear lista:', err);
      console.error('Error details:', err.response?.data);
      return false;
    }
  };

  const agregarProductoALista = async (
    idLista: number,
    idProducto: number,
    cantidad: number
  ) => {
    try {
      const response = await APi.post(
        'https://web-nebula.utvt.cloud/api/listas/agregar-producto',
        {
          id_usuario: userId,
          id_lista: idLista,
          id_producto: idProducto,
          cantidad,
        }
      );

      if (response.status && response.status.toString().startsWith('2')) {
        await cargarDatos();
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error al agregar producto:', err);
      return false;
    }
  };

  const eliminarProductoDeLista = async (id: number) => {
    try {
      const response = await APi.delete(
        `https://web-nebula.utvt.cloud/api/listas/eliminar-producto/${id}`
      );

      if (response.status && response.status.toString().startsWith('2')) {
        await cargarDatos();
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error:', err);
      return false;
    }
  };

  const eliminarLista = async (id: number) => {
    try {
      const response = await APi.delete(
        `https://web-nebula.utvt.cloud/api/listas/eliminar/${id}`
      );

      if (response.status && response.status.toString().startsWith('2')) {
        await cargarDatos();
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error:', err);
      return false;
    }
  };

  const calcularTotal = (items: Item[] | undefined) => {
    if (!items) return '0.00';
    return items
      .reduce((total, item) => {
        return total + (parseFloat(item.producto?.precio_producto || '0') * item.cantidad);
      }, 0)
      .toFixed(2);
  };

  const compararEnTiendas = async (items: Item[] | undefined) => {
    if (!items || items.length === 0) {
      return { success: false, message: 'La lista está vacía' };
    }

    try {
      const productosParaComparar = items.map((item) => ({
        link_slug: item.producto?.clave_producto,
        tienda: item.producto?.tienda || 'scorpion',
        cantidad: item.cantidad,
        nombre: item.producto?.nombre_producto,
      }));

      const response = await APi.post(
        'https://web-nebula.utvt.cloud/api/comparar',
        { productos: productosParaComparar }
      );

      if (response.status && response.status.toString().startsWith('2')) {
        const data = await response.data;
        return { success: true, urls: data.urls || [] };
      }
      return { success: false, message: 'Error en la comparación' };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  };

  const limpiarLista = (idLista: number) => {
    // Actualizar la lista para que no tenga items
    setListas((prevListas) =>
      prevListas.map((lista) =>
        lista.id === idLista ? { ...lista, items: [] } : lista
      )
    );
  };

  return {
    listas,
    productos,
    loading,
    usuario: authContext?.username || 'Usuario',
    crearLista,
    agregarProductoALista,
    eliminarProductoDeLista,
    eliminarLista,
    calcularTotal,
    compararEnTiendas,
    cargarDatos,
    limpiarLista,
  };
};

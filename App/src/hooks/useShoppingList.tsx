import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { APi } from '../api/loginApi';

interface Producto {
  id: number;
  nombre_producto: string;
  precio_producto: string | number;
  clave_producto: string;
  tienda?: string;
  imagen_producto?: string | null;
}

interface Item {
  id: number;
  id_producto: number;
  cantidad: number;
  producto: Producto;
  imagen_producto?: string | null;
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
      // Obtener la lista a eliminar
      const listaAEliminar = listas.find(l => l.id === id);
      
      if (!listaAEliminar || !listaAEliminar.items) {
        console.log('❌ Lista no encontrada:', id);
        return false;
      }

      console.log('🗑️ Eliminando lista:', listaAEliminar.nombre_lista);
      console.log('📦 Productos en esta lista:', listaAEliminar.items.length);

      // Para cada producto en la lista
      for (const item of listaAEliminar.items) {
        const productoId = item.id_producto;
        
        // Contar en cuántas listas aparece este producto
        let conteo = 0;
        for (const lista of listas) {
          if (lista.id !== id && lista.items?.some(i => i.id_producto === productoId)) {
            conteo++;
          }
        }

        console.log(`📌 Producto ${productoId}: aparece en ${conteo} otras listas`);

        // Si el producto solo está en esta lista, eliminarlo
        if (conteo === 0) {
          try {
            const deleteResponse = await APi.delete(
              `https://web-nebula.utvt.cloud/api/productos/${productoId}`,
              {
                headers: {
                  Authorization: `Bearer ${authContext?.token}`
                }
              }
            );
            console.log(`✅ Producto ${productoId} eliminado (solo estaba en esta lista)`);
          } catch (deleteErr) {
            console.error(`❌ Error al eliminar producto ${productoId}:`, deleteErr);
          }
        } else {
          console.log(`✅ Producto ${productoId} NO eliminado (está en ${conteo} otras listas)`);
        }
      }

      // Eliminar la lista
      const response = await APi.delete(
        `https://web-nebula.utvt.cloud/api/listas/eliminar/${id}`
      );

      if (response.status && response.status.toString().startsWith('2')) {
        console.log('✅ Lista eliminada correctamente');
        await cargarDatos();
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error:', err);
      return false;
    }
  };

  const guardarProducto = async (id: number, producto: {
    clave_producto: string;
    nombre_producto: string;
    precio_producto: number;
    tienda: string;
    stock_max: number;
    stock_min: number;
    imagen_producto?: string | null;
  }) => {
    try {
      const payload = {
        clave_producto: producto.clave_producto,
        nombre_producto: producto.nombre_producto,
        precio_producto: producto.precio_producto,
        tienda: producto.tienda,
        stock_max: producto.stock_max,
        stock_min: producto.stock_min,
        imagen_producto: producto.imagen_producto || 'https://via.placeholder.com/300x300?text=Producto',
      };

      const response = await APi.put(
        `https://web-nebula.utvt.cloud/api/productos/${id}`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${authContext?.token}`
          }
        }
      );

      if (response.status && response.status.toString().startsWith('2')) {
        await cargarDatos();
        return { success: true, data: response.data };
      }
      return { success: false, message: 'Error al guardar el producto' };
    } catch (err: any) {
      console.error('Error al guardar producto:', err);
      return { 
        success: false, 
        message: err.response?.data?.message || 'Error al guardar el producto' 
      };
    }
  };

  const calcularTotal = (items: Item[] | undefined) => {
    if (!items) return '0.00';
    return items
      .reduce((total, item) => {
        const precio = typeof item.producto?.precio_producto === 'number' 
          ? item.producto.precio_producto 
          : parseFloat(item.producto?.precio_producto || '0');
        return total + (precio * item.cantidad);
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
        imagen_producto: item.producto?.imagen_producto || item.imagen_producto || null,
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
    guardarProducto,
    calcularTotal,
    compararEnTiendas,
    cargarDatos,
    limpiarLista,
  };
};

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Image,
  Dimensions,
  Modal,
  Alert,
  RefreshControl,
} from 'react-native';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useAuth } from '../hooks/useAuth';
import { useScraping } from '../hooks/useScraping';
import { Ionicons } from '@expo/vector-icons';
import { APi } from '../api/loginApi';

const { width } = Dimensions.get('window');

export function Scraping({ navigation }: { navigation?: any }) {
  const authContext = useContext(AuthContext);
  const { handleLogout } = useAuth(navigation);
  const {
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
  } = useScraping();

  // Estados para modal de listas
  const [showListModal, setShowListModal] = useState(false);
  const [selectedProductoModal, setSelectedProductoModal] = useState<any>(null);
  const [listas, setListas] = useState<any[]>([]);
  const [loadingListas, setLoadingListas] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedLista, setSelectedLista] = useState('');
  const [nuevoNombreLista, setNuevoNombreLista] = useState('');
  const [selectedCantidad, setSelectedCantidad] = useState('1');
  const [modalAction, setModalAction] = useState<'select' | 'create'>('select');
  const [addingToList, setAddingToList] = useState(false);
  const [listaMessage, setListaMessage] = useState('');
  const [productosTemporales, setProductosTemporales] = useState<number[]>([]);

  const userId = authContext?.id_usuario || 1;

  useEffect(() => {
    cargarListas();
  }, []);

  const cargarListas = async () => {
    try {
      setLoadingListas(true);
      const response = await APi.get(
        `https://web-nebula.utvt.cloud/api/listas/usuario/${userId}`
      );
      const data = await response.data;
      if (data.success) {
        setListas(data.data || []);
      }
    } catch (err) {
      console.error('Error al cargar listas:', err);
    } finally {
      setLoadingListas(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await cargarListas();
    setRefreshing(false);
  };

  const eliminarProductosTemporales = async (idsAEliminar: number[]) => {
    if (!idsAEliminar || idsAEliminar.length === 0) {
      console.log('⚠️ No hay productos temporales para eliminar');
      return;
    }

    console.log('🗑️ Iniciando eliminación de productos:', idsAEliminar);

    try {
      for (const productoId of idsAEliminar) {
        try {
          const response = await APi.delete(`https://web-nebula.utvt.cloud/api/productos/${productoId}`, {
            headers: {
              Authorization: `Bearer ${authContext?.token}`,
            },
          });
          console.log('✅ Producto temporal eliminado:', productoId, 'Status:', response.status);
        } catch (deleteErr: any) {
          console.error('❌ Error al eliminar producto:', productoId, deleteErr.response?.data || deleteErr.message);
        }
      }
    } catch (err) {
      console.error('❌ Error general al eliminar productos temporales:', err);
    }
  };

  const cerrarModalYLimpiar = async () => {
    // Eliminar solo los productos temporales que se crearon en este modal
    console.log('📋 Productos temporales a eliminar:', productosTemporales);
    await eliminarProductosTemporales(productosTemporales);
    setShowListModal(false);
    setSelectedProductoModal(null);
    setModalAction('select');
    setSelectedCantidad('1');
    setNuevoNombreLista('');
    setSelectedLista('');
    setListaMessage('');
    setProductosTemporales([]);
    console.log('✅ Modal cerrado y productos temporales limpios');
  };

  const abrirModalProducto = (producto: any) => {
    setSelectedProductoModal(producto);
    setShowListModal(true);
    setModalAction('select');
    setSelectedCantidad('1');
    setNuevoNombreLista('');
    setSelectedLista('');
    setListaMessage('');
  };

  const crearListaYAgregarProducto = async () => {
    if (!nuevoNombreLista.trim()) {
      setListaMessage('Por favor ingresa un nombre para la lista');
      return;
    }

    try {
      setAddingToList(true);

      // 1️⃣ Primero crear el producto con imagen en tabla productos
      const precio_limpio = parseFloat(
        (selectedProductoModal.precio || '0').replace(/[^0-9.]/g, '')
      );

      const hashStr = selectedProductoModal.nombre + new Date().getTime();
      let hash = 0;
      for (let i = 0; i < hashStr.length; i++) {
        const char = hashStr.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & 0x7fffffff;
      }
      const clave = (hash % 900000) + 100000;

      const imagenProducto = selectedProductoModal.imagen && selectedProductoModal.imagen.trim()
        ? selectedProductoModal.imagen
        : 'https://via.placeholder.com/300x300?text=Producto';

      const payloadProducto = {
        clave_producto: clave.toString(),
        nombre_producto: selectedProductoModal.nombre,
        precio_producto: precio_limpio,
        tienda: 'scorpion',
        stock_max: 0,
        stock_min: 0,
        imagen_producto: imagenProducto,
      };

      console.log('📦 Creando producto con imagen:', payloadProducto);

      const respProducto = await APi.post(
        'https://web-nebula.utvt.cloud/api/productos',
        payloadProducto,
        {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
        }
      );

      if (!respProducto.status.toString().startsWith('2')) {
        throw new Error('Error al crear el producto');
      }

      const dataProducto = await respProducto.data;
      const idProducto = dataProducto.data?.id;

      console.log('✅ Producto creado con ID:', idProducto);
      
      // Guardar ID de producto temporal (usando función para evitar closure issues)
      setProductosTemporales(prevIds => [...prevIds, idProducto]);

      // 2️⃣ Crear lista
      const respLista = await APi.post(
        'https://web-nebula.utvt.cloud/api/listas/crear',
        {
          id_usuario: userId,
          nombre_lista: nuevoNombreLista,
        }
      );

      if (!respLista.status.toString().startsWith('2')) {
        throw new Error('Error al crear la lista');
      }

      const dataLista = await respLista.data;
      const idLista = dataLista.data?.id;

      if (!idLista) {
        throw new Error('No se obtuvo el ID de la lista');
      }

      // 3️⃣ Agregar producto a lista (ahora con id del producto creado)
      console.log('📸 URL de imagen ya guardada en producto, agregando a lista...');
      const respAgregar = await APi.post(
        'https://web-nebula.utvt.cloud/api/listas/agregar-producto',
        {
          id_usuario: userId,
          id_lista: idLista,
          id_producto: idProducto,
          cantidad: parseInt(selectedCantidad) || 1,
        }
      );

      if (!respAgregar.status.toString().startsWith('2')) {
        throw new Error('Error al agregar producto a la lista');
      }

      setListaMessage('✓ Lista creada y producto agregado');
      // Limpiar productos temporales guardados exitosamente
      setProductosTemporales([]);
      setTimeout(() => {
        setListaMessage('');
        setShowListModal(false);
        cargarListas();
      }, 2000);
    } catch (err: any) {
      setListaMessage('Error: ' + (err.message || 'Ocurrió un error'));
    } finally {
      setAddingToList(false);
    }
  };

  const agregarProductoAListaExistente = async () => {
    if (!selectedLista) {
      setListaMessage('Por favor selecciona una lista');
      return;
    }

    try {
      setAddingToList(true);

      // 1️⃣ Primero crear el producto con imagen en tabla productos
      const precio_limpio = parseFloat(
        (selectedProductoModal.precio || '0').replace(/[^0-9.]/g, '')
      );

      const hashStr = selectedProductoModal.nombre + new Date().getTime();
      let hash = 0;
      for (let i = 0; i < hashStr.length; i++) {
        const char = hashStr.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & 0x7fffffff;
      }
      const clave = (hash % 900000) + 100000;

      const imagenProducto = selectedProductoModal.imagen && selectedProductoModal.imagen.trim()
        ? selectedProductoModal.imagen
        : 'https://via.placeholder.com/300x300?text=Producto';

      const payloadProducto = {
        clave_producto: clave.toString(),
        nombre_producto: selectedProductoModal.nombre,
        precio_producto: precio_limpio,
        tienda: 'scorpion',
        stock_max: 0,
        stock_min: 0,
        imagen_producto: imagenProducto,
      };

      console.log('📦 Creando producto con imagen:', payloadProducto);

      const respProducto = await APi.post(
        'https://web-nebula.utvt.cloud/api/productos',
        payloadProducto,
        {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
        }
      );

      if (!respProducto.status.toString().startsWith('2')) {
        throw new Error('Error al crear el producto');
      }

      const dataProducto = await respProducto.data;
      const idProducto = dataProducto.data?.id;

      console.log('✅ Producto creado con ID:', idProducto);
      
      // Guardar ID de producto temporal (usando función para evitar closure issues)
      setProductosTemporales(prevIds => [...prevIds, idProducto]);

      // 2️⃣ Agregar producto a lista existente (con id del producto creado)
      const respAgregar = await APi.post(
        'https://web-nebula.utvt.cloud/api/listas/agregar-producto',
        {
          id_usuario: userId,
          id_lista: parseInt(selectedLista),
          id_producto: idProducto,
          cantidad: parseInt(selectedCantidad) || 1,
        }
      );

      if (!respAgregar.status.toString().startsWith('2')) {
        throw new Error('Error al agregar producto');
      }

      setListaMessage('✓ Producto agregado a la lista');
      // Limpiar productos temporales guardados exitosamente
      setProductosTemporales([]);
      setTimeout(() => {
        setListaMessage('');
        setShowListModal(false);
        cargarListas();
      }, 2000);
    } catch (err: any) {
      setListaMessage('Error: ' + (err.message || 'Ocurrió un error'));
    } finally {
      setAddingToList(false);
    }
  };

  return (
    <View style={styles.container}>

      <ScrollView
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#ef4444']}
            tintColor="#ef4444"
          />
        }
      >
        {/* Buscador Section */}
        <View style={styles.searchSection}>
          <Text style={styles.sectionTitle}>Buscar Productos</Text>

          {/* Search Input */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Producto a Buscar</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej: Pan, Queso"
              placeholderTextColor="#94a3b8"
              value={searchInput}
              onChangeText={setSearchInput}
            />
          </View>

          {/* Price Range */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Rango de Precio</Text>
            <View style={styles.priceRow}>
              <View style={styles.priceInputContainer}>
                <Text style={styles.smallLabel}>Mín</Text>
                <TextInput
                  style={styles.priceInput}
                  placeholder="0"
                  placeholderTextColor="#94a3b8"
                  value={minPrice}
                  onChangeText={setMinPrice}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.priceInputContainer}>
                <Text style={styles.smallLabel}>Máx</Text>
                <TextInput
                  style={styles.priceInput}
                  placeholder="9999"
                  placeholderTextColor="#94a3b8"
                  value={maxPrice}
                  onChangeText={setMaxPrice}
                  keyboardType="numeric"
                />
              </View>
            </View>
          </View>

          {/* Sort Order */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Ordenar por</Text>
            <View style={styles.selectContainer}>
              <TouchableOpacity
                style={[styles.selectOption, sortOrder === 'relevancia' && styles.selectOptionActive]}
                onPress={() => setSortOrder('relevancia')}
              >
                <Text style={[styles.selectOptionText, sortOrder === 'relevancia' && styles.selectOptionTextActive]}>
                  Relevancia
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.selectOption, sortOrder === 'menor' && styles.selectOptionActive]}
                onPress={() => setSortOrder('menor')}
              >
                <Text style={[styles.selectOptionText, sortOrder === 'menor' && styles.selectOptionTextActive]}>
                  Menor
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.selectOption, sortOrder === 'mayor' && styles.selectOptionActive]}
                onPress={() => setSortOrder('mayor')}
              >
                <Text style={[styles.selectOptionText, sortOrder === 'mayor' && styles.selectOptionTextActive]}>
                  Mayor
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Search Button */}
          <TouchableOpacity style={styles.searchButton} onPress={ejecutarScraping} disabled={loading}>
            <Text style={styles.searchButtonText}>
              {loading ? 'Buscando...' : 'Buscar'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Error Message */}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Save Message */}
        {saveMessage && (
          <View
            style={[
              styles.messageContainer,
              saveMessage.includes('Error') ? styles.messageError : styles.messageSuccess,
            ]}
          >
            <Text style={styles.messageText}>{saveMessage}</Text>
          </View>
        )}

        {/* Results Section */}
        <View style={styles.resultsSection}>
          <Text style={styles.sectionTitle}>
            Resultados ({results.length})
          </Text>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#ef4444" />
              <Text style={styles.loadingText}>Buscando productos...</Text>
            </View>
          ) : results.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Realiza una búsqueda para ver resultados</Text>
            </View>
          ) : (
            <View style={styles.gridContainer}>
              {results.map((producto, index) => (
                <View key={index} style={styles.productCard}>
                  <View style={styles.imageContainer}>
                    {producto.imagen ? (
                      <Image
                        source={{ uri: producto.imagen }}
                        style={styles.productImage}
                        resizeMode="contain"
                      />
                    ) : (
                      <Text style={styles.noImageText}>Sin imagen</Text>
                    )}
                  </View>
                  <Text style={styles.productName} numberOfLines={2}>
                    {producto.nombre}
                  </Text>
                  <Text style={styles.productPrice}>{producto.precio}</Text>
                  <TouchableOpacity
                    style={styles.addListButton}
                    onPress={() => abrirModalProducto(producto)}
                  >
                    <Ionicons name="add" size={16} color="white" />
                    <Text style={styles.addListButtonText}>Agregar a Lista</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Modal Agregar a Lista */}
      <Modal
        visible={showListModal}
        animationType="slide"
        transparent={true}
        onRequestClose={cerrarModalYLimpiar}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Agregar "{selectedProductoModal?.nombre}" a Lista
              </Text>
              <TouchableOpacity onPress={cerrarModalYLimpiar}>
                <Ionicons name="close" size={24} color="white" />
              </TouchableOpacity>
            </View>

            {/* Modal Body */}
            <ScrollView style={styles.modalBody}>
              {listaMessage && (
                <View
                  style={[
                    styles.modalAlert,
                    listaMessage.includes('Error') ? styles.modalAlertError : styles.modalAlertSuccess,
                  ]}
                >
                  <Text style={styles.modalAlertText}>{listaMessage}</Text>
                </View>
              )}

              {/* Cantidad */}
              <View style={styles.modalFormGroup}>
                <Text style={styles.modalLabel}>Cantidad</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="1"
                  keyboardType="numeric"
                  value={selectedCantidad}
                  onChangeText={setSelectedCantidad}
                />
              </View>

              {/* Tabs */}
              <View style={styles.modalTabs}>
                <TouchableOpacity
                  style={[styles.modalTab, modalAction === 'select' && styles.modalTabActive]}
                  onPress={() => setModalAction('select')}
                >
                  <Ionicons name="list" size={16} color={modalAction === 'select' ? 'white' : '#64748B'} />
                  <Text style={[styles.modalTabText, modalAction === 'select' && styles.modalTabTextActive]}>
                    Lista Existente
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalTab, modalAction === 'create' && styles.modalTabActive]}
                  onPress={() => setModalAction('create')}
                >
                  <Ionicons name="add-circle" size={16} color={modalAction === 'create' ? 'white' : '#64748B'} />
                  <Text style={[styles.modalTabText, modalAction === 'create' && styles.modalTabTextActive]}>
                    Nueva Lista
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Select Lista */}
              {modalAction === 'select' ? (
                <View>
                  {loadingListas ? (
                    <View style={{ alignItems: 'center', paddingVertical: 20 }}>
                      <ActivityIndicator color="#ef4444" />
                    </View>
                  ) : listas.length === 0 ? (
                    <Text style={styles.emptyListText}>No tienes listas aún. Crea una nueva.</Text>
                  ) : (
                    <>
                      <Text style={styles.modalLabel}>Selecciona una lista</Text>
                      <View style={styles.listaPicker}>
                        {listas.map((lista) => (
                          <TouchableOpacity
                            key={lista.id}
                            style={[
                              styles.listaOption,
                              selectedLista === lista.id.toString() && styles.listaOptionSelected,
                            ]}
                            onPress={() => setSelectedLista(lista.id.toString())}
                          >
                            <View style={styles.listaOptionContent}>
                              <Text style={[styles.listaOptionText, selectedLista === lista.id.toString() && styles.listaOptionTextSelected]}>
                                {lista.nombre_lista}
                              </Text>
                              <Text style={styles.listaItemCount}>
                                ({lista.items?.length || 0} productos)
                              </Text>
                            </View>
                            {selectedLista === lista.id.toString() && (
                              <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                            )}
                          </TouchableOpacity>
                        ))}
                      </View>
                    </>
                  )}
                </View>
              ) : (
                <View style={styles.modalFormGroup}>
                  <Text style={styles.modalLabel}>Nombre de la nueva lista</Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="Ej: Compras Semanales"
                    value={nuevoNombreLista}
                    onChangeText={setNuevoNombreLista}
                  />
                </View>
              )}
            </ScrollView>

            {/* Modal Footer */}
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={cerrarModalYLimpiar}
              >
                <Text style={styles.modalCancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              {modalAction === 'select' ? (
                <TouchableOpacity
                  style={[styles.modalActionButton, (!selectedLista || addingToList) && styles.modalActionButtonDisabled]}
                  onPress={agregarProductoAListaExistente}
                  disabled={!selectedLista || addingToList}
                >
                  <Text style={styles.modalActionButtonText}>
                    {addingToList ? 'Agregando...' : 'Agregar'}
                  </Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[styles.modalActionButton, (!nuevoNombreLista || addingToList) && styles.modalActionButtonDisabled]}
                  onPress={crearListaYAgregarProducto}
                  disabled={!nuevoNombreLista || addingToList}
                >
                  <Text style={styles.modalActionButtonText}>
                    {addingToList ? 'Creando...' : 'Crear y Agregar'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },

  header: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },

  title: {
    fontSize: 28,
    color: 'white',
    fontWeight: 'bold',
    marginBottom: 8,
  },

  email: {
    fontSize: 14,
    color: '#cbd5e1',
  },

  refreshButton: {
    padding: 8,
    marginTop: 4,
  },

  scrollContainer: {
    flex: 1,
    paddingHorizontal: 15,
    paddingVertical: 15,
  },

  searchSection: {
    backgroundColor: '#1e293b',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginBottom: 15,
  },

  formGroup: {
    marginBottom: 15,
  },

  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#cbd5e1',
    marginBottom: 8,
  },

  smallLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#cbd5e1',
    marginBottom: 4,
  },

  input: {
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: 'white',
    fontSize: 14,
  },

  selectContainer: {
    flexDirection: 'row',
    gap: 8,
  },

  selectOption: {
    flex: 1,
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 6,
    paddingVertical: 10,
    alignItems: 'center',
  },

  selectOptionActive: {
    borderColor: '#ef4444',
    backgroundColor: '#7f1d1d',
  },

  selectOptionText: {
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: '500',
  },

  selectOptionTextActive: {
    color: '#fecaca',
    fontWeight: '600',
  },

  priceRow: {
    flexDirection: 'row',
    gap: 10,
  },

  priceInputContainer: {
    flex: 1,
  },

  priceInput: {
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: 'white',
    fontSize: 14,
  },

  searchButton: {
    backgroundColor: '#ef4444',
    borderRadius: 6,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 10,
  },

  searchButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },

  errorContainer: {
    backgroundColor: '#7f1d1d',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 15,
  },

  errorText: {
    color: '#fecaca',
    fontSize: 13,
  },

  messageContainer: {
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 15,
  },

  messageSuccess: {
    backgroundColor: '#065f46',
  },

  messageError: {
    backgroundColor: '#7f1d1d',
  },

  messageText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '500',
  },

  resultsSection: {
    marginBottom: 20,
  },

  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },

  loadingText: {
    color: '#cbd5e1',
    marginTop: 10,
    fontSize: 13,
  },

  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },

  emptyText: {
    color: '#94a3b8',
    fontSize: 14,
  },

  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  productCard: {
    width: (width - 50) / 2,
    backgroundColor: '#1e293b',
    borderRadius: 8,
    padding: 10,
    marginBottom: 15,
  },

  imageContainer: {
    backgroundColor: '#0f172a',
    borderRadius: 6,
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },

  productImage: {
    width: '100%',
    height: '100%',
  },

  noImageText: {
    color: '#94a3b8',
    fontSize: 12,
  },

  productName: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },

  productPrice: {
    color: '#22c55e',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  addListButton: {
    backgroundColor: '#06B6D4',
    borderRadius: 6,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
  },

  addListButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 13,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },

  modalContent: {
    backgroundColor: '#1e293b',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '90%',
    overflow: 'hidden',
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },

  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
    flex: 1,
  },

  modalBody: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },

  modalAlert: {
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 15,
  },

  modalAlertSuccess: {
    backgroundColor: '#065f46',
  },

  modalAlertError: {
    backgroundColor: '#7f1d1d',
  },

  modalAlertText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '500',
  },

  modalFormGroup: {
    marginBottom: 15,
  },

  modalLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#cbd5e1',
    marginBottom: 8,
  },

  modalInput: {
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: 'white',
    fontSize: 14,
  },

  modalTabs: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },

  modalTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#334155',
    gap: 6,
  },

  modalTabActive: {
    backgroundColor: '#ef4444',
    borderColor: '#ef4444',
  },

  modalTabText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },

  modalTabTextActive: {
    color: 'white',
  },

  listaPicker: {
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 6,
    overflow: 'hidden',
  },

  listaOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },

  listaOptionSelected: {
    backgroundColor: '#1f2937',
  },

  listaOptionContent: {
    flex: 1,
  },

  listaOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#cbd5e1',
    marginBottom: 2,
  },

  listaOptionTextSelected: {
    color: 'white',
  },

  listaItemCount: {
    fontSize: 11,
    color: '#64748B',
  },

  emptyListText: {
    textAlign: 'center',
    color: '#94a3b8',
    fontSize: 14,
    paddingVertical: 20,
  },

  modalFooter: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },

  modalCancelButton: {
    flex: 1,
    backgroundColor: '#334155',
    borderRadius: 6,
    paddingVertical: 10,
    alignItems: 'center',
  },

  modalCancelButtonText: {
    color: '#cbd5e1',
    fontWeight: '600',
    fontSize: 14,
  },

  modalActionButton: {
    flex: 1,
    backgroundColor: '#10b981',
    borderRadius: 6,
    paddingVertical: 10,
    alignItems: 'center',
  },

  modalActionButtonDisabled: {
    opacity: 0.5,
  },

  modalActionButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },

  logoutButton: {
    backgroundColor: '#7f1d1d',
    marginHorizontal: 15,
    marginBottom: 15,
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: 'center',
  },

  buttonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
});

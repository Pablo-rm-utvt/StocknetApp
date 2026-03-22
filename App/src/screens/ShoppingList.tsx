import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
  Dimensions,
  Modal,
  RefreshControl,
  Linking,
} from 'react-native';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useShoppingList } from '../hooks/useShoppingList';
import { Ionicons } from '@expo/vector-icons';
import { APi } from '../api/loginApi';

const { width } = Dimensions.get('window');

export function ShoppingList({ navigation }: { navigation?: any }) {
  const authContext = useContext(AuthContext);
  const {
    listas,
    productos,
    loading,
    usuario,
    crearLista,
    agregarProductoALista,
    eliminarProductoDeLista,
    eliminarLista,
    calcularTotal,
    compararEnTiendas,
    cargarDatos,
    limpiarLista,
  } = useShoppingList();

  const [showNewList, setShowNewList] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [editingList, setEditingList] = useState<number | null>(null);
  const [showAddProduct, setShowAddProduct] = useState<number | null>(null);
  const [selectedProducto, setSelectedProducto] = useState('');
  const [selectedCantidad, setSelectedCantidad] = useState('1');
  const [creatingList, setCreatingList] = useState(false);
  const [addingProduct, setAddingProduct] = useState(false);
  const [savingProducts, setSavingProducts] = useState<number | null>(null);
  const [saveMessage, setSaveMessage] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await cargarDatos();
    setRefreshing(false);
  };

  const handleCrearLista = async () => {
    if (!nuevoNombre.trim()) {
      Alert.alert('Error', 'Por favor ingresa un nombre para la lista');
      return;
    }

    setCreatingList(true);
    try {
      const success = await crearLista(nuevoNombre);
      setCreatingList(false);

      if (success) {
        setNuevoNombre('');
        setShowNewList(false);
        Alert.alert('Éxito', 'Lista creada correctamente');
      } else {
        Alert.alert('Error', 'No se pudo crear la lista. Verifica los logs de consola.');
      }
    } catch (error) {
      setCreatingList(false);
      console.error('Error en handleCrearLista:', error);
      Alert.alert('Error', 'Ocurrió un error al crear la lista');
    }
  };

  const handleAgregarProducto = async () => {
    if (!selectedProducto) {
      Alert.alert('Error', 'Por favor selecciona un producto');
      return;
    }

    if (!editingList) return;

    setAddingProduct(true);
    const success = await agregarProductoALista(
      editingList,
      parseInt(selectedProducto),
      parseInt(selectedCantidad) || 1
    );
    setAddingProduct(false);

    if (success) {
      setSelectedProducto('');
      setSelectedCantidad('1');
      setShowAddProduct(null);
      Alert.alert('Éxito', 'Producto agregado a la lista');
    } else {
      Alert.alert('Error', 'No se pudo agregar el producto');
    }
  };

  const handleEliminarProducto = (id: number) => {
    Alert.alert('Eliminar', '¿Eliminar este producto de la lista?', [
      { text: 'Cancelar', onPress: () => {}, style: 'cancel' },
      {
        text: 'Eliminar',
        onPress: async () => {
          const success = await eliminarProductoDeLista(id);
          if (success) {
            Alert.alert('Éxito', 'Producto eliminado');
          }
        },
        style: 'destructive',
      },
    ]);
  };

  const handleEliminarLista = (id: number) => {
    Alert.alert('Eliminar', '¿Eliminar esta lista de compras?', [
      { text: 'Cancelar', onPress: () => {}, style: 'cancel' },
      {
        text: 'Eliminar',
        onPress: async () => {
          const success = await eliminarLista(id);
          if (success) {
            Alert.alert('Éxito', 'Lista eliminada');
          }
        },
        style: 'destructive',
      },
    ]);
  };

  const handleCompararEnTiendas = async (lista: any) => {
    if (!lista.items || lista.items.length === 0) {
      Alert.alert('Error', 'La lista está vacía');
      return;
    }

    const result = await compararEnTiendas(lista.items);

    if (result.success && result.urls && result.urls.length > 0) {
      Alert.alert('Éxito', `Se encontraron ${result.urls.length} productos`);
      // En React Native, puedes abrir URLs con Linking
      result.urls.forEach((url: string, index: number) => {
        setTimeout(() => {
          Linking.openURL(url).catch((err) =>
            console.error('Error al abrir URL:', err)
          );
        }, index * 500);
      });
    } else {
      Alert.alert('Error', result.message || 'Error en la comparación');
    }
  };

  const guardarProductos = async (listaId: number, items: any[]) => {
    if (!items || items.length === 0) {
      Alert.alert('Error', 'La lista está vacía');
      return;
    }

    setSavingProducts(listaId);
    setSaveMessage('');

    try {
      let guardadosExitosos = 0;
      let errores = 0;

      for (const item of items) {
        try {
          // Validar que producto existe
          if (!item.producto?.nombre_producto) {
            console.warn('⚠️ Producto sin nombre, saltando...');
            errores++;
            continue;
          }

          const precio_limpio = parseFloat(
            (item.producto?.precio_producto || '0').toString().replace(/[^0-9.]/g, '')
          );

          // Validar que precio sea válido (no NaN)
          if (isNaN(precio_limpio)) {
            console.warn('⚠️ Precio inválido para', item.producto?.nombre_producto);
            errores++;
            continue;
          }

          const hashStr = item.producto?.nombre_producto + new Date().getTime();
          let hash = 0;
          for (let i = 0; i < hashStr.length; i++) {
            const char = hashStr.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & 0x7fffffff;
          }
          const clave = (hash % 900000) + 100000;

          const payload = {
            clave_producto: clave.toString(),
            nombre_producto: item.producto.nombre_producto.trim(),
            precio_producto: precio_limpio,
            stock_max: 0,
            stock_min: 0,
          };

          console.log('📦 Guardando producto:', JSON.stringify(payload, null, 2));

          const response = await APi.post(
            'https://web-nebula.utvt.cloud/api/productos',
            payload,
            {
              headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
              },
            }
          );

          console.log('✅ Respuesta del servidor:', JSON.stringify(response, null, 2));

          if (response.status.toString().startsWith('2')) {
            guardadosExitosos++;
            console.log('✓ Producto guardado exitosamente');
          } else {
            errores++;
            console.log('✗ Error en respuesta - Status:', response.status);
          }
        } catch (err: any) {
          errores++;
          console.error('❌ Error al guardar producto individual:', {
            message: err.message,
            response: err.response?.data,
            status: err.response?.status,
          });
        }
      }

      if (guardadosExitosos > 0) {
        setSaveMessage(`✓ ${guardadosExitosos} producto(s) guardado(s) correctamente`);
        Alert.alert('Éxito', `Se guardaron ${guardadosExitosos} productos${errores > 0 ? ` (${errores} con error)` : ''}`);
        
        // Eliminar la lista después de guardar exitosamente los productos
        setTimeout(async () => {
          await eliminarLista(listaId);
        }, 1500);
      } else {
        setSaveMessage('Error: No se pudo guardar ningún producto');
        Alert.alert('Error', 'No se pudo guardar ningún producto');
      }

      setTimeout(() => setSaveMessage(''), 3000);
    } catch (err: any) {
      console.error('❌ Error general:', err);
      setSaveMessage('Error: ' + err.message);
      Alert.alert('Error', err.message || 'Ocurrió un error al guardar');
    } finally {
      setSavingProducts(null);
    }
  };

  const getColorClass = (index: number) => {
    const colors = ['#10B981', '#F59E0B', '#06B6D4', '#EF4444', '#3B82F6'];
    return colors[index % colors.length];
  };

  const renderListItem = ({ item: lista, index }: { item: any; index: number }) => (
    <View style={[styles.card, { marginBottom: 16 }]}>
      {/* Header */}
      <View
        style={[
          styles.cardHeader,
          { backgroundColor: getColorClass(index) },
        ]}
      >
        <Text style={styles.cardHeaderText}>{lista.nombre_lista}</Text>
        <TouchableOpacity
          onPress={() => handleEliminarLista(lista.id)}
          style={styles.deleteBtn}
        >
          <Ionicons name="trash" size={18} color="white" />
        </TouchableOpacity>
      </View>

      {/* Items */}
      <View style={styles.cardBody}>
        {lista.items && lista.items.length > 0 ? (
          <>
            {lista.items.map((item: any) => (
              <View key={item.id} style={styles.itemRow}>
                <View style={styles.itemInfo}>
                  <View style={styles.itemCheckmark}>
                    <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemName}>
                      {item.producto?.nombre_producto}
                    </Text>
                    <Text style={styles.itemPrice}>
                      {item.cantidad} x $
                      {parseFloat(item.producto?.precio_producto || '0').toFixed(2)} = 
                      <Text style={styles.itemTotal}>
                        ${(
                          parseFloat(item.producto?.precio_producto || '0') *
                          item.cantidad
                        ).toFixed(2)}
                      </Text>
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={() => handleEliminarProducto(item.id)}
                  style={styles.removeItemBtn}
                >
                  <Ionicons name="close" size={20} color="#EF4444" />
                </TouchableOpacity>
              </View>
            ))}

            {/* Total */}
            <View style={styles.totalSection}>
              <Text style={styles.totalLabel}>
                Total: <Text style={styles.totalAmount}>${calcularTotal(lista.items)}</Text>
              </Text>
              <Text style={styles.itemsCount}>Items: {lista.items.length}</Text>
            </View>
          </>
        ) : (
          <Text style={styles.emptyText}>Sin productos</Text>
        )}
      </View>

      {/* Buttons */}
      <View style={styles.cardFooter}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => {
            setEditingList(lista.id);
            setShowAddProduct(lista.id);
          }}
        >
          <Ionicons name="add-circle" size={18} color="white" />
          <Text style={styles.actionBtnText}>Agregar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: '#10B981' }]}
          onPress={() => guardarProductos(lista.id, lista.items)}
          disabled={savingProducts === lista.id}
        >
          <Ionicons name="save" size={18} color="white" />
          <Text style={styles.actionBtnText}>
            {savingProducts === lista.id ? 'Guardando...' : 'Guardar'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: '#3B82F6' }]}
          onPress={() => handleCompararEnTiendas(lista)}
        >
          <Ionicons name="swap-horizontal" size={18} color="white" />
          <Text style={styles.actionBtnText}>Comparar</Text>
        </TouchableOpacity>
      </View>

      {/* Add Product Modal */}
      {showAddProduct === lista.id && (
        <View style={styles.addProductSection}>
          <Text style={styles.addProductTitle}>Agregar Producto</Text>

          <ScrollView
            style={styles.productPicker}
            nestedScrollEnabled={true}
          >
            {productos.map((p: any) => (
              <TouchableOpacity
                key={p.id}
                style={[
                  styles.productOption,
                  selectedProducto === p.id.toString() && styles.productOptionSelected,
                ]}
                onPress={() => setSelectedProducto(p.id.toString())}
              >
                <Text
                  style={[
                    styles.productOptionText,
                    selectedProducto === p.id.toString() && styles.productOptionTextSelected,
                  ]}
                >
                  {p.nombre_producto} (${parseFloat(p.precio_producto).toFixed(2)})
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <TextInput
            style={styles.quantityInput}
            placeholder="Cantidad"
            keyboardType="numeric"
            value={selectedCantidad}
            onChangeText={setSelectedCantidad}
          />

          <TouchableOpacity
            style={[styles.submitBtn, addingProduct && styles.submitBtnDisabled]}
            onPress={handleAgregarProducto}
            disabled={addingProduct}
          >
            {addingProduct ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.submitBtnText}>Agregar</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={() => {
              setShowAddProduct(null);
              setSelectedProducto('');
              setSelectedCantidad('1');
            }}
          >
            <Text style={styles.cancelBtnText}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>

      {/* New List Button */}
      <View style={styles.headerActions}>
        <TouchableOpacity
          style={styles.newListBtn}
          onPress={() => setShowNewList(!showNewList)}
        >
          <Ionicons name="add" size={24} color="white" />
          <Text style={styles.newListBtnText}>Nueva Lista</Text>
        </TouchableOpacity>
      </View>

      {/* Create New List Section */}
      {showNewList && (
        <View style={styles.createListSection}>
          <TextInput
            style={styles.listNameInput}
            placeholder="Nombre de la lista (ej: Compras Semanales)"
            value={nuevoNombre}
            onChangeText={setNuevoNombre}
          />
          <TouchableOpacity
            style={[styles.submitBtn, creatingList && styles.submitBtnDisabled]}
            onPress={handleCrearLista}
            disabled={creatingList}
          >
            {creatingList ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <Ionicons name="checkmark" size={18} color="white" />
                <Text style={styles.submitBtnText}>Crear</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      )}

      {/* Content */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#10B981" />
          <Text style={styles.loadingText}>Cargando listas...</Text>
        </View>
      ) : (
        <FlatList
          data={listas}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderListItem}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20, paddingTop: 8 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={['#10B981']}
              tintColor="#10B981"
              progressBackgroundColor="#ffffff"
            />
          }
          ListEmptyComponent={
            <View style={styles.centerContainer}>
              <Ionicons name="list" size={64} color="#CBD5E1" />
              <Text style={styles.emptyStateText}>No tienes listas de compras aún</Text>
              <TouchableOpacity
                style={styles.emptyStateBtn}
                onPress={() => setShowNewList(true)}
              >
                <Ionicons name="add" size={20} color="white" />
                <Text style={styles.emptyStateBtnText}>Crear primera lista</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    backgroundColor: '#10B981',
    paddingTop: 40,
    paddingBottom: 20,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  headerActions: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  newListBtn: {
    backgroundColor: '#10B981',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  newListBtnText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  createListSection: {
    backgroundColor: '#F1F5F9',
    marginHorizontal: 16,
    marginVertical: 12,
    padding: 16,
    borderRadius: 8,
  },
  listNameInput: {
    backgroundColor: 'white',
    borderColor: '#E2E8F0',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    fontSize: 14,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  loadingText: {
    marginTop: 12,
    color: '#64748B',
    fontSize: 16,
  },
  emptyStateText: {
    fontSize: 18,
    color: '#64748B',
    marginTop: 16,
    textAlign: 'center',
  },
  emptyStateBtn: {
    backgroundColor: '#10B981',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    gap: 8,
  },
  emptyStateBtnText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  listContainer: {
    flex: 1,
    paddingTop: 8,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  cardHeaderText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    flex: 1,
  },
  deleteBtn: {
    padding: 8,
  },
  cardBody: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomColor: '#E2E8F0',
    borderBottomWidth: 1,
    minHeight: 60,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomColor: '#F1F5F9',
    borderBottomWidth: 1,
  },
  itemInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  itemCheckmark: {
    marginRight: 12,
    marginTop: 2,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 12,
    color: '#64748B',
  },
  itemTotal: {
    color: '#10B981',
    fontWeight: 'bold',
  },
  removeItemBtn: {
    padding: 8,
    marginLeft: 12,
  },
  totalSection: {
    backgroundColor: '#F8FAFC',
    marginTop: 12,
    paddingTop: 12,
    borderTopColor: '#E2E8F0',
    borderTopWidth: 1,
  },
  totalLabel: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 4,
  },
  totalAmount: {
    color: '#10B981',
    fontWeight: 'bold',
    fontSize: 16,
  },
  itemsCount: {
    fontSize: 12,
    color: '#94A3B8',
  },
  emptyText: {
    textAlign: 'center',
    color: '#94A3B8',
    fontSize: 14,
    paddingVertical: 20,
  },
  cardFooter: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F8FAFC',
    borderTopColor: '#E2E8F0',
    borderTopWidth: 1,
  },
  actionBtn: {
    flex: 1,
    backgroundColor: '#06B6D4',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 6,
    gap: 6,
  },
  actionBtnText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  addProductSection: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F1F5F9',
    borderTopColor: '#E2E8F0',
    borderTopWidth: 1,
  },
  addProductTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 12,
  },
  productPicker: {
    maxHeight: 200,
    borderColor: '#E2E8F0',
    borderWidth: 1,
    borderRadius: 6,
    marginBottom: 12,
  },
  productOption: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomColor: '#F1F5F9',
    borderBottomWidth: 1,
  },
  productOptionSelected: {
    backgroundColor: '#E0F2FE',
  },
  productOptionText: {
    fontSize: 13,
    color: '#475569',
  },
  productOptionTextSelected: {
    color: '#06B6D4',
    fontWeight: '600',
  },
  quantityInput: {
    borderColor: '#E2E8F0',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    fontSize: 14,
  },
  submitBtn: {
    backgroundColor: '#10B981',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 6,
    marginBottom: 8,
    gap: 6,
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitBtnText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  cancelBtn: {
    backgroundColor: '#E2E8F0',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  cancelBtnText: {
    color: '#64748B',
    fontWeight: '600',
    fontSize: 14,
  },
});

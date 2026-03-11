import React from 'react';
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
} from 'react-native';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useAuth } from '../hooks/useAuth';
import { useScraping } from '../hooks/useScraping';

const { width } = Dimensions.get('window');

export function Scraping({ navigation }: { navigation?: any }) {
  const authContext = useContext(AuthContext);
  const { handleLogout } = useAuth(navigation);
  const {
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
  } = useScraping();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Búsqueda de Productos</Text>
        <Text style={styles.email}>{authContext?.email}</Text>
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Buscador Section */}
        <View style={styles.searchSection}>
          <Text style={styles.sectionTitle}>Buscar Productos</Text>

          {/* Website Select */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Sitio Web</Text>
            <View style={styles.selectContainer}>
              <TouchableOpacity
                style={[styles.selectOption, websiteSelect === 'basicos' && styles.selectOptionActive]}
                onPress={() => setWebsiteSelect('basicos')}
              >
                <Text style={[styles.selectOptionText, websiteSelect === 'basicos' && styles.selectOptionTextActive]}>
                  Básicos
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.selectOption, websiteSelect === 'scorpion' && styles.selectOptionActive]}
                onPress={() => setWebsiteSelect('scorpion')}
              >
                <Text style={[styles.selectOptionText, websiteSelect === 'scorpion' && styles.selectOptionTextActive]}>
                  Scorpion
                </Text>
              </TouchableOpacity>
            </View>
          </View>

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
                    style={styles.saveButton}
                    onPress={() => guardarProducto(producto, index)}
                    disabled={savingIndex === index}
                  >
                    <Text style={styles.saveButtonText}>
                      {savingIndex === index ? 'Guardando...' : 'Guardar'}
                    </Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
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

  saveButton: {
    backgroundColor: '#10b981',
    borderRadius: 6,
    paddingVertical: 8,
    alignItems: 'center',
  },

  saveButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 12,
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

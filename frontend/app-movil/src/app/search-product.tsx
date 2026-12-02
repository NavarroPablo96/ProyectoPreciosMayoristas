import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  Image,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
  Platform,
} from 'react-native';

const ORANGE = '#E87522';

import { API_URL } from '../config/api';

/*const API_URL =
  Platform.OS === 'web'
    ? 'http://localhost:3000'
    : 'http://192.168.1.61:3000';
    */

type ProductoResultado = {
  id_producto: string;
  descripcion: string;
  url_imagen: string | null;
};

function resolverUrlImagen(urlImagen: string | null): string | null {
  if (!urlImagen) return null;
  if (urlImagen.startsWith('http://') || urlImagen.startsWith('https://')) {
    return urlImagen;
  }
  const ruta = urlImagen.startsWith('/') ? urlImagen : `/${urlImagen}`;
  return `${API_URL}${ruta}`;
}

export default function SearchProductScreen() {
  const router = useRouter();

  const [consulta, setConsulta] = useState('');
  const [resultados, setResultados] = useState<ProductoResultado[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [buscoAlgo, setBuscoAlgo] = useState(false);

  const peticionActualRef = useRef(0);

  useEffect(() => {
    const texto = consulta.trim();

    if (!texto) {
      setResultados([]);
      setError(null);
      setCargando(false);
      setBuscoAlgo(false);
      return;
    }

    const timer = setTimeout(async () => {
      const idPeticion = ++peticionActualRef.current;
      setCargando(true);
      setError(null);
      setBuscoAlgo(true);

      try {
        const respuesta = await fetch(
          `${API_URL}/productos?q=${encodeURIComponent(texto)}`
        );

        if (!respuesta.ok) {
          throw new Error('No se pudo realizar la búsqueda.');
        }

        const datos: ProductoResultado[] = await respuesta.json();

        if (idPeticion === peticionActualRef.current) {
          setResultados(datos);
        }
      } catch (err) {
        if (idPeticion === peticionActualRef.current) {
          setError(
            err instanceof Error
              ? err.message
              : 'Error al buscar productos.'
          );
          setResultados([]);
        }
      } finally {
        if (idPeticion === peticionActualRef.current) {
          setCargando(false);
        }
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [consulta]);

  const renderItem = ({ item }: { item: ProductoResultado }) => {
    const uriImagen = resolverUrlImagen(item.url_imagen);

    return (
      <Pressable
        style={styles.resultCard}
        onPress={() =>
          router.push({
            pathname: '/product',
            params: { codigo: item.id_producto },
          })
        }
      >
        {uriImagen ? (
          <Image source={{ uri: uriImagen }} style={styles.thumb} />
        ) : (
          <View style={styles.thumbPlaceholder}>
            <Text style={styles.thumbIcon}>📦</Text>
          </View>
        )}

        <View style={styles.resultInfo}>
          <Text style={styles.resultTitle} numberOfLines={2}>
            {item.descripcion}
          </Text>
          <Text style={styles.resultCode}>
            Código: {item.id_producto}
          </Text>
        </View>

        <Text style={styles.arrow}>›</Text>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* ENCABEZADO */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backText}>‹ Volver</Text>
        </Pressable>

        <Text style={styles.headerTitle}>Buscar producto</Text>

        <View style={{ width: 50 }} />
      </View>

      {/* CAMPO DE BÚSQUEDA */}
      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>⌕</Text>

        <TextInput
          style={styles.input}
          placeholder="Escribí nombre o código de barras..."
          placeholderTextColor="#A99B91"
          value={consulta}
          onChangeText={setConsulta}
          autoFocus
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
        />

        {consulta.length > 0 && (
          <Pressable
            onPress={() => setConsulta('')}
            style={styles.clearButton}
          >
            <Text style={styles.clearText}>✕</Text>
          </Pressable>
        )}
      </View>

      {/* ESTADO Y RESULTADOS */}
      {cargando && (
        <View style={styles.statusRow}>
          <ActivityIndicator size="small" color={ORANGE} />
          <Text style={styles.statusText}>Buscando en el catálogo...</Text>
        </View>
      )}

      {!cargando && error && (
        <View style={styles.emptyBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {!cargando && !error && !buscoAlgo && (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyIcon}>🔎</Text>
          <Text style={styles.emptyTitle}>
            Empezá a escribir para buscar
          </Text>
          <Text style={styles.emptyHint}>
            Podés buscar por descripción del producto o por código de barras.
          </Text>
        </View>
      )}

      {!cargando && !error && buscoAlgo && resultados.length === 0 && (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyIcon}>📦</Text>
          <Text style={styles.emptyTitle}>Sin resultados</Text>
          <Text style={styles.emptyHint}>
            No encontramos productos que coincidan con "{consulta.trim()}".
          </Text>
        </View>
      )}

      {!error && resultados.length > 0 && (
        <FlatList
          data={resultados}
          keyExtractor={(item) => String(item.id_producto)}
          renderItem={renderItem}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8F2',
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  backText: {
    color: ORANGE,
    fontSize: 15,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#29221D',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F0E3D9',
    paddingHorizontal: 12,
    marginBottom: 14,
  },
  searchIcon: {
    fontSize: 22,
    color: ORANGE,
    fontWeight: 'bold',
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 13,
    fontSize: 15,
    color: '#29221D',
  },
  clearButton: {
    padding: 6,
  },
  clearText: {
    color: '#8C8178',
    fontSize: 15,
    fontWeight: 'bold',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  statusText: {
    color: '#76685E',
    fontSize: 13,
  },
  listContent: {
    paddingBottom: 30,
  },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },
  thumb: {
    width: 54,
    height: 54,
    borderRadius: 10,
    resizeMode: 'contain',
    backgroundColor: '#FFF3E9',
  },
  thumbPlaceholder: {
    width: 54,
    height: 54,
    borderRadius: 10,
    backgroundColor: '#FFF3E9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  thumbIcon: {
    fontSize: 24,
  },
  resultInfo: {
    flex: 1,
    marginLeft: 12,
  },
  resultTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#29221D',
  },
  resultCode: {
    fontSize: 12,
    color: '#76685E',
    marginTop: 4,
  },
  arrow: {
    color: ORANGE,
    fontSize: 24,
    marginLeft: 8,
  },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginTop: 10,
  },
  emptyIcon: {
    fontSize: 36,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#29221D',
  },
  emptyHint: {
    fontSize: 13,
    color: '#76685E',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  errorText: {
    fontSize: 13,
    color: '#B91C1C',
    textAlign: 'center',
  },
});

import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  StatusBar,
} from 'react-native';

const API_URL = 'http://192.168.1.61:3000';
const ORANGE = '#E87522';

export default function ProductScreen() {
  const router = useRouter();
  const { codigo } = useLocalSearchParams<{ codigo: string }>();

  const [producto, setProducto] = useState<any>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const consultarProducto = async () => {
      try {
        const respuesta = await fetch(
          `${API_URL}/productos/${codigo}`
        );

        if (!respuesta.ok) {
          throw new Error('No se pudo consultar el producto');
        }

        const datos = await respuesta.json();
        setProducto(datos);
      } catch (error) {
        console.error(error);
      } finally {
        setCargando(false);
      }
    };

    consultarProducto();
  }, [codigo]);

  if (cargando) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="dark-content" />
        <ActivityIndicator size="large" color={ORANGE} />
        <Text style={styles.loadingText}>
          Cargando producto...
        </Text>
      </View>
    );
  }

  if (!producto) {
    return (
      <View style={styles.errorContainer}>
        <StatusBar barStyle="dark-content" />

        <Text style={styles.errorIcon}>📦</Text>

        <Text style={styles.errorTitle}>
          No se pudo cargar el producto
        </Text>

        <Text style={styles.errorDescription}>
          Verificá tu conexión e intentá nuevamente.
        </Text>

        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>
            Volver
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ENCABEZADO */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()}>
            <Text style={styles.backText}>‹ Volver</Text>
          </Pressable>

          <Text style={styles.headerTitle}>
            Detalle del producto
          </Text>

          <View style={{ width: 50 }} />
        </View>

        {/* FICHA DEL PRODUCTO */}
        <View style={styles.productCard}>

          {producto.url_imagen ? (
            <Image
              source={{
                uri: `${API_URL}${producto.url_imagen}`,
              }}
              style={styles.productImage}
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.placeholderIcon}>📦</Text>
              <Text style={styles.placeholderText}>
                Sin fotografía
              </Text>
            </View>
          )}

          <Text style={styles.productName}>
            {producto.descripcion}
          </Text>

          <View style={styles.barcodeContainer}>
            <Text style={styles.barcodeLabel}>
              CÓDIGO DE BARRAS
            </Text>

            <Text style={styles.barcode}>
              {producto.id_producto}
            </Text>
          </View>

          {/* EDITAR PRODUCTO */}
          <Pressable
            style={styles.editButton}
            onPress={() =>
              router.push({
                pathname: '/edit-product',
                params: { codigo: producto.id_producto },
              })
            }
          >
            <Text style={styles.editButtonText}>
              ✎ Editar producto
            </Text>
          </Pressable>
        </View>

        {/* ACCIÓN DE CARGAR PRECIO */}
        <Pressable
          style={styles.addPriceButton}
          onPress={() =>
            router.push({
              pathname: '/register-promotion',
              params: {
                codigo: producto.id_producto,
                descripcion: producto.descripcion,
              },
            })
          }
        >
          <Text style={styles.addPriceIcon}>＋</Text>

          <Text style={styles.addPriceText}>
            Cargar precio
          </Text>
        </Pressable>

        {/* INFORMACIÓN */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>
            💡 Compará antes de comprar
          </Text>

          <Text style={styles.infoDescription}>
            Consultá los precios por unidad y descubrí
            dónde te conviene comprar.
          </Text>
        </View>

        <View style={{ height: 25 }} />
      </ScrollView>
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

  scrollContent: {
    flexGrow: 1,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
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

  productCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    alignItems: 'center',
    marginBottom: 15,
  },

  productImage: {
    width: '100%',
    height: 220,
    borderRadius: 13,
    resizeMode: 'contain',
    backgroundColor: '#FFF3E9',
    marginBottom: 20,
  },

  imagePlaceholder: {
    width: '100%',
    height: 220,
    backgroundColor: '#FFF3E9',
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },

  placeholderIcon: {
    fontSize: 65,
  },

  placeholderText: {
    color: '#A18E80',
    fontSize: 13,
    marginTop: 8,
  },

  productName: {
    color: '#29221D',
    fontSize: 21,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  barcodeContainer: {
    backgroundColor: '#FFF9F5',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    width: '100%',
    marginTop: 18,
  },

  barcodeLabel: {
    color: '#A18E80',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },

  barcode: {
    color: '#76685E',
    fontSize: 15,
    marginTop: 5,
    letterSpacing: 1,
  },

  editButton: {
    marginTop: 15,
    padding: 10,
  },

  editButtonText: {
    color: ORANGE,
    fontWeight: 'bold',
    fontSize: 14,
  },

  addPriceButton: {
    backgroundColor: ORANGE,
    borderRadius: 13,
    padding: 17,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },

  addPriceIcon: {
    color: '#FFFFFF',
    fontSize: 23,
    marginRight: 8,
  },

  addPriceText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },

  infoCard: {
    backgroundColor: '#FCE7D6',
    borderRadius: 15,
    padding: 17,
    marginBottom: 20,
  },

  infoTitle: {
    color: '#A94D13',
    fontWeight: 'bold',
    fontSize: 15,
  },

  infoDescription: {
    color: '#79553E',
    fontSize: 13,
    marginTop: 7,
    lineHeight: 19,
  },

  loadingContainer: {
    flex: 1,
    backgroundColor: '#FFF8F2',
    justifyContent: 'center',
    alignItems: 'center',
  },

  loadingText: {
    color: '#76685E',
    marginTop: 12,
    fontSize: 14,
  },

  errorContainer: {
    flex: 1,
    backgroundColor: '#FFF8F2',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },

  errorIcon: {
    fontSize: 50,
    marginBottom: 15,
  },

  errorTitle: {
    color: '#29221D',
    fontSize: 19,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  errorDescription: {
    color: '#76685E',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
  },

  backButton: {
    backgroundColor: ORANGE,
    paddingHorizontal: 35,
    paddingVertical: 13,
    borderRadius: 10,
    marginTop: 22,
  },

  backButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});

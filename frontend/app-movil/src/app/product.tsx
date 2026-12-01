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
  Alert,
  Platform,
  Modal,
  TextInput,
} from 'react-native';

const API_URL =
  Platform.OS === 'web'
    ? 'http://localhost:3000'
    : 'http://192.168.1.61:3000';
const ORANGE = '#E87522';

export default function ProductScreen() {
  const router = useRouter();
  const { codigo } = useLocalSearchParams<{ codigo: string }>();

  const [producto, setProducto] = useState<any>(null);
  const [cargando, setCargando] = useState(true);
  const [eliminando, setEliminando] = useState(false);
  const [modalEliminarVisible, setModalEliminarVisible] = useState(false);
  const [contrasenaEliminar, setContrasenaEliminar] = useState('');

  useEffect(() => {
    const consultarProducto = async () => {
      try {
        const respuesta = await fetch(`${API_URL}/productos/${codigo}`);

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

  const mostrarMensaje = (titulo: string, mensaje: string, alAceptar?: () => void) => {
    if (Platform.OS === 'web') {
      window.alert(`${titulo}: ${mensaje}`);
      if (alAceptar) alAceptar();
      return;
    }

    Alert.alert(
      titulo,
      mensaje,
      alAceptar ? [{ text: 'Aceptar', onPress: alAceptar }] : [{ text: 'Aceptar' }]
    );
  };

  const abrirModalEliminar = () => {
    setContrasenaEliminar('');
    setModalEliminarVisible(true);
  };

  const confirmarYEliminarProducto = async () => {
    if (!contrasenaEliminar.trim()) {
      mostrarMensaje(
        'Contraseña requerida',
        'Ingresá la contraseña para eliminar el producto.'
      );
      return;
    }

    try {
      setEliminando(true);

      const respuesta = await fetch(`${API_URL}/productos/${codigo}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': contrasenaEliminar,
        },
        body: JSON.stringify({ contrasena: contrasenaEliminar }),
      });

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo eliminar el producto.');
      }

      setModalEliminarVisible(false);
      setContrasenaEliminar('');

      mostrarMensaje(
        'Eliminado',
        datos.mensaje || 'Producto eliminado correctamente.',
        () => router.back()
      );
    } catch (error) {
      const mensajeError =
        error instanceof Error
          ? error.message
          : 'Error al eliminar el producto.';

      mostrarMensaje('Error', mensajeError);
    } finally {
      setEliminando(false);
    }
  };

  if (cargando) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="dark-content" />
        <ActivityIndicator size="large" color={ORANGE} />
        <Text style={styles.loadingText}>Cargando producto...</Text>
      </View>
    );
  }

  if (!producto) {
    return (
      <View style={styles.errorContainer}>
        <StatusBar barStyle="dark-content" />

        <Text style={styles.errorIcon}>📦</Text>

        <Text style={styles.errorTitle}>No se pudo cargar el producto</Text>

        <Text style={styles.errorDescription}>
          Verificá tu conexión e intentá nuevamente.
        </Text>

        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Volver</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ENCABEZADO */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()}>
            <Text style={styles.backText}>‹ Volver</Text>
          </Pressable>

          <Text style={styles.headerTitle}>Detalle del producto</Text>

          <View style={{ width: 50 }} />
        </View>

        {/* FICHA DEL PRODUCTO */}
        <View style={styles.productCard}>
          {producto.url_imagen ? (
            <Image
              source={{
                uri: producto.url_imagen.startsWith('http')
                  ? producto.url_imagen
                  : `${API_URL}${producto.url_imagen}`,
              }}
              style={styles.productImage}
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.placeholderIcon}>📦</Text>
              <Text style={styles.placeholderText}>Sin fotografía</Text>
            </View>
          )}

          <Text style={styles.productName}>{producto.descripcion}</Text>

          <View style={styles.barcodeContainer}>
            <Text style={styles.barcodeLabel}>CÓDIGO DE BARRAS</Text>

            <Text style={styles.barcode}>{producto.id_producto}</Text>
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
            <Text style={styles.editButtonText}>✎ Editar producto</Text>
          </Pressable>

          {/* ELIMINAR PRODUCTO */}
          <Pressable
            style={[
              styles.deleteButton,
              eliminando && styles.deleteButtonDisabled,
            ]}
            onPress={abrirModalEliminar}
            disabled={eliminando}
          >
            <Text style={styles.deleteButtonText}>
              {eliminando ? 'Eliminando...' : '🗑 Eliminar producto'}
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

          <Text style={styles.addPriceText}>Cargar precio</Text>
        </Pressable>

        {/* INFORMACIÓN */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>💡 Compará antes de comprar</Text>

          <Text style={styles.infoDescription}>
            Consultá los precios por unidad y descubrí dónde te conviene comprar.
          </Text>
        </View>

        <View style={{ height: 25 }} />
      </ScrollView>

      {/* MODAL DE CONFIRMACIÓN Y CONTRASEÑA */}
      <Modal
        visible={modalEliminarVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {
            if (!eliminando) {
              setModalEliminarVisible(false);
            }
          }}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Eliminar producto</Text>

            <Text style={styles.modalWarning}>
              ¿Estás seguro de que deseás eliminar "{producto.descripcion}" (
              {producto.id_producto})? Esta acción no se puede deshacer.
            </Text>

            <TextInput
              style={styles.passwordInput}
              placeholder="Contraseña de administrador"
              placeholderTextColor="#A99B91"
              secureTextEntry
              value={contrasenaEliminar}
              onChangeText={setContrasenaEliminar}
              editable={!eliminando}
              autoCapitalize="none"
            />

            <View style={styles.modalActions}>
              <Pressable
                style={styles.modalCancelBtn}
                onPress={() => setModalEliminarVisible(false)}
                disabled={eliminando}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </Pressable>

              <Pressable
                style={[
                  styles.modalConfirmBtn,
                  eliminando && styles.deleteButtonDisabled,
                ]}
                onPress={confirmarYEliminarProducto}
                disabled={eliminando}
              >
                <Text style={styles.modalConfirmText}>
                  {eliminando ? 'Borrando...' : 'Confirmar'}
                </Text>
              </Pressable>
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

  deleteButton: {
    marginTop: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#DC2626',
  },

  deleteButtonDisabled: {
    opacity: 0.6,
  },

  deleteButtonText: {
    color: '#DC2626',
    fontWeight: 'bold',
    fontSize: 14,
  },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },

  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#DC2626',
    marginBottom: 10,
  },

  modalWarning: {
    fontSize: 14,
    color: '#29221D',
    lineHeight: 20,
    marginBottom: 14,
  },

  passwordInput: {
    borderWidth: 1,
    borderColor: '#D6C7BC',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
    color: '#29221D',
    marginBottom: 16,
  },

  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },

  modalCancelBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#F3ECE6',
  },

  modalCancelText: {
    color: '#29221D',
    fontWeight: '600',
  },

  modalConfirmBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#DC2626',
  },

  modalConfirmText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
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
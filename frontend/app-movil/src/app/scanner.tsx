
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  StatusBar,
  ScrollView,
} from 'react-native';

const ORANGE = '#E87522';

import { API_URL } from '../config/api';

/*const API_URL = Platform.OS === 'web'
  ? 'http://localhost:3000'
  : 'http://192.168.1.61:3000';*/

export default function ScannerScreen() {
  const router = useRouter();

  const [permission, requestPermission] = useCameraPermissions();

  const [barcode, setBarcode] = useState<string | null>(null);
  const [codigoManual, setCodigoManual] = useState('');
  const [producto, setProducto] = useState<any>(null);
  const [mensaje, setMensaje] = useState('');
  const [mostrarCamara, setMostrarCamara] = useState(false);
  const [buscando, setBuscando] = useState(false);

  const buscarProducto = async (codigo: string) => {
    const codigoLimpio = codigo.trim();

    if (!codigoLimpio || buscando) return;

    setBarcode(codigoLimpio);
    setProducto(null);
    setMensaje('');
    setBuscando(true);

    try {
      const respuesta = await fetch(
        `${API_URL}/productos/${encodeURIComponent(codigoLimpio)}`
      );

      if (respuesta.status === 404) {
        setMensaje('Producto no encontrado. Podés registrarlo.');
        return;
      }

      if (!respuesta.ok) {
        throw new Error('Error al consultar el producto');
      }

      const datos = await respuesta.json();

      setProducto(datos);
      setMensaje('Producto encontrado');

      router.push({
        pathname: '/product',
        params: { codigo: codigoLimpio },
      });

    } catch (error) {
      console.error('Error al buscar producto:', error);
      setMensaje('No se pudo conectar con el servidor');
    } finally {
      setBuscando(false);
    }
  };

  const irARegistrar = () => {
    if (!barcode) return;

    router.push({
      pathname: '/register-product',
      params: { codigo: barcode },
    });
  };

  const limpiarBusqueda = () => {
    setBarcode(null);
    setCodigoManual('');
    setProducto(null);
    setMensaje('');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>
          Buscar producto
        </Text>

        <Text style={styles.subtitle}>
          Escaneá el código de barras o ingresalo manualmente.
        </Text>

        {/* BÚSQUEDA MANUAL */}

        <View style={styles.manualCard}>
          <Text style={styles.sectionTitle}>
            ⌨️ Ingresar código de barras
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Ej. 7791078023376"
            placeholderTextColor="#A99B91"
            value={codigoManual}
            onChangeText={setCodigoManual}
            keyboardType="number-pad"
            returnKeyType="search"
            onSubmitEditing={() => buscarProducto(codigoManual)}
          />

          <Pressable
            style={[
              styles.button,
              (!codigoManual.trim() || buscando) && styles.buttonDisabled,
            ]}
            disabled={!codigoManual.trim() || buscando}
            onPress={() => buscarProducto(codigoManual)}
          >
            <Text style={styles.buttonText}>
              {buscando ? 'Buscando...' : 'Buscar producto'}
            </Text>
          </Pressable>
        </View>

        {/* ALTERNATIVA DE CÁMARA */}

        <Pressable
          style={styles.cameraOption}
          onPress={async () => {
            if (permission?.granted) {
              setMostrarCamara(true);
            } else {
              const resultado = await requestPermission();

              if (resultado.granted) {
                setMostrarCamara(true);
              }
            }
          }}
        >
          <Text style={styles.cameraOptionText}>
            📷 Escanear con cámara
          </Text>
        </Pressable>

        {mostrarCamara && permission?.granted && (
          <View style={styles.cameraContainer}>
            <CameraView
              style={styles.camera}
              facing="back"
              barcodeScannerSettings={{
                barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'],
              }}
              onBarcodeScanned={
                barcode
                  ? undefined
                  : ({ data }) => {
                      setMostrarCamara(false);
                      buscarProducto(data);
                    }
              }
            />

            <Pressable
              style={styles.closeCamera}
              onPress={() => setMostrarCamara(false)}
            >
              <Text style={styles.closeCameraText}>
                Cerrar cámara
              </Text>
            </Pressable>
          </View>
        )}

        {/* RESULTADO */}

        {barcode && (
          <View style={styles.result}>
            <Text style={styles.resultTitle}>
              Código consultado
            </Text>

            <Text style={styles.barcode}>
              {barcode}
            </Text>

            <Text style={styles.message}>
              {buscando ? 'Consultando producto...' : mensaje}
            </Text>

            {mensaje.includes('no encontrado') && (
              <Pressable
                style={styles.button}
                onPress={irARegistrar}
              >
                <Text style={styles.buttonText}>
                  Registrar producto
                </Text>
              </Pressable>
            )}

            {producto && (
              <Text style={styles.productDescription}>
                {producto.descripcion}
              </Text>
            )}

            <Pressable
              style={styles.buttonSecondary}
              onPress={limpiarBusqueda}
            >
              <Text style={styles.buttonSecondaryText}>
                Buscar otro producto
              </Text>
            </Pressable>
          </View>
        )}

        {/* VOLVER */}

        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>
            ‹ Volver al inicio
          </Text>
        </Pressable>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8F2',
    padding: 20,
  },

  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#29221D',
    textAlign: 'center',
    marginTop: 20,
  },

  subtitle: {
    fontSize: 14,
    color: '#76685E',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 25,
  },

  manualCard: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 16,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#29221D',
    marginBottom: 15,
  },

  input: {
    backgroundColor: '#FFF9F5',
    borderWidth: 1,
    borderColor: '#F0E3D9',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    color: '#29221D',
  },

  button: {
    backgroundColor: ORANGE,
    padding: 15,
    borderRadius: 11,
    marginTop: 15,
    alignItems: 'center',
  },

  buttonDisabled: {
    opacity: 0.5,
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },

  cameraOption: {
    backgroundColor: '#FFF0E5',
    borderWidth: 1,
    borderColor: '#F5D5BE',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 18,
  },

  cameraOptionText: {
    color: ORANGE,
    fontSize: 15,
    fontWeight: 'bold',
  },

  cameraContainer: {
    width: '100%',
    height: 300,
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 18,
    backgroundColor: '#29221D',
  },

  camera: {
    width: '100%',
    height: '100%',
  },

  closeCamera: {
    position: 'absolute',
    bottom: 12,
    alignSelf: 'center',
    backgroundColor: ORANGE,
    padding: 12,
    borderRadius: 10,
  },

  closeCameraText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  result: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 20,
  },

  resultTitle: {
    fontSize: 14,
    color: '#76685E',
  },

  barcode: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#29221D',
    marginTop: 7,
  },

  message: {
    fontSize: 14,
    color: '#A94D13',
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 12,
  },

  productDescription: {
    fontSize: 14,
    color: '#29221D',
    marginTop: 10,
  },

  buttonSecondary: {
    backgroundColor: '#FFF0E5',
    padding: 14,
    borderRadius: 11,
    marginTop: 12,
    width: '100%',
    alignItems: 'center',
  },

  buttonSecondaryText: {
    color: ORANGE,
    fontWeight: 'bold',
  },

  backButton: {
    marginTop: 22,
    padding: 10,
    alignItems: 'center',
  },

  backText: {
    color: ORANGE,
    fontSize: 15,
    fontWeight: '600',
  },
});

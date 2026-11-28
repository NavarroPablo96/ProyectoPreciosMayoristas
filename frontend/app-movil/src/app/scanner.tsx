
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function ScannerScreen() {
  const router = useRouter();
  const irARegistrar = () => {
    router.push({
      pathname: '/register-product',
      params: { codigo: barcode! },
    });
  };

  const [permission, requestPermission] = useCameraPermissions();

  const [barcode, setBarcode] = useState<string | null>(null);

  // Nuevos estados para consultar productos
  const [producto, setProducto] = useState<any>(null);
  const [mensaje, setMensaje] = useState('');

  
const buscarProducto = async (codigo: string) => {
  try {
    const respuesta = await fetch(
      `http://192.168.1.61:3000/productos/${codigo}`
    );

    if (respuesta.status === 404) {
      setProducto(null);
      setMensaje('Producto no encontrado. Podés registrarlo.');
      return;
    }

    if (!respuesta.ok) {
      throw new Error('Error al consultar el producto');
    }

    const datos = await respuesta.json();

    console.log('Producto encontrado:', datos);

    router.push({
      pathname: '/product',
      params: { codigo: codigo },
    });

  } catch (error) {
    console.error('Error al buscar producto:', error);
    setMensaje('No se pudo conectar con el servidor');
  }
};


  if (!permission) {
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Necesitamos acceso a la cámara</Text>
        <Pressable style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Permitir cámara</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Escanear producto</Text>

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
                setBarcode(data);
                buscarProducto(data);
              }
        }
      />

      {barcode ? (
        <View style={styles.result}>
          <Text style={styles.resultTitle}>Código detectado:</Text>
          <Text style={styles.barcode}>{barcode}</Text>
          <Text style={{ fontSize: 18, fontWeight: 'bold' }}>
              {mensaje}
            </Text>
            {mensaje.includes('no encontrado') && (
              <Pressable style={styles.button} onPress={irARegistrar}>
                <Text style={styles.buttonText}>Registrar producto</Text>
              </Pressable>
            )}

            {producto && (
              <Text style={{ fontSize: 16 }}>
                Descripción: {producto.descripcion}
              </Text>
            )}
          <Pressable
            style={styles.button}
            onPress={() => {
              setBarcode(null);
              setProducto(null);
              setMensaje('');
            }}
          >
            <Text style={styles.buttonText}>Escanear otro producto</Text>
          </Pressable>
        </View>
      ) : (
        <Text style={styles.instructions}>
          Apuntá la cámara al código de barras.
        </Text>
      )}

      <Pressable style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backText}>Volver al inicio</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  camera: {
    width: '100%',
    height: 350,
    borderRadius: 12,
    overflow: 'hidden',
  },
  instructions: {
    marginTop: 20,
    fontSize: 16,
  },
  result: {
    alignItems: 'center',
    marginTop: 20,
    gap: 12,
  },
  resultTitle: {
    fontSize: 18,
  },
  barcode: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  button: {
    backgroundColor: '#2563EB',
    padding: 15,
    borderRadius: 10,
    marginTop: 15,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  backButton: {
    marginTop: 20,
    padding: 10,
  },
  backText: {
    color: '#2563EB',
    fontSize: 16,
  },
});

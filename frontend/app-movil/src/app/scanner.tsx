
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function ScannerScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [barcode, setBarcode] = useState<string | null>(null);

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
          barcode ? undefined : ({ data }) => setBarcode(data)
        }
      />

      {barcode ? (
        <View style={styles.result}>
          <Text style={styles.resultTitle}>Código detectado:</Text>
          <Text style={styles.barcode}>{barcode}</Text>

          <Pressable
            style={styles.button}
            onPress={() => setBarcode(null)}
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

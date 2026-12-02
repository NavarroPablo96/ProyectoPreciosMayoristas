import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import {
  View,
  Text,
  TextInput,
  Image,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StatusBar,
} from 'react-native';

import { API_URL } from '../config/api';

const COLORS = {
  orange: '#E87522',
  background: '#FFF8F2',
  textPrimary: '#29221D',
  textSecondary: '#76685E',
  cardBg: '#FFFFFF',
  orangeLight: '#FFF0E5',
  orangeDarkText: '#A94D13',
  borderSoft: '#EFE4DA',
  borderInput: '#D6C7BC',
  cancelBg: '#F3ECE6',
};

export default function EditProductScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ codigo?: string | string[] }>();

  const codigo = Array.isArray(params.codigo)
    ? params.codigo[0]?.trim()
    : params.codigo?.trim();

  const [descripcion, setDescripcion] = useState('');
  const [imagen, setImagen] = useState<string | null>(null);
  const [imagenActual, setImagenActual] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const mostrarMensaje = (
    titulo: string,
    mensaje: string,
    alAceptar?: () => void
  ) => {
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

  const irAProducto = () => {
    if (codigo) {
      router.replace({
        pathname: '/product',
        params: { codigo },
      });
    } else {
      router.back();
    }
  };

  useEffect(() => {
    const cargarProducto = async () => {
      if (!codigo) {
        setCargando(false);
        mostrarMensaje('Error', 'No se recibió el código del producto.', () =>
          router.back()
        );
        return;
      }

      try {
        const respuesta = await fetch(
          `${API_URL}/productos/${encodeURIComponent(codigo)}`
        );

        if (!respuesta.ok) {
          throw new Error('No se pudo cargar el producto');
        }

        const datos = await respuesta.json();

        setDescripcion(datos.descripcion ?? '');
        setImagenActual(datos.url_imagen ?? null);
      } catch (error) {
        console.error(error);
        mostrarMensaje('Error', 'No se pudo cargar el producto');
      } finally {
        setCargando(false);
      }
    };

    cargarProducto();
  }, [codigo, router]);

  const seleccionarImagen = async () => {
    if (guardando) return;

    if (Platform.OS !== 'web') {
      const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permiso.granted) {
        mostrarMensaje(
          'Permiso necesario',
          'Necesitamos acceso a tus fotografías.'
        );
        return;
      }
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!resultado.canceled && resultado.assets.length > 0) {
      setImagen(resultado.assets[0].uri);
    }
  };

  const guardarCambios = async () => {
    if (!codigo || guardando) return;

    const descripcionLimpia = descripcion.trim();
    if (!descripcionLimpia) {
      mostrarMensaje(
        'Descripción requerida',
        'Ingresá una descripción para el producto.'
      );
      return;
    }

    try {
      setGuardando(true);

      if (imagen) {
        if (Platform.OS === 'web') {
          const formData = new FormData();
          formData.append('descripcion', descripcionLimpia);

          const respArchivo = await fetch(imagen);
          const blob = await respArchivo.blob();
          formData.append('imagen', blob, 'producto.jpg');

          const respuestaWeb = await fetch(
            `${API_URL}/productos/${encodeURIComponent(codigo)}`,
            {
              method: 'PUT',
              body: formData,
            }
          );

          if (!respuestaWeb.ok) {
            const errText = await respuestaWeb.text().catch(() => '');
            throw new Error(errText || 'Error al actualizar producto');
          }
        } else {
          const resultado = await FileSystem.uploadAsync(
            `${API_URL}/productos/${encodeURIComponent(codigo)}`,
            imagen,
            {
              httpMethod: 'PUT',
              uploadType: FileSystem.FileSystemUploadType.MULTIPART,
              fieldName: 'imagen',
              parameters: {
                descripcion: descripcionLimpia,
              },
              mimeType: 'image/jpeg',
            }
          );

          if (resultado.status < 200 || resultado.status >= 300) {
            throw new Error(resultado.body || 'Error al actualizar producto');
          }
        }
      } else {
        const respuesta = await fetch(
          `${API_URL}/productos/${encodeURIComponent(codigo)}`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ descripcion: descripcionLimpia }),
          }
        );

        if (!respuesta.ok) {
          throw new Error('Error al actualizar producto');
        }
      }

      mostrarMensaje('OK', 'Cambios guardados', irAProducto);
    } catch (error) {
      console.error('Error al guardar producto:', error);

      mostrarMensaje(
        'Error',
        error instanceof Error
          ? error.message
          : 'No se pudo actualizar el producto.'
      );
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="dark-content" />
        <ActivityIndicator size="large" color={COLORS.orange} />
        <Text style={styles.loadingText}>Cargando producto...</Text>
      </View>
    );
  }

  const uriMostrar = imagen
    ? imagen
    : imagenActual
      ? imagenActual.startsWith('http')
        ? imagenActual
        : `${API_URL}${imagenActual}`
      : null;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ENCABEZADO */}
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            disabled={guardando}
            style={styles.backHitbox}
          >
            <Text style={styles.backText}>‹ Volver</Text>
          </Pressable>

          <Text style={styles.headerTitle}>Editar producto</Text>

          <View style={styles.headerSpacer} />
        </View>

        {/* TARJETA DE EDICIÓN */}
        <View style={styles.card}>
          <View style={styles.barcodeBox}>
            <Text style={styles.barcodeLabel}>CÓDIGO DE BARRAS</Text>
            <Text style={styles.code} selectable>
              {codigo}
            </Text>
          </View>

          <Text style={styles.label}>Descripción</Text>
          <TextInput
            style={styles.input}
            value={descripcion}
            onChangeText={setDescripcion}
            placeholder="Descripción del producto"
            placeholderTextColor="#A99B91"
            editable={!guardando}
            multiline
          />

          <Text style={styles.label}>Fotografía</Text>

          {uriMostrar ? (
            <Image
              source={{ uri: uriMostrar }}
              style={styles.image}
              resizeMode="contain"
            />
          ) : (
            <View style={styles.placeholder}>
              <Text style={styles.placeholderIcon}>📦</Text>
              <Text style={styles.placeholderText}>Sin fotografía</Text>
            </View>
          )}

          <Pressable
            style={[
              styles.secondaryButton,
              guardando && styles.buttonDisabled,
            ]}
            onPress={seleccionarImagen}
            disabled={guardando}
          >
            <Text style={styles.secondaryButtonText}>
              {imagen || imagenActual
                ? 'Cambiar fotografía'
                : 'Agregar fotografía'}
            </Text>
          </Pressable>
        </View>

        {/* BOTÓN PRINCIPAL NARANJA */}
        <Pressable
          style={[styles.button, guardando && styles.buttonDisabled]}
          onPress={guardarCambios}
          disabled={guardando}
        >
          {guardando ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Guardar cambios</Text>
          )}
        </Pressable>

        {/* CANCELAR */}
        <Pressable
          style={[styles.cancelButton, guardando && styles.buttonDisabled]}
          onPress={() => router.back()}
          disabled={guardando}
        >
          <Text style={styles.cancelText}>Cancelar</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 18,
    paddingTop: 12,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 28,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  backHitbox: {
    paddingVertical: 4,
    paddingRight: 8,
  },
  backText: {
    color: COLORS.orange,
    fontSize: 15,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  headerSpacer: {
    width: 56,
  },
  card: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  barcodeBox: {
    backgroundColor: '#FFF9F5',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  barcodeLabel: {
    color: '#A18E80',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.8,
  },
  code: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginTop: 3,
    letterSpacing: 0.6,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.borderInput,
    backgroundColor: '#FFFDFB',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.textPrimary,
    marginBottom: 18,
    minHeight: 48,
  },
  image: {
    width: 170,
    height: 170,
    alignSelf: 'center',
    borderRadius: 14,
    backgroundColor: COLORS.orangeLight,
    marginBottom: 16,
  },
  placeholder: {
    width: 170,
    height: 170,
    alignSelf: 'center',
    backgroundColor: COLORS.orangeLight,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  placeholderIcon: {
    fontSize: 42,
  },
  placeholderText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 6,
  },
  secondaryButton: {
    backgroundColor: COLORS.orangeLight,
    borderWidth: 1,
    borderColor: COLORS.orange,
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: COLORS.orangeDarkText,
    fontWeight: 'bold',
    fontSize: 14,
  },
  button: {
    backgroundColor: COLORS.orange,
    paddingVertical: 16,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    minHeight: 52,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  cancelButton: {
    backgroundColor: COLORS.cancelBg,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelText: {
    color: COLORS.textPrimary,
    fontWeight: '600',
    fontSize: 15,
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: COLORS.textSecondary,
    marginTop: 12,
    fontSize: 14,
  },
});

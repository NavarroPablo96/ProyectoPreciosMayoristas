import { useState } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';

import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  Image,
  ScrollView,
  StatusBar,
  Platform,
} from 'react-native';

const ORANGE = '#E87522';
const GREEN = '#258653';
const GREEN_BG = '#E1F3E8';
const ERROR_RED = '#B91C1C';
const ERROR_BG = '#FEE2E2';

import { API_URL } from '../config/api';

/*const API_URL = Platform.OS === 'web'
  ? 'http://localhost:3000'
  : 'http://192.168.1.61:3000';*/

export default function RegisterProductScreen() {
  const router = useRouter();

  const { codigo } = useLocalSearchParams<{ codigo: string }>();

  const [descripcion, setDescripcion] = useState('');
  const [imagen, setImagen] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);
  const [mensajeError, setMensajeError] = useState<string | null>(null);

  // SELECCIONAR FOTOGRAFÍA

  const seleccionarImagen = async () => {
    setMensajeError(null);
    try {
      const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permiso.granted) {
        const msg = 'Necesitamos acceso a tus fotografías.';
        setMensajeError(msg);
        Alert.alert('Permiso necesario', msg);
        return;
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
    } catch (error) {
      const msg = 'No se pudo seleccionar la fotografía.';
      setMensajeError(msg);
      Alert.alert('Error', msg);
    }
  };

  // GUARDAR PRODUCTO

  const guardarProducto = async () => {
    setMensajeExito(null);
    setMensajeError(null);

    if (!descripcion.trim()) {
      const msg = 'Ingresá la descripción del producto.';
      setMensajeError(msg);
      Alert.alert('Datos incompletos', msg);
      return;
    }

    if (!codigo) {
      const msg = 'No se recibió el código de barras.';
      setMensajeError(msg);
      Alert.alert('Error', msg);
      return;
    }

    if (guardando) return;

    setGuardando(true);

    const descripcionLimpia = descripcion.trim();
    const codigoLimpio = String(codigo).trim();

    try {
      if (imagen) {
        if (Platform.OS === 'web') {
          const responseImagen = await fetch(imagen);
          const blob = await responseImagen.blob();
          const extension = blob.type.split('/')[1] || 'jpg';

          const formData = new FormData();
          formData.append('id_producto', codigoLimpio);
          formData.append('descripcion', descripcionLimpia);
          formData.append('imagen', blob, `producto.${extension}`);

          const respuesta = await fetch(`${API_URL}/productos`, {
            method: 'POST',
            body: formData,
          });

          const datos = await respuesta.json();

          if (!respuesta.ok) {
            throw new Error(
              datos.mensaje || 'No se pudo guardar el producto'
            );
          }
        } else {
          const resultado = await FileSystem.uploadAsync(
            `${API_URL}/productos`,
            imagen,
            {
              httpMethod: 'POST',
              uploadType: FileSystem.FileSystemUploadType.MULTIPART,
              fieldName: 'imagen',
              parameters: {
                id_producto: codigoLimpio,
                descripcion: descripcionLimpia,
              },
              mimeType: 'image/jpeg',
            }
          );

          let datos: { mensaje?: string } = {};
          try {
            datos = resultado.body ? JSON.parse(resultado.body) : {};
          } catch {
            datos = {};
          }

          if (resultado.status < 200 || resultado.status >= 300) {
            throw new Error(
              datos.mensaje || 'No se pudo guardar el producto'
            );
          }
        }
      } else {
        const respuesta = await fetch(
          `${API_URL}/productos`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              id_producto: codigoLimpio,
              descripcion: descripcionLimpia,
            }),
          }
        );

        const datos = await respuesta.json();

        if (!respuesta.ok) {
          throw new Error(
            datos.mensaje || 'No se pudo guardar el producto'
          );
        }
      }

      const exitoMsg = 'El producto se guardó correctamente en el catálogo.';
      setMensajeExito(exitoMsg);
      Alert.alert('¡Producto registrado!', exitoMsg, [
        {
          text: 'Aceptar',
          onPress: () => router.replace('/'),
        },
      ]);

    } catch (error) {
      //console.error('Error al guardar producto:', error);
      const errMsg =
        error instanceof Error
          ? error.message
          : 'No se pudo conectar con el servidor.';
      setMensajeError(errMsg);
      Alert.alert('Error', errMsg);

    } finally {
      setGuardando(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >

        {/* ENCABEZADO */}

        <View style={styles.header}>
          <Pressable onPress={() => router.back()}>
            <Text style={styles.backButton}>‹ Volver</Text>
          </Pressable>

          <Text style={styles.headerTitle}>
            Nuevo producto
          </Text>

          <View style={{ width: 50 }} />
        </View>

        {/* PRESENTACIÓN */}

        <View style={styles.intro}>
          <View style={styles.iconContainer}>
            <Text style={styles.mainIcon}>📦</Text>
          </View>

          <Text style={styles.title}>
            Registrar producto
          </Text>

          <Text style={styles.subtitle}>
            Completá los datos para incorporar
            el producto al catálogo.
          </Text>
        </View>

        {/* FEEDBACK VISIBLE */}

        {mensajeExito && (
          <View style={styles.successBanner}>
            <Text style={styles.successTitle}>¡Producto registrado!</Text>
            <Text style={styles.successText}>{mensajeExito}</Text>
            <Pressable
              style={styles.homeButton}
              onPress={() => router.replace('/')}
            >
              <Text style={styles.homeButtonText}>Ir al inicio</Text>
            </Pressable>
          </View>
        )}

        {mensajeError && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorTitle}>No se pudo guardar</Text>
            <Text style={styles.errorText}>{mensajeError}</Text>
          </View>
        )}

        {/* FORMULARIO */}

        <View style={styles.formCard}>

          {/* CÓDIGO */}

          <Text style={styles.label}>
            Código de barras
          </Text>

          <View style={styles.codeContainer}>
            <Text style={styles.code}>
              {codigo || 'Sin código'}
            </Text>
          </View>

          {/* DESCRIPCIÓN */}

          <Text style={styles.label}>
            Descripción del producto *
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Ej. Leche entera 1 litro"
            placeholderTextColor="#A99B91"
            value={descripcion}
            onChangeText={(text) => {
              setDescripcion(text);
              if (mensajeError) setMensajeError(null);
            }}
            maxLength={200}
          />

          {/* FOTOGRAFÍA */}

          <Text style={styles.label}>
            Fotografía del producto
          </Text>

          <Pressable
            style={styles.imageSelector}
            onPress={seleccionarImagen}
          >
            {imagen ? (
              <Image
                source={{ uri: imagen }}
                style={styles.previewImage}
              />
            ) : (
              <>
                <Text style={styles.imageIcon}>📷</Text>

                <Text style={styles.imageTitle}>
                  Seleccionar fotografía
                </Text>

                <Text style={styles.imageHint}>
                  Elegí una imagen desde tu dispositivo
                </Text>
              </>
            )}
          </Pressable>

          {imagen && (
            <Pressable
              style={styles.changeImageButton}
              onPress={seleccionarImagen}
            >
              <Text style={styles.changeImageText}>
                Cambiar fotografía
              </Text>
            </Pressable>
          )}

        </View>

        {/* INFORMACIÓN */}

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>
            💡 Consejo
          </Text>

          <Text style={styles.infoDescription}>
            Utilizá una descripción clara para que
            otros usuarios puedan encontrar fácilmente
            este producto.
          </Text>
        </View>

        {/* GUARDAR */}

        <Pressable
          style={[
            styles.saveButton,
            guardando && styles.disabledButton,
          ]}
          onPress={guardarProducto}
          disabled={guardando}
        >
          <Text style={styles.saveButtonText}>
            {guardando ? 'Guardando...' : 'Guardar producto'}
          </Text>
        </Pressable>

        <View style={{ height: 35 }} />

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

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },

  backButton: {
    color: ORANGE,
    fontSize: 15,
    fontWeight: '600',
  },

  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#29221D',
  },

  intro: {
    alignItems: 'center',
    marginBottom: 25,
  },

  iconContainer: {
    width: 75,
    height: 75,
    borderRadius: 20,
    backgroundColor: '#FCE7D6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },

  mainIcon: {
    fontSize: 37,
  },

  title: {
    color: '#29221D',
    fontSize: 23,
    fontWeight: 'bold',
  },

  subtitle: {
    color: '#76685E',
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 8,
    paddingHorizontal: 15,
  },

  successBanner: {
    backgroundColor: GREEN_BG,
    borderWidth: 1,
    borderColor: GREEN,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
  },

  successTitle: {
    color: GREEN,
    fontWeight: 'bold',
    fontSize: 15,
  },

  successText: {
    color: '#29221D',
    fontSize: 13,
    marginTop: 4,
    lineHeight: 18,
  },

  homeButton: {
    alignSelf: 'flex-start',
    backgroundColor: GREEN,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    marginTop: 10,
  },

  homeButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },

  errorBanner: {
    backgroundColor: ERROR_BG,
    borderWidth: 1,
    borderColor: ERROR_RED,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
  },

  errorTitle: {
    color: ERROR_RED,
    fontWeight: 'bold',
    fontSize: 15,
  },

  errorText: {
    color: '#29221D',
    fontSize: 13,
    marginTop: 4,
    lineHeight: 18,
  },

  formCard: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 16,
  },

  label: {
    color: '#44372E',
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 8,
    marginTop: 13,
  },

  codeContainer: {
    backgroundColor: '#FFF0E5',
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
  },

  code: {
    color: '#A94D13',
    fontSize: 19,
    fontWeight: 'bold',
  },

  input: {
    backgroundColor: '#FFF9F5',
    borderWidth: 1,
    borderColor: '#F0E3D9',
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 13,
    fontSize: 14,
    color: '#29221D',
  },

  imageSelector: {
    backgroundColor: '#FFF9F5',
    borderWidth: 1,
    borderColor: '#F0E3D9',
    borderStyle: 'dashed',
    borderRadius: 12,
    height: 190,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 5,
    overflow: 'hidden',
  },

  imageIcon: {
    fontSize: 40,
    marginBottom: 10,
  },

  imageTitle: {
    color: ORANGE,
    fontSize: 15,
    fontWeight: 'bold',
  },

  imageHint: {
    color: '#A99B91',
    fontSize: 12,
    marginTop: 7,
  },

  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },

  changeImageButton: {
    alignItems: 'center',
    padding: 12,
  },

  changeImageText: {
    color: ORANGE,
    fontWeight: 'bold',
  },

  infoCard: {
    backgroundColor: '#FCE7D6',
    borderRadius: 14,
    padding: 16,
    marginTop: 15,
  },

  infoTitle: {
    color: '#A94D13',
    fontWeight: 'bold',
    fontSize: 14,
  },

  infoDescription: {
    color: '#79553E',
    fontSize: 12,
    marginTop: 7,
    lineHeight: 18,
  },

  saveButton: {
    backgroundColor: ORANGE,
    padding: 17,
    borderRadius: 13,
    alignItems: 'center',
    marginTop: 20,
  },

  disabledButton: {
    opacity: 0.6,
  },

  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
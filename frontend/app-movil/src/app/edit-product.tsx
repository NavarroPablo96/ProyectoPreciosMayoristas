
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
} from 'react-native';

const API_URL = 'http://192.168.1.61:3000';

export default function EditProductScreen() {
  const router = useRouter();
  const { codigo } = useLocalSearchParams<{ codigo: string }>();

  const [descripcion, setDescripcion] = useState('');
  const [imagen, setImagen] = useState<string | null>(null);
  const [imagenActual, setImagenActual] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarProducto = async () => {
      try {
        const respuesta = await fetch(
          `${API_URL}/productos/${codigo}`
        );

        if (!respuesta.ok) {
          throw new Error('No se pudo cargar el producto');
        }

        const datos = await respuesta.json();

        setDescripcion(datos.descripcion);
        setImagenActual(datos.url_imagen);
      } catch (error) {
        console.error(error);
        Alert.alert('Error', 'No se pudo cargar el producto');
      } finally {
        setCargando(false);
      }
    };

    cargarProducto();
  }, [codigo]);

  
const seleccionarImagen = async () => {
  const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (!permiso.granted) {
    Alert.alert(
      'Permiso necesario',
      'Necesitamos acceso a tus fotografías.'
    );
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
};



const guardarCambios = async () => {
  try {
    if (imagen) {
      const resultado = await FileSystem.uploadAsync(
        `${API_URL}/productos/${codigo}`,
        imagen,
        {
          httpMethod: 'PUT',
          uploadType: FileSystem.FileSystemUploadType.MULTIPART,
          fieldName: 'imagen',
          parameters: {
            descripcion: descripcion,
          },
          mimeType: 'image/jpeg',
        }
      );

      if (resultado.status < 200 || resultado.status >= 300) {
        throw new Error(resultado.body || 'Error al actualizar producto');
      }
    } else {
      const respuesta = await fetch(
        `${API_URL}/productos/${codigo}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ descripcion }),
        }
      );

      if (!respuesta.ok) {
        throw new Error('Error al actualizar producto');
      }
    }

    Alert.alert(
      'Producto actualizado',
      'Los cambios se guardaron correctamente.',
      [{ text: 'Aceptar', onPress: () => router.back() }]
    );

  } catch (error) {
    console.error('Error al guardar producto:', error);

    Alert.alert(
      'Error',
      error instanceof Error ? error.message : 'No se pudo actualizar el producto.'
    );
  }
};






  /*const guardarCambios = () => {
    Alert.alert(
      'Edición preparada',
      'En el próximo paso conectaremos el guardado con el backend.'
    );
  };*/

  if (cargando) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Editar producto</Text>

      <Text style={styles.label}>Código de barras</Text>
      <Text style={styles.code}>{codigo}</Text>

      <Text style={styles.label}>Descripción</Text>

      <TextInput
        style={styles.input}
        value={descripcion}
        onChangeText={setDescripcion}
        placeholder="Descripción del producto"
      />

      <Text style={styles.label}>Fotografía</Text>

      {imagen || imagenActual ? (
        <Image
          source={{
            uri: imagen
              ? imagen
              : imagenActual!.startsWith('http')
                ? imagenActual!
                : `${API_URL}${imagenActual}`,
          }}
          style={styles.image}
        />
      ) : (
        <View style={styles.placeholder}>
          <Text style={styles.placeholderText}>
            Sin fotografía
          </Text>
        </View>
      )}

      <Pressable
        style={styles.secondaryButton}
        onPress={seleccionarImagen}
      >
        <Text style={styles.secondaryButtonText}>
          {imagen || imagenActual
            ? 'Cambiar fotografía'
            : 'Agregar fotografía'}
        </Text>
      </Pressable>

      <Pressable
        style={styles.button}
        onPress={guardarCambios}
      >
        <Text style={styles.buttonText}>Guardar cambios</Text>
      </Pressable>

      <Pressable
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Text style={styles.backText}>Cancelar</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 25,
    justifyContent: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  code: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    marginBottom: 20,
  },
  image: {
    width: 180,
    height: 180,
    alignSelf: 'center',
    borderRadius: 12,
    resizeMode: 'contain',
    marginVertical: 15,
  },
  placeholder: {
    width: 180,
    height: 180,
    alignSelf: 'center',
    backgroundColor: '#eee',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 15,
  },
  placeholderText: {
    color: '#777',
  },
  secondaryButton: {
    backgroundColor: '#64748B',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 15,
  },
  secondaryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  button: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  backButton: {
    padding: 15,
    alignItems: 'center',
  },
  backText: {
    color: '#2563EB',
  },
});

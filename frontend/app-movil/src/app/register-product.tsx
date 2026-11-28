
import { useState } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  Image,
} from 'react-native';

export default function RegisterProductScreen() {
  const router = useRouter();
  const { codigo } = useLocalSearchParams<{ codigo: string }>();

  const [descripcion, setDescripcion] = useState('');
  const [imagen, setImagen] = useState<string | null>(null);

  const seleccionarImagen = async () => {
    const resultado = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
    });

    if (!resultado.canceled) {
        setImagen(resultado.assets[0].uri);
    }
    };

  const guardarProducto = async () => {
    if (!descripcion.trim()) {
      Alert.alert('Atención', 'Ingresá la descripción del producto');
      return;
    }

    try {
      const respuesta = await fetch(
        'http://192.168.1.61:3000/productos',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            id_producto: codigo,
            descripcion: descripcion.trim(),
          }),
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo guardar el producto');
      }

      Alert.alert('Éxito', 'Producto registrado correctamente', [
        {
          text: 'Aceptar',
          onPress: () => router.replace('/'),
        },
      ]);

    } catch (error) {
      Alert.alert('Error', 'No se pudo conectar con el servidor');
      console.error(error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Registrar producto</Text>

      <Text style={styles.label}>Código de barras</Text>
      <Text style={styles.code}>{codigo}</Text>

      <Text style={styles.label}>Descripción del producto</Text>

      <TextInput
        style={styles.input}
        placeholder="Ej: Leche entera 1 litro"
        value={descripcion}
        onChangeText={setDescripcion}
      />

      <Pressable style={styles.button} onPress={seleccionarImagen}>
  <Text style={styles.buttonText}>
    {imagen ? 'Cambiar fotografía' : 'Seleccionar fotografía'}
  </Text>
</Pressable>

{imagen && (
  <Image
    source={{ uri: imagen }}
    style={{
      width: 180,
      height: 180,
      alignSelf: 'center',
      marginVertical: 15,
      borderRadius: 12,
    }}
  />
)}

      <Pressable style={styles.button} onPress={guardarProducto}>
        <Text style={styles.buttonText}>Guardar producto</Text>
      </Pressable>

      <Pressable style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backText}>Volver</Text>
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
    marginBottom: 30,
    textAlign: 'center',
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  code: {
    fontSize: 20,
    marginBottom: 25,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    marginBottom: 25,
  },
  button: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  backButton: {
    padding: 15,
    alignItems: 'center',
  },
  backText: {
    color: '#2563EB',
    fontSize: 16,
  },
});

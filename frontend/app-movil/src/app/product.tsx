
import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

const API_URL = 'http://192.168.1.61:3000';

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
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  if (!producto) {
    return (
      <View style={styles.container}>
        <Text>No se pudo cargar el producto.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Detalle del producto</Text>

      {producto.url_imagen ? (
        <Image
          source={{ uri: `${API_URL}${producto.url_imagen}` }}
          style={styles.image}
        />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Text style={styles.placeholderText}>
            Sin fotografía
          </Text>
        </View>
      )}

      <Text style={styles.description}>
        {producto.descripcion}
      </Text>

      <Text style={styles.code}>
        Código: {producto.id_producto}
      </Text>

      <Pressable
        style={styles.button}
        onPress={() =>
          router.push({
            pathname: '/edit-product',
            params: { codigo: producto.id_producto },
          })
        }
      >
        <Text style={styles.buttonText}>Editar producto</Text>
      </Pressable>

      <Pressable
        style={styles.backButton}
        onPress={() => router.back()}
      >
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
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 30,
  },
  image: {
    width: 230,
    height: 230,
    borderRadius: 15,
    resizeMode: 'contain',
    marginBottom: 25,
  },
  imagePlaceholder: {
    width: 230,
    height: 230,
    backgroundColor: '#eee',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
  },
  placeholderText: {
    color: '#777',
    fontSize: 16,
  },
  description: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  code: {
    fontSize: 15,
    color: '#666',
    marginBottom: 30,
  },
  button: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  backButton: {
    padding: 15,
  },
  backText: {
    color: '#2563EB',
    fontSize: 16,
  },
});

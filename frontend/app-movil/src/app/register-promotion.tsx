import { useCallback, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ORANGE = '#E87522';
const STORAGE_KEY = '@sucursal_seleccionada';

import { API_URL } from '../config/api';

/*const API_URL = Platform.OS === 'web'
  ? 'http://localhost:3000'
  : 'http://192.168.1.61:3000';*/

type SucursalSeleccionada = {
  id_sucursal: number | string;
  nombre: string;
  domicilio?: string;
  telefono?: string;
  horario?: string;
};

function notificar(titulo: string, mensaje: string, alAceptar?: () => void) {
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
}

export default function RegisterPromotionScreen() {
  const router = useRouter();

  const { codigo, descripcion } = useLocalSearchParams<{
    codigo: string;
    descripcion: string;
  }>();

  const [sucursal, setSucursal] = useState<SucursalSeleccionada | null>(null);
  const [cargandoSucursal, setCargandoSucursal] = useState(true);
  const [cantidad, setCantidad] = useState('6');
  const [precioTotal, setPrecioTotal] = useState('6000');
  const [guardando, setGuardando] = useState(false);

  const cargarSucursalGuardada = useCallback(async () => {
    try {
      setCargandoSucursal(true);
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (!raw) {
        setSucursal(null);
        return;
      }
      const parsed: SucursalSeleccionada = JSON.parse(raw);
      setSucursal(parsed);
    } catch (error) {
      console.error('Error al leer sucursal seleccionada:', error);
      setSucursal(null);
    } finally {
      setCargandoSucursal(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargarSucursalGuardada();
    }, [cargarSucursalGuardada])
  );

  const cantidadNumero = Number(cantidad.replace(',', '.'));
  const precioNumero = Number(precioTotal.replace(',', '.'));

  const precioUnitario =
    Number.isFinite(cantidadNumero) &&
    Number.isFinite(precioNumero) &&
    cantidadNumero > 0 &&
    precioNumero > 0
      ? precioNumero / cantidadNumero
      : 0;

  const formatoPrecio = (valor: number) =>
    valor.toLocaleString('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const guardarPromocion = async () => {
    if (!codigo?.trim()) {
      notificar('Producto faltante', 'No se recibió el código del producto.');
      return;
    }

    if (!sucursal?.id_sucursal) {
      notificar(
        'Sucursal requerida',
        'Seleccioná primero una sucursal en la pantalla de inicio.'
      );
      return;
    }

    if (
      !cantidad.trim() ||
      !precioTotal.trim() ||
      !Number.isFinite(cantidadNumero) ||
      !Number.isFinite(precioNumero) ||
      cantidadNumero <= 0 ||
      precioNumero <= 0
    ) {
      notificar(
        'Datos incorrectos',
        'Ingresá una cantidad y un precio total válidos.'
      );
      return;
    }

    const payload = {
      id_producto: codigo.trim(),
      id_sucursal: sucursal.id_sucursal,
      cantidad: cantidadNumero,
      precio_total: precioNumero,
      precio_unitario: Number(precioUnitario.toFixed(4)),
    };

    try {
      setGuardando(true);

      // Ajustá la ruta si tu endpoint en server.ts se llama distinto (ej. /precios o /promociones)
      const respuesta = await fetch(`${API_URL}/promociones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo guardar el precio.');
      }

      notificar(
        'Precio guardado',
        `Se guardó el precio en ${sucursal.nombre} ($${formatoPrecio(precioUnitario)} c/u).`,
        () => router.back()
      );
    } catch (error) {
      const mensajeError =
        error instanceof Error ? error.message : 'Error al guardar el precio.';
      notificar('Error', mensajeError);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()}>
            <Text style={styles.backButton}>‹ Volver</Text>
          </Pressable>

          <Text style={styles.headerTitle}>Cargar precio</Text>
        </View>

        <View style={styles.intro}>
          <View style={styles.iconContainer}>
            <Text style={styles.mainIcon}>🏷️</Text>
          </View>

          <Text style={styles.title}>Nueva promoción</Text>

          <Text style={styles.subtitle}>
            Indicá la cantidad de unidades y el precio total
            para calcular el precio unitario.
          </Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.cardLabel}>PRODUCTO</Text>

          <Text style={styles.productName}>
            {descripcion || 'Producto sin descripción'}
          </Text>

          <Text style={styles.secondaryText}>
            Código: {codigo || 'No disponible'}
          </Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.cardLabel}>SUCURSAL</Text>

          {cargandoSucursal ? (
            <View style={styles.branchLoadingRow}>
              <ActivityIndicator size="small" color={ORANGE} />
              <Text style={styles.secondaryText}>Cargando sucursal...</Text>
            </View>
          ) : sucursal ? (
            <>
              <View style={styles.branchRow}>
                <Text style={styles.branchIcon}>🏪</Text>
                <Text style={styles.branchName}>{sucursal.nombre}</Text>
              </View>
              {sucursal.domicilio ? (
                <Text style={styles.secondaryText}>{sucursal.domicilio}</Text>
              ) : null}
            </>
          ) : (
            <>
              <View style={styles.branchRow}>
                <Text style={styles.branchIcon}>⚠️</Text>
                <Text style={styles.branchName}>Sin sucursal seleccionada</Text>
              </View>
              <Text style={styles.secondaryText}>
                Elegí una sucursal desde la pantalla de inicio antes de guardar.
              </Text>
              <Pressable
                style={styles.selectBranchLink}
                onPress={() => router.replace('/')}
              >
                <Text style={styles.selectBranchLinkText}>Ir al inicio</Text>
              </Pressable>
            </>
          )}
        </View>

        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Datos del precio</Text>

          <Text style={styles.label}>Cantidad de unidades</Text>

          <TextInput
            style={styles.input}
            value={cantidad}
            onChangeText={setCantidad}
            keyboardType="decimal-pad"
            placeholder="Ej. 6"
            placeholderTextColor="#A99B91"
            editable={!guardando}
          />

          <Text style={styles.label}>Precio total ($)</Text>

          <TextInput
            style={styles.input}
            value={precioTotal}
            onChangeText={setPrecioTotal}
            keyboardType="decimal-pad"
            placeholder="Ej. 6000"
            placeholderTextColor="#A99B91"
            editable={!guardando}
          />

          <View style={styles.resultCard}>
            <Text style={styles.resultLabel}>
              PRECIO POR UNIDAD
            </Text>

            <Text style={styles.resultPrice}>
              ${formatoPrecio(precioUnitario)}
            </Text>

            <Text style={styles.resultDescription}>
              Precio total dividido por cantidad.
            </Text>
          </View>
        </View>

        <Pressable
          style={[
            styles.saveButton,
            (guardando || !sucursal) && styles.saveButtonDisabled,
          ]}
          onPress={guardarPromocion}
          disabled={guardando || !sucursal}
        >
          <Text style={styles.saveButtonText}>
            {guardando ? 'Guardando...' : 'Guardar precio'}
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
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    color: ORANGE,
    fontSize: 15,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#29221D',
    fontWeight: 'bold',
    fontSize: 17,
    marginLeft: 20,
  },
  intro: {
    alignItems: 'center',
    marginBottom: 22,
  },
  iconContainer: {
    width: 70,
    height: 70,
    backgroundColor: '#FCE7D6',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  mainIcon: {
    fontSize: 35,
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
    marginTop: 7,
    paddingHorizontal: 10,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
  },
  cardLabel: {
    color: '#A18E80',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 9,
  },
  productName: {
    color: '#29221D',
    fontSize: 17,
    fontWeight: 'bold',
  },
  secondaryText: {
    color: '#76685E',
    fontSize: 12,
    marginTop: 6,
  },
  branchLoadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  branchRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  branchIcon: {
    fontSize: 23,
    marginRight: 10,
  },
  branchName: {
    color: '#29221D',
    fontWeight: 'bold',
    fontSize: 16,
  },
  selectBranchLink: {
    marginTop: 10,
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#FFF0E5',
  },
  selectBranchLinkText: {
    color: ORANGE,
    fontWeight: 'bold',
    fontSize: 13,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 16,
    marginTop: 5,
  },
  formTitle: {
    color: '#29221D',
    fontWeight: 'bold',
    fontSize: 18,
    marginBottom: 8,
  },
  label: {
    color: '#44372E',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 17,
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFF9F5',
    borderWidth: 1,
    borderColor: '#F0E3D9',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: '#29221D',
  },
  resultCard: {
    backgroundColor: '#FFF0E5',
    borderRadius: 13,
    padding: 18,
    marginTop: 23,
    alignItems: 'center',
  },
  resultLabel: {
    color: '#A94D13',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  resultPrice: {
    color: ORANGE,
    fontSize: 31,
    fontWeight: 'bold',
    marginTop: 8,
  },
  resultDescription: {
    color: '#79553E',
    fontSize: 12,
    marginTop: 5,
  },
  saveButton: {
    backgroundColor: ORANGE,
    padding: 17,
    borderRadius: 13,
    alignItems: 'center',
    marginTop: 20,
  },
  saveButtonDisabled: {
    opacity: 0.55,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
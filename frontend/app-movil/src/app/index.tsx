
import React, { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  StatusBar,
} from 'react-native';

import { useRouter } from 'expo-router';

const ORANGE = '#E87522';

import { API_URL } from '../config/api';

const STORAGE_KEY = '@sucursal_seleccionada';

type Sucursal = {
  id_sucursal: number;
  nombre: string;
  domicilio: string;
  telefono: string;
  horario: string;
};

export default function HomeScreen() {
  const router = useRouter();

  const [sucursales, setSucursales] = useState<Sucursal[]>([]);
  const [sucursalSeleccionada, setSucursalSeleccionada] =
    useState<Sucursal | null>(null);

  const [modalVisible, setModalVisible] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // CARGAR SUCURSALES Y RECUPERAR SELECCIÓN GUARDADA
  const cargarSucursales = async () => {
    try {
      setCargando(true);
      setError('');

      const respuesta = await fetch(`${API_URL}/sucursales`, {
        headers: {
          'ngrok-skip-browser-warning': 'true',
        },
      });

      if (!respuesta.ok) {
        throw new Error('No se pudieron obtener las sucursales');
      }

      const datos: Sucursal[] = await respuesta.json();

      setSucursales(datos);

      // Recuperar sucursal guardada
      const sucursalGuardada = await AsyncStorage.getItem(STORAGE_KEY);

      if (sucursalGuardada) {
        const sucursalAnterior: Sucursal = JSON.parse(sucursalGuardada);

        // Buscar nuevamente la sucursal en el backend
        const sucursalActual = datos.find(
          (s) => s.id_sucursal === sucursalAnterior.id_sucursal
        );

        if (sucursalActual) {
          setSucursalSeleccionada(sucursalActual);
        } else {
          await AsyncStorage.removeItem(STORAGE_KEY);
          setSucursalSeleccionada(null);
        }
      }

    } catch (error) {
      console.error('Error al cargar sucursales:', error);
      setError('No se pudieron cargar las sucursales.');
    } finally {
      setCargando(false);
    }
  };

  // ABRIR SELECTOR Y ACTUALIZAR LISTADO
  const abrirSelectorSucursales = () => {
    setModalVisible(true);
    cargarSucursales();
  };

  // GUARDAR SUCURSAL SELECCIONADA
  const seleccionarSucursal = async (sucursal: Sucursal) => {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(sucursal)
      );

      setSucursalSeleccionada(sucursal);
      setModalVisible(false);

    } catch (error) {
      console.error('Error al guardar sucursal:', error);
      setError('No se pudo guardar la sucursal seleccionada.');
    }
  };

  // CARGA INICIAL
  useEffect(() => {
    cargarSucursales();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ENCABEZADO */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              ¡Bienvenido!
            </Text>

            <Text style={styles.subtitle}>
              Encontrá los mejores precios.
            </Text>
          </View>

          <Text style={styles.headerIcon}>🛒</Text>
        </View>

        {/* SELECCIÓN DE SUCURSAL */}
        <View style={styles.branchCard}>
          <Text style={styles.sectionTitle}>
            📍 Tu sucursal
          </Text>

          {sucursalSeleccionada ? (
            <View style={styles.selectedBranch}>
              <View style={{ flex: 1 }}>
                <Text style={styles.branchName}>
                  {sucursalSeleccionada.nombre}
                </Text>

                <Text style={styles.branchAddress}>
                  {sucursalSeleccionada.domicilio}
                </Text>
              </View>

              <TouchableOpacity
                onPress={abrirSelectorSucursales}
              >
                <Text style={styles.changeText}>
                  Cambiar
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.branchButton}
              onPress={abrirSelectorSucursales}
            >
              <Text style={styles.branchButtonText}>
                Seleccionar sucursal
              </Text>

              <Text style={styles.arrow}>›</Text>
            </TouchableOpacity>
          )}

          <Text style={styles.branchHint}>
            Los precios que cargues quedarán asociados
            a esta sucursal.
          </Text>

          <TouchableOpacity
            style={styles.registerBranchButton}
            onPress={() => router.push('/register-branch')}
          >
            <Text style={styles.registerBranchButtonText}>
              + Registrar nueva sucursal
            </Text>
          </TouchableOpacity>
        </View>

        {/* BUSCAR PRODUCTOS */}
        <Text style={styles.sectionTitle}>
          ¿Qué producto estás buscando?
        </Text>

        {/* ESCANEAR */}
        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => router.push('/scanner')}
        >
          <View style={styles.actionIcon}>
            <Text style={styles.iconText}>▥</Text>
          </View>

          <View style={styles.actionInfo}>
            <Text style={styles.actionTitle}>
              Escanear código de barras
            </Text>

            <Text style={styles.actionDescription}>
              Utilizá la cámara de tu celular.
            </Text>
          </View>

          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>

        {/* BUSCAR MANUALMENTE */}
        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => router.push('/search-product')}
        >
          <View style={styles.actionIcon}>
            <Text style={styles.iconText}>⌕</Text>
          </View>

          <View style={styles.actionInfo}>
            <Text style={styles.actionTitle}>
              Buscar producto
            </Text>

            <Text style={styles.actionDescription}>
              Buscá por descripción o código de barras.
            </Text>
          </View>

          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>

        {/* LISTADO DE PRECIOS */}
        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => router.push('/listado-precios')}
        >
          <View style={styles.actionIcon}>
            <Text style={styles.iconText}>▤</Text>
          </View>

          <View style={styles.actionInfo}>
            <Text style={styles.actionTitle}>
              Listado de precios
            </Text>

            <Text style={styles.actionDescription}>
              Compará los precios entre todas las sucursales.
            </Text>
          </View>

          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>

        {/* INFORMACIÓN */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>
            💡 Compará antes de comprar
          </Text>

          <Text style={styles.infoDescription}>
            Consultá los precios por unidad y descubrí
            dónde te conviene comprar.
          </Text>
        </View>

      </ScrollView>

      {/* MODAL DE SELECCIÓN DE SUCURSAL */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContent}>

            <Text style={styles.modalTitle}>
              Seleccionar sucursal
            </Text>

            {cargando ? (
              <Text style={styles.branchAddress}>
                Cargando sucursales...
              </Text>
            ) : error ? (
              <View>
                <Text style={styles.branchAddress}>
                  {error}
                </Text>

                <TouchableOpacity onPress={cargarSucursales}>
                  <Text style={styles.changeText}>
                    Reintentar
                  </Text>
                </TouchableOpacity>
              </View>
            ) : sucursales.length === 0 ? (
              <Text style={styles.branchAddress}>
                Todavía no hay sucursales registradas.
              </Text>
            ) : (
              sucursales.map((sucursal) => (
                <TouchableOpacity
                  key={sucursal.id_sucursal}
                  style={styles.modalBranch}
                  onPress={() => seleccionarSucursal(sucursal)}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.branchName}>
                      {sucursal.nombre}
                    </Text>

                    <Text style={styles.branchAddress}>
                      {sucursal.domicilio}
                    </Text>
                  </View>

                  <Text style={styles.arrow}>›</Text>
                </TouchableOpacity>
              ))
            )}

            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              style={styles.cancelButton}
            >
              <Text style={styles.cancelText}>
                Cancelar
              </Text>
            </TouchableOpacity>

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
    paddingTop: 15,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },
  greeting: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#29221D',
  },
  subtitle: {
    fontSize: 14,
    color: '#76685E',
    marginTop: 5,
  },
  headerIcon: {
    fontSize: 35,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#29221D',
    marginBottom: 15,
    marginTop: 15,
  },
  branchCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  branchButton: {
    backgroundColor: ORANGE,
    padding: 15,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  branchButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  selectedBranch: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  branchName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#29221D',
  },
  branchAddress: {
    color: '#76685E',
    fontSize: 13,
    marginTop: 4,
  },
  changeText: {
    color: ORANGE,
    fontWeight: 'bold',
  },
  branchHint: {
    color: '#8C8178',
    fontSize: 12,
    marginTop: 12,
  },
  registerBranchButton: {
    backgroundColor: '#FFF0E5',
    padding: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 15,
    borderWidth: 1,
    borderColor: ORANGE,
  },
  registerBranchButtonText: {
    color: ORANGE,
    fontSize: 14,
    fontWeight: 'bold',
  },
  actionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  disabledCard: {
    opacity: 0.55,
  },
  actionIcon: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: '#FFF0E5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 27,
    color: ORANGE,
    fontWeight: 'bold',
  },
  actionInfo: {
    flex: 1,
    marginLeft: 14,
  },
  actionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#29221D',
  },
  actionDescription: {
    color: '#76685E',
    fontSize: 12,
    marginTop: 4,
  },
  arrow: {
    color: ORANGE,
    fontSize: 27,
  },
  infoCard: {
    backgroundColor: '#FCE7D6',
    borderRadius: 15,
    padding: 17,
    marginTop: 15,
    marginBottom: 30,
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
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF8F2',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 22,
    paddingBottom: 35,
  },
  modalTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#29221D',
    marginBottom: 18,
  },
  modalBranch: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  cancelButton: {
    alignItems: 'center',
    padding: 15,
  },
  cancelText: {
    fontWeight: '600',
  },
});

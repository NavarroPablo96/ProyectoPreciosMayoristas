import { useCallback, useRef, useState } from 'react';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  StatusBar,
  Alert,
  Platform,
  Modal,
  TextInput,
} from 'react-native';

import { API_URL } from '../config/api';

// Paleta de identidad visual de Comparador de Mayoristas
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
  danger: '#DC2626',
  dangerBg: '#FEE2E2',
  cancelBg: '#F3ECE6',
};

interface Producto {
  id_producto: string;
  descripcion: string;
  url_imagen?: string | null;
}

interface Promocion {
  id_sucursal: number;
  nombre_sucursal: string;
  domicilio: string;
  id_producto: string;
  nro_promocion: number;
  cantidad: number;
  precio_total: number;
  precio_unitario: number;
  fecha_alta: string;
}

/**
 * Formatea un importe numérico al estilo argentino: $2.000,00
 */
function formatearPesosAR(valor: number): string {
  const numero = Number(valor);
  if (!Number.isFinite(numero)) {
    return '$0,00';
  }

  const negativo = numero < 0;
  const absoluto = Math.abs(numero);
  const [enteroStr, decimalStr] = absoluto.toFixed(2).split('.');
  const enteroConMiles = enteroStr.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  return `${negativo ? '-' : ''}$${enteroConMiles},${decimalStr}`;
}

/**
 * Formatea una fecha ISO o Date al formato DD/MM/YYYY (ej: 02/12/2026)
 */
function formatearFechaAR(fechaIso: string): string {
  if (!fechaIso) return '-';

  const soloFechaMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(fechaIso.trim());
  if (soloFechaMatch && !fechaIso.includes('T')) {
    const [, anio, mes, dia] = soloFechaMatch;
    return `${dia}/${mes}/${anio}`;
  }

  const fecha = new Date(fechaIso);
  if (Number.isNaN(fecha.getTime())) {
    return fechaIso;
  }

  const dia = String(fecha.getDate()).padStart(2, '0');
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const anio = fecha.getFullYear();

  return `${dia}/${mes}/${anio}`;
}

/**
 * Ordena promociones de menor a mayor precio unitario
 */
function ordenarPorPrecioUnitario(items: Promocion[]): Promocion[] {
  return [...items].sort((a, b) => {
    const unitA = Number(a.precio_unitario);
    const unitB = Number(b.precio_unitario);
    if (unitA !== unitB) return unitA - unitB;

    const totalA = Number(a.precio_total);
    const totalB = Number(b.precio_total);
    if (totalA !== totalB) return totalA - totalB;

    return Number(a.nro_promocion) - Number(b.nro_promocion);
  });
}

export default function ProductScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ codigo?: string | string[] }>();

  const codigo = Array.isArray(params.codigo)
    ? params.codigo[0]?.trim()
    : params.codigo?.trim();

  // Estado del producto
  const [producto, setProducto] = useState<Producto | null>(null);
  const [cargandoProducto, setCargandoProducto] = useState<boolean>(true);
  const [errorProducto, setErrorProducto] = useState<string | null>(null);

  // Estado de mejores precios (promociones)
  const [promociones, setPromociones] = useState<Promocion[]>([]);
  const [cargandoPrecios, setCargandoPrecios] = useState<boolean>(true);
  const [errorPrecios, setErrorPrecios] = useState<string | null>(null);

  // Estado de eliminación y modal
  const [eliminando, setEliminando] = useState<boolean>(false);
  const [modalEliminarVisible, setModalEliminarVisible] = useState<boolean>(false);
  const [contrasenaEliminar, setContrasenaEliminar] = useState<string>('');

  // Control para evitar actualizaciones duplicadas
  const enConsultaRef = useRef<boolean>(false);
  const tieneProductoCargadoRef = useRef<boolean>(false);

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

  /**
   * Consulta producto y sus promociones en paralelo.
   */
  const cargarDatosPantalla = useCallback(
    async (esRefrescoSilencioso = false) => {
      if (!codigo) {
        setProducto(null);
        setErrorProducto('No se especificó un código de producto válido.');
        setCargandoProducto(false);
        setCargandoPrecios(false);
        return;
      }

      if (enConsultaRef.current) {
        return;
      }

      enConsultaRef.current = true;

      const mostrarCargaInicial =
        !esRefrescoSilencioso && !tieneProductoCargadoRef.current;

      if (mostrarCargaInicial) {
        setCargandoProducto(true);
      }
      setCargandoPrecios(true);
      setErrorProducto(null);
      setErrorPrecios(null);

      try {
        const [resProducto, resPromociones] = await Promise.all([
          fetch(`${API_URL}/productos/${encodeURIComponent(codigo)}`),
          fetch(
            `${API_URL}/productos/${encodeURIComponent(codigo)}/promociones`
          ),
        ]);

        if (!resProducto.ok) {
          const errData = await resProducto.json().catch(() => ({}));
          throw new Error(
            errData.mensaje || 'No se pudo consultar el producto.'
          );
        }

        const datosProducto: Producto = await resProducto.json();
        setProducto(datosProducto);
        tieneProductoCargadoRef.current = true;

        if (!resPromociones.ok) {
          const errPromo = await resPromociones.json().catch(() => ({}));
          setPromociones([]);
          setErrorPrecios(
            errPromo.mensaje ||
              'No se pudieron consultar los precios para este producto.'
          );
        } else {
          const datosPromo = await resPromociones.json();
          const lista = Array.isArray(datosPromo) ? datosPromo : [];
          setPromociones(ordenarPorPrecioUnitario(lista));
          setErrorPrecios(null);
        }
      } catch (error) {
        const mensaje =
          error instanceof Error
            ? error.message
            : 'Error de conexión al cargar el producto.';
        if (!tieneProductoCargadoRef.current) {
          setProducto(null);
        }
        setErrorProducto(mensaje);
      } finally {
        setCargandoProducto(false);
        setCargandoPrecios(false);
        enConsultaRef.current = false;
      }
    },
    [codigo]
  );

  useFocusEffect(
    useCallback(() => {
      let activo = true;

      const ejecutar = async () => {
        if (!activo) return;
        await cargarDatosPantalla(tieneProductoCargadoRef.current);
      };

      ejecutar();

      return () => {
        activo = false;
      };
    }, [cargarDatosPantalla])
  );

  const reintentarPrecios = async () => {
    if (!codigo || cargandoPrecios) return;
    setCargandoPrecios(true);
    setErrorPrecios(null);

    try {
      const resPromociones = await fetch(
        `${API_URL}/productos/${encodeURIComponent(codigo)}/promociones`
      );
      if (!resPromociones.ok) {
        const errPromo = await resPromociones.json().catch(() => ({}));
        throw new Error(
          errPromo.mensaje ||
            'No se pudieron cargar los precios. Intentá nuevamente.'
        );
      }
      const datosPromo = await resPromociones.json();
      const lista = Array.isArray(datosPromo) ? datosPromo : [];
      setPromociones(ordenarPorPrecioUnitario(lista));
    } catch (error) {
      setErrorPrecios(
        error instanceof Error
          ? error.message
          : 'Error al consultar los precios.'
      );
    } finally {
      setCargandoPrecios(false);
    }
  };

  const abrirModalEliminar = () => {
    if (eliminando) return;
    setContrasenaEliminar('');
    setModalEliminarVisible(true);
  };

  const cerrarModalEliminar = () => {
    if (eliminando) return;
    setModalEliminarVisible(false);
    setContrasenaEliminar('');
  };

  const confirmarYEliminarProducto = async () => {
    if (!codigo) return;

    if (!contrasenaEliminar.trim()) {
      mostrarMensaje(
        'Contraseña requerida',
        'Ingresá la contraseña de administrador para eliminar el producto.'
      );
      return;
    }

    try {
      setEliminando(true);

      const respuesta = await fetch(
        `${API_URL}/productos/${encodeURIComponent(codigo)}`,
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            'x-admin-password': contrasenaEliminar,
          },
          body: JSON.stringify({ contrasena: contrasenaEliminar }),
        }
      );

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        let mensajePorDefecto = 'No se pudo eliminar el producto.';
        if (respuesta.status === 401 || respuesta.status === 403) {
          mensajePorDefecto = 'Contraseña de administrador incorrecta.';
        } else if (respuesta.status === 404) {
          mensajePorDefecto = 'El producto no existe o ya fue eliminado.';
        } else if (respuesta.status === 409 || respuesta.status === 400) {
          mensajePorDefecto =
            'El producto tiene precios asociados y no puede eliminarse.';
        } else if (respuesta.status === 500) {
          mensajePorDefecto =
            datos.mensaje ||
            'Error en el servidor (verificá si la contraseña está configurada).';
        }

        throw new Error(datos.mensaje || mensajePorDefecto);
      }

      setModalEliminarVisible(false);
      setContrasenaEliminar('');

      mostrarMensaje(
        'Producto eliminado',
        datos.mensaje || 'El producto se eliminó correctamente.',
        () => router.back()
      );
    } catch (error) {
      const mensajeError =
        error instanceof Error
          ? error.message
          : 'Error al eliminar el producto.';

      mostrarMensaje('No se pudo eliminar', mensajeError);
    } finally {
      setEliminando(false);
    }
  };

  // Estado: Carga inicial del producto
  if (cargandoProducto && !producto) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="dark-content" />
        <ActivityIndicator size="large" color={COLORS.orange} />
        <Text style={styles.loadingText}>Cargando producto...</Text>
      </View>
    );
  }

  // Estado: Error al cargar el producto
  if (!producto || errorProducto) {
    return (
      <View style={styles.errorContainer}>
        <StatusBar barStyle="dark-content" />

        <Text style={styles.errorIcon}>📦</Text>

        <Text style={styles.errorTitle}>No se pudo cargar el producto</Text>

        <Text style={styles.errorDescription}>
          {errorProducto || 'Verificá tu conexión e intentá nuevamente.'}
        </Text>

        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Volver</Text>
        </Pressable>
      </View>
    );
  }

  const uriImagen = producto.url_imagen
    ? producto.url_imagen.startsWith('http')
      ? producto.url_imagen
      : `${API_URL}${producto.url_imagen}`
    : null;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ENCABEZADO SUPERIOR */}
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            disabled={eliminando}
            style={styles.backHitbox}
          >
            <Text style={styles.backText}>‹ Volver</Text>
          </Pressable>

          <Text style={styles.headerTitle}>Detalle del producto</Text>

          <View style={styles.headerSpacer} />
        </View>

        {/* SECCIÓN 1: FICHA DEL PRODUCTO (DISTRIBUCIÓN HORIZONTAL) */}
        <View style={styles.productCard}>
          <View style={styles.mediaColumn}>
            {uriImagen ? (
              <Image
                source={{ uri: uriImagen }}
                style={styles.productImage}
                resizeMode="contain"
              />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Text style={styles.placeholderIcon}>📦</Text>
                <Text style={styles.placeholderText}>Sin fotografía</Text>
              </View>
            )}
          </View>

          <View style={styles.infoColumn}>
            <Text style={styles.productName}>{producto.descripcion}</Text>

            <View style={styles.barcodeContainer}>
              <Text style={styles.barcodeLabel}>CÓDIGO DE BARRAS</Text>
              <Text style={styles.barcode} selectable>
                {producto.id_producto}
              </Text>
            </View>

            <View style={styles.actionsColumn}>
              <Pressable
                style={[
                  styles.editButton,
                  eliminando && styles.buttonDisabled,
                ]}
                disabled={eliminando}
                onPress={() =>
                  router.push({
                    pathname: '/edit-product',
                    params: { codigo: producto.id_producto },
                  })
                }
              >
                <Text style={styles.editButtonText}>✎ Editar producto</Text>
              </Pressable>

              <Pressable
                style={[
                  styles.deleteButton,
                  eliminando && styles.buttonDisabled,
                ]}
                onPress={abrirModalEliminar}
                disabled={eliminando}
              >
                <Text style={styles.deleteButtonText}>
                  {eliminando ? 'Eliminando...' : '🗑 Eliminar producto'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* SECCIÓN 2: CARGAR PRECIO */}
        <Pressable
          style={[
            styles.addPriceButton,
            eliminando && styles.buttonDisabled,
          ]}
          disabled={eliminando}
          onPress={() =>
            router.push({
              pathname: '/register-promotion',
              params: {
                codigo: producto.id_producto,
                descripcion: producto.descripcion,
              },
            })
          }
        >
          <Text style={styles.addPriceIcon}>＋</Text>
          <Text style={styles.addPriceText}>Cargar precio</Text>
        </Pressable>

        {/* SECCIÓN 3: MEJORES PRECIOS */}
        <View style={styles.pricesSection}>
          <Text style={styles.sectionTitle}>Mejores precios</Text>
          <Text style={styles.sectionSubtitle}>
            Compará dónde te conviene comprar
          </Text>

          {cargandoPrecios && promociones.length === 0 ? (
            <View style={styles.stateCard}>
              <ActivityIndicator size="small" color={COLORS.orange} />
              <Text style={styles.stateText}>
                Consultando mejores precios...
              </Text>
            </View>
          ) : errorPrecios ? (
            <View style={styles.stateCard}>
              <Text style={styles.stateIcon}>⚠️</Text>
              <Text style={styles.stateTitle}>
                No se pudieron cargar los precios
              </Text>
              <Text style={styles.stateText}>{errorPrecios}</Text>
              <Pressable
                style={styles.retryButton}
                onPress={reintentarPrecios}
                disabled={cargandoPrecios}
              >
                <Text style={styles.retryButtonText}>Reintentar</Text>
              </Pressable>
            </View>
          ) : promociones.length === 0 ? (
            <View style={styles.stateCard}>
              <Text style={styles.stateIcon}>🏷️</Text>
              <Text style={styles.stateTitle}>
                Todavía no hay precios cargados
              </Text>
              <Text style={styles.stateText}>
                Sé el primero en compartir un precio para este producto y ayudá
                a comparar en distintos mayoristas.
              </Text>
            </View>
          ) : (
            <View style={styles.priceList}>
              {promociones.map((promo, index) => {
                const keyItem = `${promo.id_sucursal}-${promo.nro_promocion}-${index}`;

                return (
                  <View key={keyItem} style={styles.priceCard}>
                    {/* Renglón 1: Izquierda sucursal + domicilio, derecha precio unitario */}
                    <View style={styles.mainRow}>
                      <View style={styles.storeInfoLeft}>
                        <Text style={styles.storeName}>
                          {promo.nombre_sucursal}
                        </Text>
                        <Text style={styles.storeAddress}>
                          {promo.domicilio}
                        </Text>
                      </View>

                      <View style={styles.unitPriceRight}>
                        <Text style={styles.unitPriceLabel}>PRECIO UNIT.</Text>
                        <Text style={styles.unitPriceValue}>
                          {formatearPesosAR(promo.precio_unitario)}
                        </Text>
                      </View>
                    </View>

                    {/* Renglón 2: Cantidad de unidades, precio total y fecha */}
                    <View style={styles.priceMetricsRow}>
                      <Text style={styles.metricText}>
                        Cantidad:{' '}
                        <Text style={styles.metricBold}>
                          {promo.cantidad}{' '}
                          {promo.cantidad === 1 ? 'unidad' : 'unidades'}
                        </Text>
                      </Text>

                      <Text style={styles.metricText}>
                        Total:{' '}
                        <Text style={styles.metricBold}>
                          {formatearPesosAR(promo.precio_total)}
                        </Text>
                      </Text>

                      <Text style={styles.dateText}>
                        {formatearFechaAR(promo.fecha_alta)}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* MODAL DE CONFIRMACIÓN Y CONTRASEÑA PARA ELIMINAR */}
      <Modal
        visible={modalEliminarVisible}
        transparent
        animationType="fade"
        onRequestClose={cerrarModalEliminar}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Eliminar producto</Text>

            <Text style={styles.modalWarning}>
              ¿Estás seguro de que deseás eliminar &ldquo;{producto.descripcion}
              &rdquo; ({producto.id_producto})? Esta acción no se puede
              deshacer.
            </Text>

            <TextInput
              style={styles.passwordInput}
              placeholder="Contraseña de administrador"
              placeholderTextColor="#A99B91"
              secureTextEntry
              value={contrasenaEliminar}
              onChangeText={setContrasenaEliminar}
              editable={!eliminando}
              autoCapitalize="none"
            />

            <View style={styles.modalActions}>
              <Pressable
                style={[
                  styles.modalCancelBtn,
                  eliminando && styles.buttonDisabled,
                ]}
                onPress={cerrarModalEliminar}
                disabled={eliminando}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </Pressable>

              <Pressable
                style={[
                  styles.modalConfirmBtn,
                  eliminando && styles.buttonDisabled,
                ]}
                onPress={confirmarYEliminarProducto}
                disabled={eliminando}
              >
                <Text style={styles.modalConfirmText}>
                  {eliminando ? 'Eliminando...' : 'Confirmar'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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

  // SECCIÓN 1: FICHA HORIZONTAL
  productCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.cardBg,
    borderRadius: 18,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    gap: 14,
  },

  mediaColumn: {
    width: 112,
    flexShrink: 0,
  },

  productImage: {
    width: 112,
    height: 128,
    borderRadius: 12,
    backgroundColor: COLORS.orangeLight,
  },

  imagePlaceholder: {
    width: 112,
    height: 128,
    backgroundColor: COLORS.orangeLight,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },

  placeholderIcon: {
    fontSize: 34,
  },

  placeholderText: {
    color: '#A18E80',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 6,
    textAlign: 'center',
  },

  infoColumn: {
    flex: 1,
    minWidth: 0,
  },

  productName: {
    color: COLORS.textPrimary,
    fontSize: 17,
    fontWeight: 'bold',
    lineHeight: 22,
  },

  barcodeContainer: {
    backgroundColor: '#FFF9F5',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginTop: 10,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },

  barcodeLabel: {
    color: '#A18E80',
    fontSize: 9.5,
    fontWeight: 'bold',
    letterSpacing: 0.8,
  },

  barcode: {
    color: COLORS.textSecondary,
    fontSize: 13.5,
    fontWeight: '600',
    marginTop: 2,
    letterSpacing: 0.6,
  },

  actionsColumn: {
    marginTop: 12,
    gap: 8,
  },

  editButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 9,
    backgroundColor: COLORS.orangeLight,
    alignItems: 'center',
  },

  editButtonText: {
    color: COLORS.orange,
    fontWeight: 'bold',
    fontSize: 13,
  },

  deleteButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 9,
    backgroundColor: COLORS.dangerBg,
    borderWidth: 1,
    borderColor: COLORS.danger,
    alignItems: 'center',
  },

  deleteButtonText: {
    color: COLORS.danger,
    fontWeight: 'bold',
    fontSize: 13,
  },

  buttonDisabled: {
    opacity: 0.55,
  },

  // SECCIÓN 2: BOTÓN CARGAR PRECIO
  addPriceButton: {
    backgroundColor: COLORS.orange,
    borderRadius: 13,
    paddingVertical: 15,
    paddingHorizontal: 18,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },

  addPriceIcon: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginRight: 8,
    lineHeight: 24,
  },

  addPriceText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  // SECCIÓN 3: MEJORES PRECIOS
  pricesSection: {
    flex: 1,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },

  sectionSubtitle: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    marginTop: 3,
    marginBottom: 14,
  },

  priceList: {
    gap: 10,
  },

  priceCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 15,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },

  mainRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },

  storeInfoLeft: {
    flex: 1,
    minWidth: 0,
  },

  storeName: {
    color: COLORS.textPrimary,
    fontSize: 15.5,
    fontWeight: 'bold',
  },

  storeAddress: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },

  unitPriceRight: {
    alignItems: 'flex-end',
    flexShrink: 0,
  },

  unitPriceLabel: {
    color: COLORS.orangeDarkText,
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },

  unitPriceValue: {
    color: COLORS.orange,
    fontSize: 21,
    fontWeight: '800',
    marginTop: 1,
  },

  priceMetricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSoft,
  },

  metricText: {
    color: COLORS.textSecondary,
    fontSize: 12.5,
  },

  metricBold: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },

  dateText: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },

  // ESTADOS DE PRECIOS
  stateCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 16,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },

  stateIcon: {
    fontSize: 34,
    marginBottom: 8,
  },

  stateTitle: {
    color: COLORS.textPrimary,
    fontSize: 15.5,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 4,
  },

  stateText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 4,
  },

  retryButton: {
    marginTop: 14,
    backgroundColor: COLORS.orange,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },

  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13.5,
  },

  // MODAL DE ELIMINACIÓN
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },

  modalCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 16,
    padding: 20,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.danger,
    marginBottom: 10,
  },

  modalWarning: {
    fontSize: 14,
    color: COLORS.textPrimary,
    lineHeight: 20,
    marginBottom: 14,
  },

  passwordInput: {
    borderWidth: 1,
    borderColor: COLORS.borderInput,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
    color: COLORS.textPrimary,
    marginBottom: 16,
  },

  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },

  modalCancelBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: COLORS.cancelBg,
  },

  modalCancelText: {
    color: COLORS.textPrimary,
    fontWeight: '600',
  },

  modalConfirmBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: COLORS.danger,
  },

  modalConfirmText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  // ESTADOS GENERALES DE PANTALLA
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

  errorContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },

  errorIcon: {
    fontSize: 50,
    marginBottom: 15,
  },

  errorTitle: {
    color: COLORS.textPrimary,
    fontSize: 19,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  errorDescription: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
  },

  backButton: {
    backgroundColor: COLORS.orange,
    paddingHorizontal: 35,
    paddingVertical: 13,
    borderRadius: 10,
    marginTop: 22,
  },

  backButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  bottomSpacer: {
    height: 28,
  },
});

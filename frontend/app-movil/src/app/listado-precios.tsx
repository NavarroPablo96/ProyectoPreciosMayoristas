import React, { useState, useEffect, useMemo, useCallback, useRef , type ComponentRef} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
  StatusBar,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { API_URL } from '../config/api';

const ORANGE = '#E87522';
const BG_CREAM = '#FFF8F2';
const TEXT_DARK = '#29221D';
const TEXT_MUTED = '#76685E';
const GREEN_BG = '#E8F7EE';
const GREEN_TEXT = '#157F3D';
const GREEN_BORDER = '#B7E4C7';

const LIMITE_POR_PAGINA = 50;
const ENDPOINT_PROMOCIONES = `${API_URL}/promociones`;



type ModalidadCarga = 'unitario' | 'pack';
type TipoPrecio = 'normal' | 'promocion';

interface Sucursal {
  id_sucursal: number;
  nombre: string;
}

interface ProductoPrecio {
  id_producto: string;
  descripcion: string;
  mejor_precio: number | null;
  precios: Record<string, number>;
}

interface PaginacionInfo {
  totalProductos: number;
  paginaActual: number;
  limite: number;
  totalPaginas: number;
  hayMas: boolean;
  offset?: number;
}

interface ListadoPreciosResponse {
  sucursales: Sucursal[];
  productos: ProductoPrecio[];
  paginacion?: PaginacionInfo;
}

interface CeldaSeleccionada {
  producto: ProductoPrecio;
  sucursal: Sucursal;
  precioActual: number | null;
}

function parsearNumeroDecimal(texto: string): number {
  const limpio = texto.trim().replace(/\s+/g, '');
  if (!limpio) return NaN;

  if (limpio.includes(',') && limpio.includes('.')) {
    const sinMiles = limpio.replace(/\./g, '').replace(',', '.');
    return Number(sinMiles);
  }
  if (limpio.includes(',')) {
    return Number(limpio.replace(',', '.'));
  }
  return Number(limpio);
}

function formatearNumeroInput(valor: number): string {
  if (Number.isInteger(valor)) {
    return String(valor);
  }
  return String(Number(valor.toFixed(2))).replace('.', ',');
}

export default function ListadoPreciosScreen() {
  const [sucursales, setSucursales] = useState<Sucursal[]>([]);
  const [productos, setProductos] = useState<ProductoPrecio[]>([]);
  const [sucursalesSeleccionadas, setSucursalesSeleccionadas] = useState<number[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [terminoActivo, setTerminoActivo] = useState('');
  const [paginaActual, setPaginaActual] = useState(1);
  const [paginacion, setPaginacion] = useState<PaginacionInfo>({
    totalProductos: 0,
    paginaActual: 1,
    limite: LIMITE_POR_PAGINA,
    totalPaginas: 1,
    hayMas: false,
  });

  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState('');
  const inicializadoRef = useRef(false);
  const scrollPrincipalRef = useRef<ComponentRef<typeof ScrollView> | null>(null);

  // Estado del Bottom Sheet de carga / edición
  const [celdaActiva, setCeldaActiva] = useState<CeldaSeleccionada | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalidad, setModalidad] = useState<ModalidadCarga>('unitario');
  const [tipoPrecio, setTipoPrecio] = useState<TipoPrecio>('normal');
  const [precioUnitarioInput, setPrecioUnitarioInput] = useState('');
  const [cantidadInput, setCantidadInput] = useState('');
  const [precioTotalInput, setPrecioTotalInput] = useState('');
  const [errorFormulario, setErrorFormulario] = useState('');
  const [guardando, setGuardando] = useState(false);


  const formatearPrecio = (valor: number | null | undefined): string => {
    if (valor === null || valor === undefined || Number.isNaN(Number(valor))) {
      return '—';
    }

    const numero = Number(valor);
    const partes = numero.toFixed(2).split('.');
    const enteroFormateado = partes[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return `$ ${enteroFormateado},${partes[1]}`;
  };

  const esMiSucursal = (nombre: string): boolean => {
    const normalizado = nombre.trim().toLowerCase().replace(/\s+/g, '');
    return normalizado === 'micursal' || normalizado === 'misucursal';
  };

  // Debounce de búsqueda para consultar al backend sin disparar en cada tecla
  useEffect(() => {
    const timer = setTimeout(() => {
      const limpio = busqueda.trim();
      setTerminoActivo(limpio);
      setPaginaActual(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [busqueda]);

  const cargarListado = useCallback(
    async (
      paginaObjetivo: number,
      terminoBusqueda: string,
      esRefresh = false
    ) => {
      try {
        if (esRefresh) {
          setRefrescando(true);
        } else {
          setCargando(true);
        }
        setError('');

        const params = new URLSearchParams({
          pagina: String(paginaObjetivo),
          limite: String(LIMITE_POR_PAGINA),
        });

        if (terminoBusqueda.trim().length > 0) {
          params.append('termino', terminoBusqueda.trim());
        }

        const respuesta = await fetch(
          `${API_URL}/listado-precios?${params.toString()}`,
          {
            headers: {
              'ngrok-skip-browser-warning': 'true',
            },
          }
        );

        if (!respuesta.ok) {
          throw new Error(
            `Error HTTP ${respuesta.status}: No se pudo obtener el listado.`
          );
        }

        const datos: ListadoPreciosResponse = await respuesta.json();

        const sucursalesRecibidas = Array.isArray(datos.sucursales)
          ? datos.sucursales
          : [];
        const productosRecibidos = Array.isArray(datos.productos)
          ? datos.productos
          : [];

        setSucursales(sucursalesRecibidas);
        setProductos(productosRecibidos);

        if (datos.paginacion) {
          setPaginacion(datos.paginacion);
          if (datos.paginacion.paginaActual !== paginaObjetivo) {
            setPaginaActual(datos.paginacion.paginaActual);
          }
        } else {
          setPaginacion({
            totalProductos: productosRecibidos.length,
            paginaActual: paginaObjetivo,
            limite: LIMITE_POR_PAGINA,
            totalPaginas: 1,
            hayMas: false,
          });
        }

        if (!inicializadoRef.current) {
          const miSucursal = sucursalesRecibidas.find((s) =>
            esMiSucursal(s.nombre)
          );
          if (miSucursal) {
            setSucursalesSeleccionadas([miSucursal.id_sucursal]);
          } else {
            setSucursalesSeleccionadas([]);
          }
          inicializadoRef.current = true;
        } else {
          const idsValidos = new Set(
            sucursalesRecibidas.map((s) => s.id_sucursal)
          );
          setSucursalesSeleccionadas((prev) =>
            prev.filter((id) => idsValidos.has(id))
          );
        }
      } catch (err) {
        console.error('Error al cargar listado de precios:', err);
        setError(
          'No se pudo cargar el listado de precios. Verificá tu conexión e intentá nuevamente.'
        );
      } finally {
        setCargando(false);
        setRefrescando(false);
      }
    },
    []
  );

  useEffect(() => {
    cargarListado(paginaActual, terminoActivo, false);
  }, [paginaActual, terminoActivo, cargarListado]);

  const irAPagina = (nuevaPagina: number) => {
    if (cargando || refrescando) return;
    if (nuevaPagina < 1 || nuevaPagina > paginacion.totalPaginas) return;
    setPaginaActual(nuevaPagina);
    scrollPrincipalRef.current?.scrollTo({ y: 0, animated: true });
  };

  const toggleSucursal = (idSucursal: number) => {
    setSucursalesSeleccionadas((prev) =>
      prev.includes(idSucursal)
        ? prev.filter((id) => id !== idSucursal)
        : [...prev, idSucursal]
    );
  };

  const sucursalesActivas = useMemo(() => {
    return sucursales.filter((s) =>
      sucursalesSeleccionadas.includes(s.id_sucursal)
    );
  }, [sucursales, sucursalesSeleccionadas]);

  const calcularMejorPrecioGlobal = (producto: ProductoPrecio): number | null => {
    if (
      producto.mejor_precio !== null &&
      producto.mejor_precio !== undefined &&
      !Number.isNaN(Number(producto.mejor_precio))
    ) {
      return Number(producto.mejor_precio);
    }

    if (!producto.precios) return null;
    const valores = Object.values(producto.precios).filter(
      (val) => typeof val === 'number' && !Number.isNaN(val)
    );
    if (valores.length === 0) return null;
    return Math.min(...valores);
  };

  const abrirModalCelda = (
    producto: ProductoPrecio,
    sucursal: Sucursal,
    precioActual: number | null
  ) => {
    setCeldaActiva({ producto, sucursal, precioActual });
    setModalidad('unitario');
    setTipoPrecio('normal');
    setErrorFormulario('');

    if (precioActual !== null && !Number.isNaN(precioActual)) {
      setPrecioUnitarioInput(formatearNumeroInput(precioActual));
      setCantidadInput('');
      setPrecioTotalInput('');
    } else {
      setPrecioUnitarioInput('');
      setCantidadInput('');
      setPrecioTotalInput('');
    }

    setModalVisible(true);
  };

  const cerrarModal = () => {
    if (guardando) return;
    setModalVisible(false);
    setErrorFormulario('');
    setCeldaActiva(null);
  };

  const precioUnitarioCalculado = useMemo((): number | null => {
    if (modalidad === 'unitario') {
      const unitario = parsearNumeroDecimal(precioUnitarioInput);
      if (Number.isNaN(unitario) || unitario <= 0) return null;
      return unitario;
    }

    const cantidad = parsearNumeroDecimal(cantidadInput);
    const total = parsearNumeroDecimal(precioTotalInput);
    if (
      Number.isNaN(cantidad) ||
      cantidad <= 0 ||
      Number.isNaN(total) ||
      total <= 0
    ) {
      return null;
    }

    return total / cantidad;
  }, [modalidad, precioUnitarioInput, cantidadInput, precioTotalInput]);

  const obtenerPayloadGuardado = (): {
    cantidad: number;
    precio_total: number;
    errorMsg?: string;
  } => {
    if (modalidad === 'unitario') {
      const unitario = parsearNumeroDecimal(precioUnitarioInput);
      if (Number.isNaN(unitario) || unitario <= 0) {
        return {
          cantidad: 0,
          precio_total: 0,
          errorMsg: 'Ingresá un precio unitario mayor que cero.',
        };
      }
      return {
        cantidad: 1,
        precio_total: Number(unitario.toFixed(2)),
      };
    }

    const cantidad = parsearNumeroDecimal(cantidadInput);
    const total = parsearNumeroDecimal(precioTotalInput);

    if (Number.isNaN(cantidad) || cantidad <= 0) {
      return {
        cantidad: 0,
        precio_total: 0,
        errorMsg: 'La cantidad debe ser mayor que cero.',
      };
    }

    if (Number.isNaN(total) || total <= 0) {
      return {
        cantidad: 0,
        precio_total: 0,
        errorMsg: 'El precio total debe ser mayor que cero.',
      };
    }

    return {
      cantidad,
      precio_total: Number(total.toFixed(2)),
    };
  };

  const guardarPrecio = async () => {
    if (guardando || !celdaActiva) return;

    const validacion = obtenerPayloadGuardado();
    if (validacion.errorMsg) {
      setErrorFormulario(validacion.errorMsg);
      return;
    }

    try {
      setGuardando(true);
      setErrorFormulario('');

      const bodyPayload = {
        id_sucursal: celdaActiva.sucursal.id_sucursal,
        id_producto: celdaActiva.producto.id_producto,
        cantidad: validacion.cantidad,
        precio_total: validacion.precio_total,
      };

      const respuesta = await fetch(ENDPOINT_PROMOCIONES, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify(bodyPayload),
      });

      if (!respuesta.ok) {
        let mensajeServidor = `Error HTTP ${respuesta.status} al guardar el precio.`;
        try {
          const errorJson = await respuesta.json();
          if (errorJson?.mensaje || errorJson?.error || errorJson?.message) {
            mensajeServidor =
              errorJson.mensaje || errorJson.error || errorJson.message;
          }
        } catch {
          // Si la respuesta no es JSON, mantener mensaje por defecto
        }
        throw new Error(mensajeServidor);
      }

      setModalVisible(false);
      setCeldaActiva(null);
      await cargarListado(paginaActual, terminoActivo, true);
    } catch (err) {
      console.error('Error al guardar precio:', err);
      setErrorFormulario(
        err instanceof Error
          ? err.message
          : 'No se pudo guardar el precio. Intentá nuevamente.'
      );
    } finally {
      setGuardando(false);
    }
  };

  const inicioRango =
    paginacion.totalProductos === 0
      ? 0
      : (paginacion.paginaActual - 1) * paginacion.limite + 1;
  const finRango = Math.min(
    paginacion.paginaActual * paginacion.limite,
    paginacion.totalProductos
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        ref={scrollPrincipalRef}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refrescando}
            onRefresh={() => cargarListado(paginaActual, terminoActivo, true)}
            colors={[ORANGE]}
            tintColor={ORANGE}
          />
        }
        contentContainerStyle={styles.scrollContent}
      >
        {/* ENCABEZADO */}
        <View style={styles.header}>
          <View style={styles.headerTextContainer}>
            <Text style={styles.title}>Listado de precios</Text>
            <Text style={styles.subtitle}>
              Tocá cualquier celda de sucursal para cargar o editar.
            </Text>
          </View>
          <Text style={styles.headerIcon}>▤</Text>
        </View>

        {/* BUSCADOR */}
        <View style={styles.searchCard}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por descripción o código de barras..."
            placeholderTextColor="#9A8E85"
            value={busqueda}
            onChangeText={setBusqueda}
            autoCorrect={false}
            autoCapitalize="none"
          />
          {busqueda.length > 0 && (
            <TouchableOpacity
              onPress={() => {
                setBusqueda('');
                setTerminoActivo('');
                setPaginaActual(1);
              }}
              style={styles.clearButton}
            >
              <Text style={styles.clearButtonText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* SELECTOR INTERACTIVO DE SUCURSALES */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>¿Qué precios querés ver?</Text>
          <Text style={styles.sectionHint}>
            Marcá las sucursales que querés comparar en la tabla.
          </Text>

          <View style={styles.checkboxGrid}>
            {/* OPCIÓN FIJA: MEJOR PRECIO */}
            <View style={[styles.checkboxItem, styles.checkboxItemFixed]}>
              <View style={[styles.checkboxBox, styles.checkboxBoxFixed]}>
                <Text style={styles.checkboxCheck}>✓</Text>
              </View>
              <Text style={styles.checkboxLabelFixed}>Mejor precio</Text>
            </View>

            {/* SUCURSALES DINÁMICAS */}
            {sucursales.map((sucursal) => {
              const marcada = sucursalesSeleccionadas.includes(
                sucursal.id_sucursal
              );
              return (
                <TouchableOpacity
                  key={sucursal.id_sucursal}
                  style={[
                    styles.checkboxItem,
                    marcada && styles.checkboxItemActive,
                  ]}
                  activeOpacity={0.75}
                  onPress={() => toggleSucursal(sucursal.id_sucursal)}
                >
                  <View
                    style={[
                      styles.checkboxBox,
                      marcada && styles.checkboxBoxActive,
                    ]}
                  >
                    {marcada && <Text style={styles.checkboxCheck}>✓</Text>}
                  </View>
                  <Text
                    style={[
                      styles.checkboxLabel,
                      marcada && styles.checkboxLabelActive,
                    ]}
                  >
                    {sucursal.nombre}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* ESTADOS DE CARGA, ERROR O TABLA */}
        {cargando ? (
          <View style={styles.stateCard}>
            <ActivityIndicator size="large" color={ORANGE} />
            <Text style={styles.stateTitle}>Cargando precios...</Text>
            <Text style={styles.stateSubtitle}>
              Obteniendo productos y sucursales disponibles.
            </Text>
          </View>
        ) : error ? (
          <View style={styles.stateCard}>
            <Text style={styles.errorIcon}>⚠️</Text>
            <Text style={styles.stateTitle}>Ocurrió un problema</Text>
            <Text style={styles.stateSubtitle}>{error}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => cargarListado(paginaActual, terminoActivo, false)}
            >
              <Text style={styles.retryButtonText}>Volver a intentar</Text>
            </TouchableOpacity>
          </View>
        ) : productos.length === 0 ? (
          <View style={styles.stateCard}>
            <Text style={styles.emptyIcon}>📦</Text>
            <Text style={styles.stateTitle}>No se encontraron productos</Text>
            <Text style={styles.stateSubtitle}>
              {terminoActivo.length > 0
                ? 'Probá con otra descripción o código de barras.'
                : 'Todavía no hay productos cargados en el sistema.'}
            </Text>
            {terminoActivo.length > 0 ? (
              <TouchableOpacity
                style={styles.retryButton}
                onPress={() => {
                  setBusqueda('');
                  setTerminoActivo('');
                  setPaginaActual(1);
                }}
              >
                <Text style={styles.retryButtonText}>Limpiar búsqueda</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.retryButton}
                onPress={() => cargarListado(1, '', false)}
              >
                <Text style={styles.retryButtonText}>Actualizar</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <View style={styles.tableWrapper}>
            <View style={styles.tableTopBar}>
              <Text style={styles.resultsCount}>
                {inicioRango}–{finRango} de {paginacion.totalProductos}{' '}
                {paginacion.totalProductos === 1 ? 'producto' : 'productos'}
              </Text>
              <Text style={styles.scrollHint}>Deslizá hacia los lados →</Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={true}
              contentContainerStyle={styles.horizontalScrollContent}
            >
              <View style={styles.tableContainer}>
                {/* CABECERA DE LA TABLA */}
                <View style={styles.tableHeaderRow}>
                  <View style={[styles.headerCell, styles.colProducto]}>
                    <Text style={styles.headerCellText}>PRODUCTO</Text>
                  </View>

                  <View
                    style={[
                      styles.headerCell,
                      styles.colMejorPrecio,
                      styles.mejorPrecioHeader,
                    ]}
                  >
                    <Text style={styles.mejorPrecioHeaderText}>MEJOR PRECIO</Text>
                  </View>

                  {sucursalesActivas.map((sucursal) => (
                    <View
                      key={sucursal.id_sucursal}
                      style={[styles.headerCell, styles.colSucursal]}
                    >
                      <Text style={styles.headerCellText} numberOfLines={2}>
                        {sucursal.nombre.toUpperCase()}
                      </Text>
                    </View>
                  ))}
                </View>

                {/* FILAS DE PRODUCTOS (MÁXIMO 50 POR PÁGINA) */}
                {productos.map((producto, index) => {
                  const mejorPrecio = calcularMejorPrecioGlobal(producto);
                  const esPar = index % 2 === 1;

                  return (
                    <View
                      key={producto.id_producto}
                      style={[
                        styles.tableRow,
                        esPar ? styles.tableRowAlt : styles.tableRowNormal,
                      ]}
                    >
                      {/* COLUMNA PRODUCTO */}
                      <View style={[styles.cell, styles.colProducto]}>
                        <Text style={styles.productDescription}>
                          {producto.descripcion}
                        </Text>
                        <Text style={styles.productBarcode}>
                          {producto.id_producto}
                        </Text>
                      </View>

                      {/* COLUMNA MEJOR PRECIO (SIEMPRE VISIBLE Y GLOBAL) */}
                      <View
                        style={[
                          styles.cell,
                          styles.colMejorPrecio,
                          styles.mejorPrecioCell,
                        ]}
                      >
                        <Text style={styles.mejorPrecioText}>
                          {formatearPrecio(mejorPrecio)}
                        </Text>
                      </View>

                      {/* COLUMNAS DE SUCURSALES SELECCIONADAS (INTERACTIVAS) */}
                      {sucursalesActivas.map((sucursal) => {
                        const rawPrecio =
                          producto.precios?.[String(sucursal.id_sucursal)];
                        const tienePrecio =
                          rawPrecio !== undefined &&
                          rawPrecio !== null &&
                          !Number.isNaN(Number(rawPrecio));
                        const valorNumerico = tienePrecio
                          ? Number(rawPrecio)
                          : null;
                        const esElMejor =
                          valorNumerico !== null &&
                          mejorPrecio !== null &&
                          valorNumerico === mejorPrecio;

                        return (
                          <TouchableOpacity
                            key={sucursal.id_sucursal}
                            style={[
                              styles.cell,
                              styles.colSucursal,
                              styles.editableCell,
                            ]}
                            activeOpacity={0.7}
                            onPress={() =>
                              abrirModalCelda(producto, sucursal, valorNumerico)
                            }
                          >
                            <Text
                              style={[
                                styles.priceText,
                                !tienePrecio && styles.missingPriceText,
                                esElMejor && styles.matchingBestPriceText,
                              ]}
                            >
                              {valorNumerico !== null
                                ? formatearPrecio(valorNumerico)
                                : '—'}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  );
                })}
              </View>
            </ScrollView>

            {/* CONTROLES DE PAGINACIÓN (50 POR PÁGINA) */}
            {paginacion.totalPaginas > 1 && (
              <View style={styles.paginationBar}>
                <TouchableOpacity
                  style={[
                    styles.pageButton,
                    paginacion.paginaActual <= 1 && styles.pageButtonDisabled,
                  ]}
                  activeOpacity={0.75}
                  disabled={paginacion.paginaActual <= 1}
                  onPress={() => irAPagina(paginacion.paginaActual - 1)}
                >
                  <Text
                    style={[
                      styles.pageButtonText,
                      paginacion.paginaActual <= 1 &&
                        styles.pageButtonTextDisabled,
                    ]}
                  >
                    ‹ Anterior
                  </Text>
                </TouchableOpacity>

                <View style={styles.pageIndicator}>
                  <Text style={styles.pageIndicatorText}>
                    Página {paginacion.paginaActual} de {paginacion.totalPaginas}
                  </Text>
                </View>

                <TouchableOpacity
                  style={[
                    styles.pageButton,
                    !paginacion.hayMas && styles.pageButtonDisabled,
                  ]}
                  activeOpacity={0.75}
                  disabled={!paginacion.hayMas}
                  onPress={() => irAPagina(paginacion.paginaActual + 1)}
                >
                  <Text
                    style={[
                      styles.pageButtonText,
                      !paginacion.hayMas && styles.pageButtonTextDisabled,
                    ]}
                  >
                    Siguiente ›
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* BOTTOM SHEET PARA CARGAR / EDITAR PRECIO */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={cerrarModal}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.bottomSheet}>
            <View style={styles.sheetHandle} />

            <Text style={styles.modalTitle}>
              {celdaActiva?.precioActual !== null &&
              celdaActiva?.precioActual !== undefined
                ? 'Modificar precio'
                : 'Cargar precio'}
            </Text>

            {celdaActiva && (
              <View style={styles.contextBox}>
                <View style={styles.contextRow}>
                  <Text style={styles.contextLabel}>Producto:</Text>
                  <Text style={styles.contextValue}>
                    {celdaActiva.producto.descripcion}
                  </Text>
                </View>
                <View style={styles.contextRow}>
                  <Text style={styles.contextLabel}>Sucursal:</Text>
                  <Text style={styles.contextValue}>
                    {celdaActiva.sucursal.nombre}
                  </Text>
                </View>
              </View>
            )}

            {/* TIPO DE PRECIO: NORMAL / PROMOCIÓN */}
            <Text style={styles.fieldLabel}>Tipo de registro</Text>
            <View style={styles.segmentedRow}>
              <TouchableOpacity
                style={[
                  styles.segmentButton,
                  tipoPrecio === 'normal' && styles.segmentButtonActive,
                ]}
                activeOpacity={0.8}
                onPress={() => {
                  setTipoPrecio('normal');
                  setErrorFormulario('');
                }}
                disabled={guardando}
              >
                <Text
                  style={[
                    styles.segmentText,
                    tipoPrecio === 'normal' && styles.segmentTextActive,
                  ]}
                >
                  Precio normal
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.segmentButton,
                  tipoPrecio === 'promocion' && styles.segmentButtonActive,
                ]}
                activeOpacity={0.8}
                onPress={() => {
                  setTipoPrecio('promocion');
                  setErrorFormulario('');
                }}
                disabled={guardando}
              >
                <Text
                  style={[
                    styles.segmentText,
                    tipoPrecio === 'promocion' && styles.segmentTextActive,
                  ]}
                >
                  Promoción
                </Text>
              </TouchableOpacity>
            </View>

            {/* MODALIDAD DE CARGA */}
            <Text style={styles.fieldLabel}>Modalidad de carga</Text>
            <View style={styles.segmentedRow}>
              <TouchableOpacity
                style={[
                  styles.segmentButton,
                  modalidad === 'unitario' && styles.segmentButtonActive,
                ]}
                activeOpacity={0.8}
                onPress={() => {
                  setModalidad('unitario');
                  setErrorFormulario('');
                }}
                disabled={guardando}
              >
                <Text
                  style={[
                    styles.segmentText,
                    modalidad === 'unitario' && styles.segmentTextActive,
                  ]}
                >
                  Precio unitario
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.segmentButton,
                  modalidad === 'pack' && styles.segmentButtonActive,
                ]}
                activeOpacity={0.8}
                onPress={() => {
                  setModalidad('pack');
                  setErrorFormulario('');
                }}
                disabled={guardando}
              >
                <Text
                  style={[
                    styles.segmentText,
                    modalidad === 'pack' && styles.segmentTextActive,
                  ]}
                >
                  Cantidad + total
                </Text>
              </TouchableOpacity>
            </View>

            {/* CAMPOS SEGÚN MODALIDAD */}
            {modalidad === 'unitario' ? (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Precio unitario ($)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ej: 1500"
                  placeholderTextColor="#9A8E85"
                  keyboardType="decimal-pad"
                  value={precioUnitarioInput}
                  onChangeText={(txt) => {
                    setPrecioUnitarioInput(txt);
                    if (errorFormulario) setErrorFormulario('');
                  }}
                  editable={!guardando}
                />
              </View>
            ) : (
              <>
                <View style={styles.rowInputs}>
                  <View style={[styles.inputGroup, styles.halfInput]}>
                    <Text style={styles.inputLabel}>Cantidad</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Ej: 6"
                      placeholderTextColor="#9A8E85"
                      keyboardType="decimal-pad"
                      value={cantidadInput}
                      onChangeText={(txt) => {
                        setCantidadInput(txt);
                        if (errorFormulario) setErrorFormulario('');
                      }}
                      editable={!guardando}
                    />
                  </View>

                  <View style={[styles.inputGroup, styles.halfInput]}>
                    <Text style={styles.inputLabel}>Precio total ($)</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Ej: 9000"
                      placeholderTextColor="#9A8E85"
                      keyboardType="decimal-pad"
                      value={precioTotalInput}
                      onChangeText={(txt) => {
                        setPrecioTotalInput(txt);
                        if (errorFormulario) setErrorFormulario('');
                      }}
                      editable={!guardando}
                    />
                  </View>
                </View>

                <View style={styles.calculatedBox}>
                  <Text style={styles.calculatedLabel}>
                    Precio unitario calculado
                  </Text>
                  <Text style={styles.calculatedValue}>
                    {formatearPrecio(precioUnitarioCalculado)}
                  </Text>
                </View>
              </>
            )}

            {errorFormulario ? (
              <Text style={styles.errorText}>{errorFormulario}</Text>
            ) : null}

            {/* BOTONES DE ACCIÓN */}
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={cerrarModal}
                disabled={guardando}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.saveButton,
                  guardando && styles.saveButtonDisabled,
                ]}
                onPress={guardarPrecio}
                disabled={guardando}
              >
                {guardando ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveButtonText}>Guardar</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG_CREAM,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 15,
    paddingBottom: 36,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  headerTextContainer: {
    flex: 1,
    paddingRight: 10,
  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: TEXT_DARK,
  },
  subtitle: {
    fontSize: 14,
    color: TEXT_MUTED,
    marginTop: 4,
  },
  headerIcon: {
    fontSize: 30,
    color: ORANGE,
  },
  searchCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EFE4DB',
  },
  searchIcon: {
    fontSize: 20,
    color: ORANGE,
    marginRight: 10,
    fontWeight: 'bold',
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: TEXT_DARK,
    paddingVertical: 4,
  },
  clearButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  clearButtonText: {
    fontSize: 14,
    color: TEXT_MUTED,
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: TEXT_DARK,
  },
  sectionHint: {
    fontSize: 12,
    color: TEXT_MUTED,
    marginTop: 4,
    marginBottom: 14,
  },
  checkboxGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  checkboxItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8F2',
    borderWidth: 1,
    borderColor: '#E6D8CE',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 11,
  },
  checkboxItemActive: {
    backgroundColor: '#FFF0E5',
    borderColor: ORANGE,
  },
  checkboxItemFixed: {
    backgroundColor: GREEN_BG,
    borderColor: GREEN_BORDER,
  },
  checkboxBox: {
    width: 19,
    height: 19,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#B8A99E',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  checkboxBoxActive: {
    backgroundColor: ORANGE,
    borderColor: ORANGE,
  },
  checkboxBoxFixed: {
    backgroundColor: GREEN_TEXT,
    borderColor: GREEN_TEXT,
  },
  checkboxCheck: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    fontSize: 13,
    color: TEXT_DARK,
    fontWeight: '500',
  },
  checkboxLabelActive: {
    color: '#A94D13',
    fontWeight: 'bold',
  },
  checkboxLabelFixed: {
    fontSize: 13,
    color: GREEN_TEXT,
    fontWeight: 'bold',
  },
  stateCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  errorIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  emptyIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  stateTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: TEXT_DARK,
    marginTop: 8,
    textAlign: 'center',
  },
  stateSubtitle: {
    fontSize: 13,
    color: TEXT_MUTED,
    marginTop: 6,
    textAlign: 'center',
    lineHeight: 19,
  },
  retryButton: {
    backgroundColor: ORANGE,
    paddingVertical: 11,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginTop: 16,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  tableWrapper: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#EFE4DB',
  },
  tableTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  resultsCount: {
    fontSize: 12,
    fontWeight: 'bold',
    color: TEXT_MUTED,
  },
  scrollHint: {
    fontSize: 11,
    color: ORANGE,
    fontWeight: '600',
  },
  horizontalScrollContent: {
    flexGrow: 1,
  },
  tableContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EAE0D7',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#29221D',
    alignItems: 'stretch',
  },
  headerCell: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    justifyContent: 'center',
    borderRightWidth: 1,
    borderRightColor: '#3E352E',
  },
  headerCellText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 0.4,
  },
  mejorPrecioHeader: {
    backgroundColor: '#1B5E36',
  },
  mejorPrecioHeaderText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 0.4,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderTopWidth: 1,
    borderTopColor: '#EFE6DF',
  },
  tableRowNormal: {
    backgroundColor: '#FFFFFF',
  },
  tableRowAlt: {
    backgroundColor: '#FCF8F5',
  },
  cell: {
    paddingVertical: 11,
    paddingHorizontal: 10,
    justifyContent: 'center',
    borderRightWidth: 1,
    borderRightColor: '#EFE6DF',
  },
  editableCell: {
    backgroundColor: 'transparent',
  },
  colProducto: {
    width: 215,
  },
  colMejorPrecio: {
    width: 130,
  },
  colSucursal: {
    width: 135,
  },
  productDescription: {
    fontSize: 13,
    fontWeight: 'bold',
    color: TEXT_DARK,
    lineHeight: 18,
  },
  productBarcode: {
    fontSize: 11,
    color: '#8C8178',
    marginTop: 3,
  },
  mejorPrecioCell: {
    backgroundColor: GREEN_BG,
  },
  mejorPrecioText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: GREEN_TEXT,
  },
  priceText: {
    fontSize: 13,
    color: TEXT_DARK,
    fontWeight: '500',
  },
  missingPriceText: {
    color: '#A59A92',
    fontWeight: 'normal',
  },
  matchingBestPriceText: {
    color: GREEN_TEXT,
    fontWeight: 'bold',
  },
  paginationBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#EFE4DB',
    gap: 8,
  },
  pageButton: {
    backgroundColor: '#FFF0E5',
    borderWidth: 1,
    borderColor: ORANGE,
    borderRadius: 10,
    paddingVertical: 9,
    paddingHorizontal: 14,
  },
  pageButtonDisabled: {
    backgroundColor: '#F7F2EE',
    borderColor: '#E6D8CE',
  },
  pageButtonText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#A94D13',
  },
  pageButtonTextDisabled: {
    color: '#B8A99E',
  },
  pageIndicator: {
    flex: 1,
    alignItems: 'center',
  },
  pageIndicatorText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: TEXT_DARK,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  bottomSheet: {
    backgroundColor: BG_CREAM,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
  },
  sheetHandle: {
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D6C7BC',
    alignSelf: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: TEXT_DARK,
    marginBottom: 12,
  },
  contextBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#EFE4DB',
  },
  contextRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  contextLabel: {
    fontSize: 13,
    fontWeight: 'bold',
    color: TEXT_MUTED,
    width: 78,
  },
  contextValue: {
    flex: 1,
    fontSize: 13,
    fontWeight: 'bold',
    color: TEXT_DARK,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: 'bold',
    color: TEXT_DARK,
    marginBottom: 8,
  },
  segmentedRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  segmentButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6D8CE',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  segmentButtonActive: {
    backgroundColor: '#FFF0E5',
    borderColor: ORANGE,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
    color: TEXT_MUTED,
  },
  segmentTextActive: {
    color: '#A94D13',
    fontWeight: 'bold',
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 10,
  },
  halfInput: {
    flex: 1,
  },
  inputGroup: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: TEXT_MUTED,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6D8CE',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
    color: TEXT_DARK,
  },
  calculatedBox: {
    backgroundColor: GREEN_BG,
    borderWidth: 1,
    borderColor: GREEN_BORDER,
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  calculatedLabel: {
    fontSize: 13,
    fontWeight: 'bold',
    color: GREEN_TEXT,
  },
  calculatedValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: GREEN_TEXT,
  },
  errorText: {
    color: '#B42318',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 12,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 6,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6D8CE',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: TEXT_MUTED,
  },
  saveButton: {
    flex: 1.4,
    backgroundColor: ORANGE,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.65,
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});
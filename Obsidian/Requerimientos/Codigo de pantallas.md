

# 1. `index.tsx` – Pantalla de inicio

Incluye:

- Selector de sucursal con una lista de ejemplo.
    
- Acceso para agregar una sucursal.
    
- Botón para escanear.
    
- Botón para buscar manualmente.
    
- Identificación visual de la sucursal seleccionada.

```tsx

import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  StatusBar,
} from "react-native";
import { useRouter } from "expo-router";

const SUCURSALES = [
  { id: 1, nombre: "Mayorista A", domicilio: "Av. Constitución 2500" },
  { id: 2, nombre: "Mayorista B", domicilio: "Av. Luro 1800" },
];

export default function HomeScreen() {
  const router = useRouter();

  const [sucursalSeleccionada, setSucursalSeleccionada] =
    useState<typeof SUCURSALES[0] | null>(null);

  const [modalVisible, setModalVisible] = useState(false);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF8F2" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ENCABEZADO */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>¡Bienvenido!</Text>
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
                onPress={() => setModalVisible(true)}
              >
                <Text style={styles.changeText}>Cambiar</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.branchButton}
              onPress={() => setModalVisible(true)}
            >
              <Text style={styles.branchButtonText}>
                Seleccionar sucursal
              </Text>
              <Text style={styles.arrow}>›</Text>
            </TouchableOpacity>
          )}

          <Text style={styles.branchHint}>
            Las promociones que cargues quedarán asociadas
            a esta sucursal.
          </Text>
        </View>

        {/* BUSCAR PRODUCTOS */}
        <Text style={styles.sectionTitle}>
          ¿Qué producto estás buscando?
        </Text>

        {/* ESCANEAR */}
        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => router.push("/scanner")}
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
          onPress={() => router.push("/search-product")}
        >
          <View style={styles.actionIcon}>
            <Text style={styles.iconText}>⌕</Text>
          </View>

          <View style={styles.actionInfo}>
            <Text style={styles.actionTitle}>
              Buscar producto
            </Text>
            <Text style={styles.actionDescription}>
              Buscá por nombre o código de barras.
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

            {SUCURSALES.map((sucursal) => (
              <TouchableOpacity
                key={sucursal.id}
                style={styles.modalBranch}
                onPress={() => {
                  setSucursalSeleccionada(sucursal);
                  setModalVisible(false);
                }}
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
            ))}

            <TouchableOpacity
              style={styles.addBranchButton}
              onPress={() => {
                setModalVisible(false);
                router.push("/register-branch");
              }}
            >
              <Text style={styles.addBranchText}>
                + Agregar nueva sucursal
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              style={styles.cancelButton}
            >
              <Text style={styles.cancelText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const ORANGE = "#E87522";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF8F2",
    paddingHorizontal: 20,
    paddingTop: 15,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },
  greeting: {
    fontSize: 27,
    fontWeight: "bold",
    color: "#29221D",
  },
  subtitle: {
    fontSize: 14,
    color: "#76685E",
    marginTop: 5,
  },
  headerIcon: {
    fontSize: 35,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#29221D",
    marginBottom: 15,
    marginTop: 15,
  },
  branchCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  branchButton: {
    backgroundColor: ORANGE,
    padding: 15,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  branchButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15,
  },
  selectedBranch: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
  },
  branchName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#29221D",
  },
  branchAddress: {
    color: "#76685E",
    fontSize: 13,
    marginTop: 4,
  },
  changeText: {
    color: ORANGE,
    fontWeight: "bold",
  },
  branchHint: {
    color: "#8C8178",
    fontSize: 12,
    marginTop: 12,
  },
  actionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  actionIcon: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: "#FFF0E5",
    justifyContent: "center",
    alignItems: "center",
  },
  iconText: {
    fontSize: 27,
    color: ORANGE,
    fontWeight: "bold",
  },
  actionInfo: {
    flex: 1,
    marginLeft: 14,
  },
  actionTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#29221D",
  },
  actionDescription: {
    color: "#76685E",
    fontSize: 12,
    marginTop: 4,
  },
  arrow: {
    color: ORANGE,
    fontSize: 27,
  },
  infoCard: {
    backgroundColor: "#FCE7D6",
    borderRadius: 15,
    padding: 17,
    marginTop: 15,
    marginBottom: 30,
  },
  infoTitle: {
    color: "#A94D13",
    fontWeight: "bold",
    fontSize: 15,
  },
  infoDescription: {
    color: "#79553E",
    fontSize: 13,
    marginTop: 7,
    lineHeight: 19,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#FFF8F2",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 22,
    paddingBottom: 35,
  },
  modalTitle: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#29221D",
    marginBottom: 18,
  },
  modalBranch: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  addBranchButton: {
    backgroundColor: ORANGE,
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  addBranchText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  cancelButton: {
    alignItems: "center",
    padding: 15,
  },
  cancelText: {
    color: "#76685E",
    fontWeight: "600",
  },
});
```

# 2. `product.tsx` – Detalle del producto

Incluye:
- Fotografía destacada
- Descripción y código de barras.
- Botón para editar.
- Botón naranja «Cargar precio».
- Lista de mejores precios unitarios.
- Identificación del mayorista más económico.
- Fecha de actualización de cada precio.

```tsx

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from "react-native";
import { useRouter } from "expo-router";

const PRODUCTO = {
  descripcion: "Granix Naturitos DDL",
  codigo: "7791078023376",
  peso: "90 g",
};

const PRECIOS = [
  {
    id: 1,
    sucursal: "Mayorista A",
    domicilio: "Av. Constitución 2500",
    cantidad: 6,
    precioTotal: 6000,
    precioUnitario: 1000,
    fecha: "Hoy",
  },
  {
    id: 2,
    sucursal: "Mayorista B",
    domicilio: "Av. Luro 1800",
    cantidad: 4,
    precioTotal: 4600,
    precioUnitario: 1150,
    fecha: "Hace 2 días",
  },
  {
    id: 3,
    sucursal: "Mayorista C",
    domicilio: "Av. Colón 3200",
    cantidad: 1,
    precioTotal: 1300,
    precioUnitario: 1300,
    fecha: "Hace 5 días",
  },
];

const ORANGE = "#E87522";

function formatoPrecio(valor: number) {
  return "$" + valor.toLocaleString("es-AR");
}

export default function ProductScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF8F2" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ENCABEZADO */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backButton}>‹ Volver</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Detalle del producto</Text>
          <View style={{ width: 50 }} />
        </View>

        {/* FICHA DEL PRODUCTO */}
        <View style={styles.productCard}>
          {/* 
            PENDIENTE:
            Reemplazar este espacio por la fotografía
            obtenida desde la base de datos.
          */}
          <View style={styles.imagePlaceholder}>
            <Text style={styles.imageIcon}>📦</Text>
            <Text style={styles.imageHint}>Fotografía del producto</Text>
          </View>

          <Text style={styles.productName}>
            {PRODUCTO.descripcion}
          </Text>

          <Text style={styles.productWeight}>
            {PRODUCTO.peso}
          </Text>

          <Text style={styles.barcode}>
            Código de barras: {PRODUCTO.codigo}
          </Text>

          <TouchableOpacity
            style={styles.editButton}
            onPress={() => router.push("/edit-product")}
          >
            <Text style={styles.editButtonText}>
              ✎ Editar producto
            </Text>
          </TouchableOpacity>
        </View>

        {/* CARGAR PRECIO */}
        <TouchableOpacity
          style={styles.addPriceButton}
          onPress={() => router.push("/register-promotion")}
        >
          <Text style={styles.addPriceIcon}>＋</Text>
          <Text style={styles.addPriceText}>Cargar precio</Text>
        </TouchableOpacity>

        {/* MEJORES PRECIOS */}
        <View style={styles.pricesHeader}>
          <Text style={styles.sectionTitle}>Mejores precios</Text>
          <Text style={styles.unitLabel}>Por unidad</Text>
        </View>

        <Text style={styles.sectionDescription}>
          Comparación entre las sucursales disponibles.
        </Text>

        {PRECIOS.map((item, index) => (
          <View key={item.id} style={styles.priceCard}>
            <View style={styles.priceTop}>
              <View style={{ flex: 1 }}>
                <Text style={styles.branchName}>
                  {item.sucursal}
                </Text>
                <Text style={styles.branchAddress}>
                  {item.domicilio}
                </Text>
              </View>

              {index === 0 && (
                <View style={styles.bestBadge}>
                  <Text style={styles.bestBadgeText}>
                    Más económico
                  </Text>
                </View>
              )}
            </View>

            <Text
              style={[
                styles.unitPrice,
                index === 0 && styles.bestPrice,
              ]}
            >
              {formatoPrecio(item.precioUnitario)}
            </Text>

            <Text style={styles.priceDetail}>
              {item.cantidad} unidades por{" "}
              {formatoPrecio(item.precioTotal)}
            </Text>

            <View style={styles.priceFooter}>
              <Text style={styles.updateDate}>
                Actualizado: {item.fecha}
              </Text>
              <Text style={styles.unitDescription}>
                Precio por unidad
              </Text>
            </View>
          </View>
        ))}

        {PRECIOS.length === 0 && (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>🏷️</Text>
            <Text style={styles.emptyTitle}>
              Todavía no hay precios
            </Text>
            <Text style={styles.emptyDescription}>
              Sé el primero en cargar una promoción
              para este producto.
            </Text>
          </View>
        )}

        <View style={{ height: 35 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF8F2",
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  backButton: {
    color: ORANGE,
    fontSize: 15,
    fontWeight: "600",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#29221D",
  },
  productCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
    alignItems: "center",
    marginBottom: 15,
  },
  imagePlaceholder: {
    width: "100%",
    height: 175,
    backgroundColor: "#FFF3E9",
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  imageIcon: {
    fontSize: 65,
  },
  imageHint: {
    color: "#A18E80",
    fontSize: 12,
    marginTop: 5,
  },
  productName: {
    color: "#29221D",
    fontSize: 21,
    fontWeight: "bold",
    textAlign: "center",
  },
  productWeight: {
    color: "#76685E",
    marginTop: 5,
    fontSize: 14,
  },
  barcode: {
    color: "#76685E",
    fontSize: 12,
    marginTop: 12,
  },
  editButton: {
    marginTop: 17,
    padding: 10,
  },
  editButtonText: {
    color: ORANGE,
    fontWeight: "bold",
    fontSize: 14,
  },
  addPriceButton: {
    backgroundColor: ORANGE,
    borderRadius: 13,
    padding: 17,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 27,
  },
  addPriceIcon: {
    color: "#FFFFFF",
    fontSize: 23,
    marginRight: 8,
  },
  addPriceText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
  },
  pricesHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#29221D",
  },
  unitLabel: {
    backgroundColor: "#E1F3E8",
    color: "#258653",
    overflow: "hidden",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    fontSize: 11,
    fontWeight: "bold",
  },
  sectionDescription: {
    color: "#76685E",
    fontSize: 13,
    marginTop: 5,
    marginBottom: 15,
  },
  priceCard: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 15,
    marginBottom: 12,
  },
  priceTop: {
    flexDirection: "row",
    alignItems: "center",
  },
  branchName: {
    fontSize: 15,
    color: "#29221D",
    fontWeight: "bold",
  },
  branchAddress: {
    fontSize: 12,
    color: "#76685E",
    marginTop: 4,
  },
  bestBadge: {
    backgroundColor: "#E1F3E8",
    padding: 7,
    borderRadius: 8,
  },
  bestBadgeText: {
    color: "#258653",
    fontSize: 10,
    fontWeight: "bold",
  },
  unitPrice: {
    color: "#29221D",
    fontSize: 27,
    fontWeight: "bold",
    marginTop: 15,
  },
  bestPrice: {
    color: "#258653",
  },
  priceDetail: {
    color: "#76685E",
    fontSize: 13,
    marginTop: 3,
  },
  priceFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#F0EBE6",
  },
  updateDate: {
    color: "#91847B",
    fontSize: 11,
  },
  unitDescription: {
    color: "#91847B",
    fontSize: 11,
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    padding: 25,
    alignItems: "center",
    borderRadius: 15,
  },
  emptyIcon: {
    fontSize: 35,
  },
  emptyTitle: {
    fontWeight: "bold",
    color: "#29221D",
    fontSize: 16,
    marginTop: 10,
  },
  emptyDescription: {
    color: "#76685E",
    textAlign: "center",
    fontSize: 13,
    marginTop: 7,
  },
});
```

# 3. `register-branch.tsx` – Alta de sucursal

Incluye:
- Nombre del mayorista.
- Domicilio.
- Teléfono.
- Horario de atención.
- Ubicación (latitud y longitud como campos pendientes de integración).
- Botón para guardar.


```tsx

import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";

const ORANGE = "#E87522";

export default function RegisterBranchScreen() {
  const router = useRouter();

  const [nombre, setNombre] = useState("");
  const [domicilio, setDomicilio] = useState("");
  const [telefono, setTelefono] = useState("");
  const [horario, setHorario] = useState("");

  // PENDIENTE:
  // Incorporar selección de ubicación mediante mapa o GPS.

  const guardarSucursal = () => {
    if (!nombre.trim() || !domicilio.trim()) {
      Alert.alert(
        "Datos incompletos",
        "Ingresá al menos el nombre y el domicilio."
      );
      return;
    }

    // PENDIENTE:
    // Enviar los datos al backend mediante POST /sucursales.

    Alert.alert(
      "Sucursal registrada",
      "La sucursal se encuentra lista para guardar en el sistema.",
      [{ text: "Aceptar", onPress: () => router.back() }]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF8F2" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ENCABEZADO */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backButton}>‹ Volver</Text>
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Nueva sucursal</Text>
        </View>

        {/* PRESENTACIÓN */}
        <View style={styles.intro}>
          <View style={styles.iconContainer}>
            <Text style={styles.mainIcon}>🏪</Text>
          </View>

          <Text style={styles.title}>
            Agregar sucursal
          </Text>

          <Text style={styles.subtitle}>
            Completá los datos del mayorista para
            comenzar a cargar sus precios.
          </Text>
        </View>

        {/* FORMULARIO */}
        <View style={styles.formCard}>
          <Text style={styles.label}>
            Nombre del mayorista *
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Ej. Mayorista Makro"
            placeholderTextColor="#A99B91"
            value={nombre}
            onChangeText={setNombre}
          />

          <Text style={styles.label}>
            Domicilio *
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Calle y número"
            placeholderTextColor="#A99B91"
            value={domicilio}
            onChangeText={setDomicilio}
          />

          <Text style={styles.label}>
            Teléfono
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Número de contacto"
            placeholderTextColor="#A99B91"
            keyboardType="phone-pad"
            value={telefono}
            onChangeText={setTelefono}
          />

          <Text style={styles.label}>
            Horario de atención
          </Text>

          <TextInput
            style={[styles.input, styles.multiline]}
            placeholder="Ej. Lunes a viernes de 8 a 18 hs"
            placeholderTextColor="#A99B91"
            multiline
            value={horario}
            onChangeText={setHorario}
          />
        </View>

        {/* UBICACIÓN */}
        <View style={styles.locationCard}>
          <Text style={styles.locationTitle}>
            📍 Ubicación
          </Text>

          <Text style={styles.locationDescription}>
            La ubicación permitirá identificar dónde
            se encuentra cada sucursal.
          </Text>

          <TouchableOpacity style={styles.locationButton}>
            <Text style={styles.locationButtonText}>
              + Seleccionar ubicación
            </Text>
          </TouchableOpacity>

          <Text style={styles.locationHint}>
            La selección en el mapa se implementará
            posteriormente.
          </Text>
        </View>

        {/* GUARDAR */}
        <TouchableOpacity
          style={styles.saveButton}
          onPress={guardarSucursal}
        >
          <Text style={styles.saveButtonText}>
            Guardar sucursal
          </Text>
        </TouchableOpacity>

        <View style={{ height: 35 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF8F2",
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  backButton: {
    color: ORANGE,
    fontSize: 15,
    fontWeight: "600",
  },
  headerTitle: {
    color: "#29221D",
    fontWeight: "bold",
    fontSize: 17,
    marginLeft: 20,
  },
  intro: {
    alignItems: "center",
    marginBottom: 25,
  },
  iconContainer: {
    width: 75,
    height: 75,
    borderRadius: 20,
    backgroundColor: "#FCE7D6",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  mainIcon: {
    fontSize: 37,
  },
  title: {
    color: "#29221D",
    fontSize: 23,
    fontWeight: "bold",
  },
  subtitle: {
    color: "#76685E",
    textAlign: "center",
    fontSize: 13,
    lineHeight: 19,
    marginTop: 8,
    paddingHorizontal: 15,
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 16,
  },
  label: {
    color: "#44372E",
    fontWeight: "bold",
    fontSize: 14,
    marginBottom: 8,
    marginTop: 13,
  },
  input: {
    backgroundColor: "#FFF9F5",
    borderWidth: 1,
    borderColor: "#F0E3D9",
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 13,
    fontSize: 14,
    color: "#29221D",
  },
  multiline: {
    height: 85,
    textAlignVertical: "top",
  },
  locationCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    marginTop: 15,
  },
  locationTitle: {
    color: "#29221D",
    fontWeight: "bold",
    fontSize: 16,
  },
  locationDescription: {
    color: "#76685E",
    fontSize: 13,
    marginTop: 8,
    lineHeight: 19,
  },
  locationButton: {
    borderWidth: 1,
    borderColor: ORANGE,
    borderStyle: "dashed",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 15,
  },
  locationButtonText: {
    color: ORANGE,
    fontWeight: "bold",
  },
  locationHint: {
    color: "#A99B91",
    fontSize: 11,
    marginTop: 10,
  },
  saveButton: {
    backgroundColor: ORANGE,
    padding: 17,
    borderRadius: 13,
    alignItems: "center",
    marginTop: 20,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
```

# 4. `register-promotion.tsx` – Cargar precio

Esta pantalla representa la acción que definimos como «Cargar precio».
Incluye:
- Producto asociado.
- Sucursal seleccionada.
- Cantidad de unidades.
- Precio total.
- Cálculo automático del precio unitario.
- Confirmación de carga.

```tsx

import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";

const ORANGE = "#E87522";

export default function RegisterPromotionScreen() {
  const router = useRouter();

  // DATOS DE EJEMPLO:
  // Posteriormente se recibirán mediante parámetros
  // de navegación y la sucursal seleccionada.

  const producto = "Granix Naturitos DDL";
  const codigo = "7791078023376";
  const sucursal = "Mayorista A";

  const [cantidad, setCantidad] = useState("6");
  const [precioTotal, setPrecioTotal] = useState("6000");

  // CÁLCULO AUTOMÁTICO DEL PRECIO UNITARIO
  const cantidadNumero = Number(cantidad.replace(",", "."));
  const precioNumero = Number(precioTotal.replace(",", "."));

  const precioUnitario =
    cantidadNumero > 0 && precioNumero > 0
      ? precioNumero / cantidadNumero
      : 0;

  const formatoPrecio = (valor: number) => {
    return valor.toLocaleString("es-AR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const guardarPromocion = () => {
    if (
      !cantidad.trim() ||
      !precioTotal.trim() ||
      !Number.isFinite(cantidadNumero) ||
      !Number.isFinite(precioNumero) ||
      cantidadNumero <= 0 ||
      precioNumero <= 0
    ) {
      Alert.alert(
        "Datos incorrectos",
        "Ingresá una cantidad y un precio total válidos."
      );
      return;
    }

    // PENDIENTE:
    // Enviar cantidad y precio total al backend.
    // El precio unitario se calcula en SQL Server.

    Alert.alert(
      "Precio cargado",
      "La promoción está lista para guardarse.",
      [{ text: "Aceptar", onPress: () => router.back() }]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF8F2" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ENCABEZADO */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backButton}>‹ Volver</Text>
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Cargar precio</Text>
        </View>

        {/* PRESENTACIÓN */}
        <View style={styles.intro}>
          <View style={styles.iconContainer}>
            <Text style={styles.mainIcon}>🏷️</Text>
          </View>

          <Text style={styles.title}>
            Nueva promoción
          </Text>

          <Text style={styles.subtitle}>
            Indicá la cantidad de unidades y el precio
            total para calcular el precio unitario.
          </Text>
        </View>

        {/* PRODUCTO */}
        <View style={styles.infoCard}>
          <Text style={styles.cardLabel}>PRODUCTO</Text>

          <Text style={styles.productName}>{producto}</Text>

          <Text style={styles.secondaryText}>
            Código: {codigo}
          </Text>
        </View>

        {/* SUCURSAL */}
        <View style={styles.infoCard}>
          <Text style={styles.cardLabel}>SUCURSAL</Text>

          <View style={styles.branchRow}>
            <Text style={styles.branchIcon}>🏪</Text>
            <Text style={styles.branchName}>{sucursal}</Text>
          </View>

          <Text style={styles.secondaryText}>
            La promoción quedará asociada a esta sucursal.
          </Text>
        </View>

        {/* DATOS DE LA PROMOCIÓN */}
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>
            Datos del precio
          </Text>

          <Text style={styles.label}>
            Cantidad de unidades
          </Text>

          <TextInput
            style={styles.input}
            value={cantidad}
            onChangeText={setCantidad}
            keyboardType="decimal-pad"
            placeholder="Ej. 6"
            placeholderTextColor="#A99B91"
          />

          <Text style={styles.label}>
            Precio total ($)
          </Text>

          <TextInput
            style={styles.input}
            value={precioTotal}
            onChangeText={setPrecioTotal}
            keyboardType="decimal-pad"
            placeholder="Ej. 6000"
            placeholderTextColor="#A99B91"
          />

          {/* PRECIO UNITARIO CALCULADO */}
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

        {/* GUARDAR */}
        <TouchableOpacity
          style={styles.saveButton}
          onPress={guardarPromocion}
        >
          <Text style={styles.saveButtonText}>
            Guardar precio
          </Text>
        </TouchableOpacity>

        <View style={{ height: 35 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF8F2",
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  backButton: {
    color: ORANGE,
    fontSize: 15,
    fontWeight: "600",
  },
  headerTitle: {
    color: "#29221D",
    fontWeight: "bold",
    fontSize: 17,
    marginLeft: 20,
  },
  intro: {
    alignItems: "center",
    marginBottom: 22,
  },
  iconContainer: {
    width: 70,
    height: 70,
    backgroundColor: "#FCE7D6",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  mainIcon: {
    fontSize: 35,
  },
  title: {
    color: "#29221D",
    fontSize: 23,
    fontWeight: "bold",
  },
  subtitle: {
    color: "#76685E",
    textAlign: "center",
    fontSize: 13,
    lineHeight: 19,
    marginTop: 7,
    paddingHorizontal: 10,
  },
  infoCard: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
  },
  cardLabel: {
    color: "#A18E80",
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: 1,
    marginBottom: 9,
  },
  productName: {
    color: "#29221D",
    fontSize: 17,
    fontWeight: "bold",
  },
  secondaryText: {
    color: "#76685E",
    fontSize: 12,
    marginTop: 6,
  },
  branchRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  branchIcon: {
    fontSize: 23,
    marginRight: 10,
  },
  branchName: {
    color: "#29221D",
    fontWeight: "bold",
    fontSize: 16,
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 16,
    marginTop: 5,
  },
  formTitle: {
    color: "#29221D",
    fontWeight: "bold",
    fontSize: 18,
    marginBottom: 8,
  },
  label: {
    color: "#44372E",
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 17,
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#FFF9F5",
    borderWidth: 1,
    borderColor: "#F0E3D9",
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: "#29221D",
  },
  resultCard: {
    backgroundColor: "#FFF0E5",
    borderRadius: 13,
    padding: 18,
    marginTop: 23,
    alignItems: "center",
  },
  resultLabel: {
    color: "#A94D13",
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  resultPrice: {
    color: ORANGE,
    fontSize: 31,
    fontWeight: "bold",
    marginTop: 8,
  },
  resultDescription: {
    color: "#79553E",
    fontSize: 12,
    marginTop: 5,
  },
  saveButton: {
    backgroundColor: ORANGE,
    padding: 17,
    borderRadius: 13,
    alignItems: "center",
    marginTop: 20,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
```

# 5. Notas de diseño para futuras modificaciones

Te dejo también un documento independiente. Podés guardarlo como `DECISIONES_DISENO.md` en la raíz del proyecto. Sirve como referencia para otra IA o para continuar el desarrollo más adelante.

markdown

```markdown

# DECISIONES DE DISEÑO – COMPARADOR MAYORISTAS

## Identidad visual
- Estilo: Comercial y dinámico.
- Color principal: Naranja #E87522.
- Fondo: #FFF8F2.
- Tarjetas blancas con bordes redondeados.
- Precios destacados y fáciles de leer.
- Verde para identificar el precio más económico.

## Pantalla de inicio
- Seleccionar sucursal.
- Mostrar sucursal actualmente seleccionada.
- Permitir cambiar de sucursal.
- Permitir agregar una sucursal.
- Acceso a escanear código de barras.
- Acceso a buscar producto manualmente.

## Detalle del producto
- Fotografía destacada.
- Descripción.
- Código de barras.
- Botón editar producto.
- Botón Cargar precio.
- Sección Mejores precios.
- Ordenar precios unitarios de menor a mayor.
- Mostrar sucursal, cantidad, precio total y precio unitario.
- Mostrar antigüedad del precio.

## Alta de sucursal
- Nombre del mayorista.
- Domicilio.
- Teléfono.
- Horario.
- Ubicación geográfica.

## Alta de promoción
- Producto previamente identificado.
- Sucursal previamente seleccionada.
- Cantidad de unidades.
- Precio total.
- Precio unitario calculado automáticamente.
- Guardar promoción.

## Navegación
Inicio:
  -> Seleccionar sucursal
  -> Escanear producto
  -> Buscar producto

Búsqueda:
  -> Si existe: Detalle del producto
  -> Si no existe: Registrar producto
  -> Después del registro: Detalle del producto

Detalle del producto:
  -> Editar producto
  -> Cargar precio
  -> Consultar mejores precios

## Consideraciones técnicas pendientes
- Persistir la sucursal seleccionada.
- Implementar selector real de sucursales.
- Implementar búsqueda manual de productos.
- Pasar código de producto y sucursal entre pantallas.
- Conectar alta de sucursales con API REST.
- Conectar carga de promociones con API REST.
- Obtener precios reales desde SQL Server.
- Ordenar por precio unitario ascendente.
- Identificar precios desactualizados.
```

# 6. Importante antes de probar
Hay tres cosas que todavía son demostrativas:
1. Las sucursales y los precios son ficticios.
2. Los formularios muestran confirmaciones, pero no guardan datos.
3. Las rutas `/search-product` todavía corresponden a una pantalla pendiente de desarrollar.

No necesitás instalar ninguna dependencia nueva para estos cuatro archivos.

Mi recomendación: primero guardá los cuatro archivos y probemos que compilen. Después podemos ajustar visualmente los detalles antes de conectarlos con el backend.


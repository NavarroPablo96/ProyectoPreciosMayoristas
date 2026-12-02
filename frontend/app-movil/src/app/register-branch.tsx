
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';

import { API_URL } from '../config/api';

/*const API_URL = Platform.OS === 'web'
  ? 'http://localhost:3000'
  : 'http://192.168.1.61:3000';*/

type TipoNotificacion = 'exito' | 'advertencia' | 'error';

export default function RegisterBranchScreen() {
  const router = useRouter();

  const [nombre, setNombre] = useState('');
  const [domicilio, setDomicilio] = useState('');
  const [telefono, setTelefono] = useState('');
  const [horario, setHorario] = useState('');
  const [guardando, setGuardando] = useState(false);

  const [notificacion, setNotificacion] = useState('');
  const [tipoNotificacion, setTipoNotificacion] =
    useState<TipoNotificacion>('exito');

  const mostrarNotificacion = (
    mensaje: string,
    tipo: TipoNotificacion
  ) => {
    setNotificacion(mensaje);
    setTipoNotificacion(tipo);
  };

  const guardarSucursal = async () => {
    setNotificacion('');

    if (!nombre.trim() || !domicilio.trim()) {
      mostrarNotificacion(
        'El nombre y el domicilio son obligatorios.',
        'advertencia'
      );
      return;
    }

    try {
      setGuardando(true);

      const respuesta = await fetch(`${API_URL}/sucursales`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nombre: nombre.trim(),
          domicilio: domicilio.trim(),
          telefono: telefono.trim(),
          horario: horario.trim(),
        }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        mostrarNotificacion(
          datos.mensaje || 'No se pudo guardar la sucursal.',
          respuesta.status === 409 ? 'advertencia' : 'error'
        );
        return;
      }

      mostrarNotificacion(
        '¡Sucursal registrada correctamente!',
        'exito'
      );

      setNombre('');
      setDomicilio('');
      setTelefono('');
      setHorario('');

    } catch (error) {
      console.error('Error de conexión al guardar sucursal:', error);

      mostrarNotificacion(
        'No se pudo conectar con el servidor. Intentá nuevamente.',
        'error'
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Nueva sucursal</Text>

      <Text style={styles.subtitle}>
        Completá los datos del mayorista.
      </Text>

      {notificacion !== '' && (
        <View
          style={[
            styles.notification,
            tipoNotificacion === 'exito' && styles.success,
            tipoNotificacion === 'advertencia' && styles.warning,
            tipoNotificacion === 'error' && styles.error,
          ]}
        >
          <Text style={styles.notificationText}>
            {notificacion}
          </Text>
        </View>
      )}

      <Text style={styles.label}>Nombre del mayorista *</Text>
      <TextInput
        style={styles.input}
        placeholder="Ej: Mayorista A"
        value={nombre}
        onChangeText={setNombre}
      />

      <Text style={styles.label}>Domicilio *</Text>
      <TextInput
        style={styles.input}
        placeholder="Ej: Av. Constitución 2500"
        value={domicilio}
        onChangeText={setDomicilio}
      />

      <Text style={styles.label}>Teléfono</Text>
      <TextInput
        style={styles.input}
        placeholder="Número de teléfono"
        value={telefono}
        onChangeText={setTelefono}
        keyboardType="phone-pad"
      />

      <Text style={styles.label}>Horario</Text>
      <TextInput
        style={styles.input}
        placeholder="Ej: Lunes a sábado de 8 a 18"
        value={horario}
        onChangeText={setHorario}
      />

      <TouchableOpacity
        style={[
          styles.button,
          guardando && styles.buttonDisabled,
        ]}
        onPress={guardarSucursal}
        disabled={guardando}
      >
        <Text style={styles.buttonText}>
          {guardando ? 'Guardando...' : 'Guardar sucursal'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.cancelButton}
        onPress={() => router.back()}
      >
        <Text style={styles.cancelText}>Cancelar</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const ORANGE = '#E87522';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8F2',
    padding: 22,
  },
  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#29221D',
    marginTop: 20,
  },
  subtitle: {
    fontSize: 14,
    color: '#76685E',
    marginTop: 7,
    marginBottom: 25,
  },
  notification: {
    padding: 14,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
  },
  success: {
    backgroundColor: '#E1F3E8',
    borderColor: '#258653',
  },
  warning: {
    backgroundColor: '#FFF0E5',
    borderColor: ORANGE,
  },
  error: {
    backgroundColor: '#FCE8E6',
    borderColor: '#C62828',
  },
  notificationText: {
    color: '#29221D',
    fontSize: 14,
    fontWeight: '600',
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#29221D',
    marginBottom: 8,
    marginTop: 15,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8DCD2',
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
  },
  button: {
    backgroundColor: ORANGE,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 30,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancelButton: {
    alignItems: 'center',
    padding: 16,
    marginBottom: 30,
  },
  cancelText: {
    color: '#76685E',
    fontWeight: 'bold',
  },
});

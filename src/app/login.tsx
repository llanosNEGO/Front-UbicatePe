import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../context/AppContext';
import tw from '../theme/tailwind';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Chip } from '../components/ui/Chip';
import {
  CompassIcon,
  MailIcon,
  LockIcon,
  ArrowRightIcon,
  SignalIcon,
} from '../components/ui/Icons';

export default function LoginScreen() {
  const router = useRouter();
  const { setIsAuthenticated, loginUser, isAuthenticated, isAuthHydrated } = useApp();
  const [role, setRole] = useState<'estudiante' | 'visitante'>('estudiante');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthHydrated && isAuthenticated) {
      router.replace('/(tabs)');
    }
  }, [isAuthHydrated, isAuthenticated, router]);

  const handleRoleChange = (nextRole: 'estudiante' | 'visitante') => {
    setRole(nextRole);
    setError(null);
  };

  const handleLogin = () => {
    setError(null);
    setLoading(true);
    const result = loginUser(email, password, role);
    setLoading(false);

    if (!result.ok) {
      setError(result.error || 'No se pudo iniciar sesión.');
      return;
    }

    router.replace('/(tabs)');
  };

  const handleGuest = () => {
    setIsAuthenticated?.(true);
    router.replace('/(tabs)');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={tw`flex-1 bg-[#F3F6F9]`}
    >
      <ScrollView
        contentContainerStyle={tw`flex-grow justify-between px-5 pt-12 pb-6`}
        showsVerticalScrollIndicator={false}
      >
        {/* Encabezado con Logo y Título */}
        <View style={tw`items-center mt-6`}>
          <View
            style={tw`w-[72px] h-[72px] rounded-full bg-[#0E1B2C] items-center justify-center mb-3 shadow-md`}
          >
            <CompassIcon size={36} color="#1FC8B2" />
          </View>
          <Text style={tw`text-[24px] font-bold text-[#0E1B2C] text-center`}>
            Brújula Universitaria
          </Text>
          <Text
            style={tw`text-[14px] text-[#566579] text-center max-w-[280px] mt-2 leading-5`}
          >
            Encuentra tu camino dentro del campus, sin depender del GPS.
          </Text>
        </View>

        {/* Segmented Control de Roles */}
        <View style={tw`bg-[#E6ECF2] rounded-full p-1 flex-row my-6`}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => handleRoleChange('estudiante')}
            style={
              role === 'estudiante'
                ? tw`flex-1 min-h-[44px] rounded-full bg-white items-center justify-center shadow-sm`
                : tw`flex-1 min-h-[44px] items-center justify-center`
            }
          >
            <Text
              style={
                role === 'estudiante'
                  ? tw`text-[13px] font-semibold text-[#0E1B2C]`
                  : tw`text-[13px] font-medium text-[#566579]`
              }
            >
              Estudiante / Docente
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => handleRoleChange('visitante')}
            style={
              role === 'visitante'
                ? tw`flex-1 min-h-[44px] rounded-full bg-white items-center justify-center shadow-sm`
                : tw`flex-1 min-h-[44px] items-center justify-center`
            }
          >
            <Text
              style={
                role === 'visitante'
                  ? tw`text-[13px] font-semibold text-[#0E1B2C]`
                  : tw`text-[13px] font-medium text-[#566579]`
              }
            >
              Visitante / Externo
            </Text>
          </TouchableOpacity>
        </View>

        {/* Formulario de Inicio de Sesión */}
        <View style={tw`gap-3`}>
          <Input
            icon={<MailIcon size={20} color="#566579" />}
            placeholder={
              role === 'estudiante'
                ? 'N00000000@upn.pe o nombre.apellido@upn.edu.pe'
                : 'correo@ejemplo.com'
            }
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (error) setError(null);
            }}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Input
            icon={<LockIcon size={20} color="#566579" />}
            placeholder="Contraseña de red del campus"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (error) setError(null);
            }}
            secureTextEntry
          />

          {error ? (
            <View style={tw`bg-[#FFE3DE] rounded-2xl px-4 py-3`}>
              <Text style={tw`text-[#C2321E] text-[13px] text-center font-medium`}>
                {error}
              </Text>
            </View>
          ) : null}

          <Button
            title="Iniciar sesión"
            variant="dk"
            loading={loading}
            onPress={handleLogin}
            iconRight={<ArrowRightIcon size={18} color="#FFFFFF" />}
            className="mt-2"
          />

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.push('/registro')}
            style={tw`py-2`}
          >
            <Text style={tw`text-[#566579] text-[13px] text-center`}>
              ¿No tienes cuenta?{' '}
              <Text style={tw`text-[#0E1B2C] font-semibold`}>Crear cuenta</Text>
            </Text>
          </TouchableOpacity>

          <Button
            title="Continuar como invitado"
            variant="tn"
            onPress={handleGuest}
          />
        </View>

        {/* Pie de pantalla: Estado offline y soporte */}
        <View style={tw`items-center mt-10 mb-2 gap-3`}>
          <Chip
            variant="tn"
            icon={<SignalIcon size={16} color="#0B6E62" />}
            label="Modo offline activo · Planos cargados"
            onPress={() => router.push('/offline')}
          />
          <Text style={tw`text-[#566579] text-[12px] text-center`}>
            Soporte y mesa de ayuda tecnológica
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

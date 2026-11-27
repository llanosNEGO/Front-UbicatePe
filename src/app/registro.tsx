import React, { useState } from 'react';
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
import type { AuthTabRole } from '../core/auth/authValidation';
import tw from '../theme/tailwind';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import {
  ArrowLeftIcon,
  CompassIcon,
  UserIcon,
  MailIcon,
  LockIcon,
  ArrowRightIcon,
} from '../components/ui/Icons';

export default function RegistroScreen() {
  const router = useRouter();
  const { registerUser } = useApp();
  const [role, setRole] = useState<AuthTabRole>('estudiante');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRoleChange = (nextRole: AuthTabRole) => {
    setRole(nextRole);
    setError(null);
  };

  const handleRegister = async () => {
    setError(null);
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setLoading(true);
    const result = await registerUser({
      nombre,
      correo: email,
      password,
      role,
    });
    setLoading(false);

    if (!result.ok) {
      setError(result.error || 'No se pudo crear la cuenta.');
      return;
    }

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
        <View>
          {/* Botón volver */}
          <View style={tw`flex-row items-center mb-4`}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.back()}
              accessibilityLabel="Volver"
              style={tw`w-11 h-11 rounded-full bg-white items-center justify-center shadow-sm`}
            >
              <ArrowLeftIcon size={20} color="#0E1B2C" />
            </TouchableOpacity>
          </View>

          {/* Encabezado */}
          <View style={tw`items-center`}>
            <View
              style={tw`w-[64px] h-[64px] rounded-full bg-[#0E1B2C] items-center justify-center mb-3 shadow-md`}
            >
              <CompassIcon size={32} color="#1FC8B2" />
            </View>
            <Text style={tw`text-[22px] font-bold text-[#0E1B2C] text-center`}>
              Crear cuenta
            </Text>
            <Text
              style={tw`text-[13px] text-[#566579] text-center max-w-[300px] mt-1.5 leading-5`}
            >
              {role === 'estudiante'
                ? 'Estudiante: N00000000@upn.pe · Docente: nombre.apellido@upn.edu.pe'
                : 'Regístrate como visitante usando cualquier correo electrónico válido.'}
            </Text>
          </View>

          {/* Segmented Control de Roles */}
          <View style={tw`bg-[#E6ECF2] rounded-full p-1 flex-row my-5`}>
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

          {/* Formulario de Registro */}
          <View style={tw`gap-3`}>
            <Input
              icon={<UserIcon size={20} color="#566579" />}
              placeholder="Nombre completo"
              value={nombre}
              onChangeText={(text) => {
                setNombre(text);
                if (error) setError(null);
              }}
            />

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
              placeholder="Contraseña (mín. 6 caracteres)"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (error) setError(null);
              }}
              secureTextEntry
            />

            <Input
              icon={<LockIcon size={20} color="#566579" />}
              placeholder="Confirmar contraseña"
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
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
              title="Registrarse"
              variant="dk"
              loading={loading}
              onPress={handleRegister}
              iconRight={<ArrowRightIcon size={18} color="#FFFFFF" />}
              className="mt-2"
            />
          </View>
        </View>

        {/* Pie de pantalla: Volver a Login */}
        <View style={tw`items-center mt-8 mb-2`}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.replace('/login')}
            style={tw`py-2`}
          >
            <Text style={tw`text-[#566579] text-[13px] text-center`}>
              ¿Ya tienes cuenta?{' '}
              <Text style={tw`text-[#0E1B2C] font-semibold`}>Inicia sesión</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

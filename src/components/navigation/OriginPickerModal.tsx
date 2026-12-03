import React, { useMemo, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import tw from '../../theme/tailwind';
import { Input } from '../ui/Input';
import { Chip } from '../ui/Chip';
import { MapPinIcon, SearchIcon, CheckIcon } from '../ui/Icons';
import { globalNavigationEngine } from '../../core/navigation/NavigationEngine';

export interface OriginPoint {
  nodeId: string;
  nombre: string;
  referencia: string;
  nivel: string;
}

export function getDefaultOriginPoint(): OriginPoint {
  const data = globalNavigationEngine.getData();
  const entrance =
    data.nodos.find((n) => n.tipo === 'entrada' && n.id === 'N-B-ENTRADA') ||
    data.nodos.find((n) => n.tipo === 'entrada');
  const lvl = entrance ? data.niveles.find((l) => l.id === entrance.nivel_id) : undefined;
  const pab = lvl ? data.pabellones.find((p) => p.id === lvl.pabellon_id) : undefined;
  const pabName = pab?.nombre.replace(/\s*\(.*\)/, '') || 'Pabellón B';
  return {
    nodeId: entrance?.id || 'N-B-ENTRADA',
    nombre: entrance?.etiqueta?.replace(/\s*\(.*\)/, '') || 'Entrada Principal',
    referencia: lvl?.nombre || 'Puerta principal de ingreso',
    nivel: lvl ? `${pabName} · Nivel ${lvl.numero}` : `${pabName} · Nivel 2`,
  };
}

interface OriginPickerModalProps {
  visible: boolean;
  currentOriginId: string;
  onSelect: (origin: OriginPoint) => void;
  onClose: () => void;
}

export const OriginPickerModal: React.FC<OriginPickerModalProps> = ({
  visible,
  currentOriginId,
  onSelect,
  onClose,
}) => {
  const [search, setSearch] = useState('');

  // Fuente única de datos JSON: entradas + ubicaciones del motor de navegación
  const originOptions = useMemo<OriginPoint[]>(() => {
    const data = globalNavigationEngine.getData();
    const levelsMap = new Map(data.niveles.map((l) => [l.id, l]));
    const pabellonesMap = new Map(data.pabellones.map((p) => [p.id, p]));

    const entrances: OriginPoint[] = data.nodos
      .filter((n) => n.tipo === 'entrada')
      .map((n) => {
        const lvl = levelsMap.get(n.nivel_id);
        const pab = lvl ? pabellonesMap.get(lvl.pabellon_id) : undefined;
        const pabName = pab?.nombre.replace(/\s*\(.*\)/, '') || 'Campus';
        const lvlLabel = lvl ? `${pabName} · Nivel ${lvl.numero}` : pabName;
        return {
          nodeId: n.id,
          nombre: n.etiqueta || 'Entrada Principal',
          referencia: lvl?.nombre || 'Puerta de ingreso',
          nivel: lvlLabel,
        };
      });

    const seenNodes = new Set(entrances.map((e) => e.nodeId));
    const locations: OriginPoint[] = data.ubicaciones
      .filter((u) => !seenNodes.has(u.nodo_acceso_id))
      .map((u) => {
        const lvl = levelsMap.get(u.nivel_id);
        const pab = lvl ? pabellonesMap.get(lvl.pabellon_id) : undefined;
        const pabName = pab?.nombre.replace(/\s*\(.*\)/, '') || 'Campus';
        const lvlLabel = lvl ? `${pabName} · Nivel ${lvl.numero}` : pabName;
        return {
          nodeId: u.nodo_acceso_id,
          nombre: `${u.nombre} (${u.codigo})`,
          referencia: lvl?.nombre || u.tipo,
          nivel: lvlLabel,
        };
      });

    return [...entrances, ...locations];
  }, []);

  const filteredOptions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return originOptions;
    return originOptions.filter(
      (opt) =>
        opt.nombre.toLowerCase().includes(q) ||
        opt.nivel.toLowerCase().includes(q) ||
        opt.referencia.toLowerCase().includes(q)
    );
  }, [originOptions, search]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={tw`flex-1 bg-black/40 justify-end`}>
        <View style={tw`bg-[#F3F6F9] rounded-t-[28px] px-4 pt-5 pb-8 max-h-[82%]`}>
          <View style={tw`flex-row items-center justify-between mb-3`}>
            <View style={tw`flex-1`}>
              <Text style={tw`text-[18px] font-bold text-[#0E1B2C]`}>
                ¿Dónde te encuentras?
              </Text>
              <Text style={tw`text-[12px] text-[#566579]`}>
                Selecciona tu punto de partida en el campus
              </Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onClose}
              style={tw`px-3.5 py-2 rounded-full bg-[#E6ECF2]`}
            >
              <Text style={tw`text-[13px] font-semibold text-[#0E1B2C]`}>
                Cerrar
              </Text>
            </TouchableOpacity>
          </View>

          <Input
            icon={<SearchIcon size={18} color="#566579" />}
            placeholder="Buscar aula, laboratorio o entrada..."
            value={search}
            onChangeText={setSearch}
            containerClassName="mb-3"
          />

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={tw`gap-2 pb-4`}
          >
            {filteredOptions.length === 0 ? (
              <View style={tw`py-8 items-center`}>
                <Text style={tw`text-[13px] text-[#566579]`}>
                  No se encontraron ubicaciones para "{search}".
                </Text>
              </View>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = opt.nodeId === currentOriginId;
                return (
                  <TouchableOpacity
                    key={opt.nodeId}
                    activeOpacity={0.8}
                    onPress={() => {
                      onSelect(opt);
                      setSearch('');
                      onClose();
                    }}
                    style={tw`bg-white rounded-[18px] p-3.5 flex-row items-center gap-3 border ${
                      isSelected ? 'border-[#1FC8B2]' : 'border-[#E6ECF2]'
                    }`}
                  >
                    <View
                      style={tw`w-9 h-9 rounded-full items-center justify-center ${
                        isSelected ? 'bg-[#1FC8B2]' : 'bg-[#D5F5F0]'
                      }`}
                    >
                      {isSelected ? (
                        <CheckIcon size={18} color="#0E1B2C" />
                      ) : (
                        <MapPinIcon size={18} color="#0B6E62" />
                      )}
                    </View>
                    <View style={tw`flex-1`}>
                      <Text style={tw`text-[14px] font-semibold text-[#0E1B2C]`}>
                        {opt.nombre}
                      </Text>
                      <Text style={tw`text-[12px] text-[#566579]`}>
                        {opt.nivel} · {opt.referencia}
                      </Text>
                    </View>
                    {isSelected ? <Chip variant="tn" label="Actual" /> : null}
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

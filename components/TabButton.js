
import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

// =====================================================
// CORES DO TEMA ESCURO
// =====================================================

const CORES_TEMA_ESCURO = {
  texto: '#A9B6B2',
  textoAtivo: '#7FC1B4',
  borda: '#40534C',
  bordaAtiva: '#7FC1B4',
};

// =====================================================
// CORES DE ALTO CONTRASTE CLARO
// =====================================================

const CORES_ALTO_CONTRASTE_CLARO = {
  texto: '#000000',
  textoAtivo: '#003F3A',
  borda: '#000000',
  bordaAtiva: '#003F3A',
};

// =====================================================
// CORES DE ALTO CONTRASTE ESCURO
// =====================================================

const CORES_ALTO_CONTRASTE_ESCURO = {
  texto: '#FFFFFF',
  textoAtivo: '#A8FFE8',
  borda: '#FFFFFF',
  bordaAtiva: '#A8FFE8',
};

// =====================================================
// AJUSTE DE CORES
// =====================================================

function obterCores(temaEscuro, altoContraste) {
  if (altoContraste && temaEscuro) {
    return CORES_ALTO_CONTRASTE_ESCURO;
  }

  if (altoContraste && !temaEscuro) {
    return CORES_ALTO_CONTRASTE_CLARO;
  }

  if (temaEscuro) {
    return CORES_TEMA_ESCURO;
  }

  return {
    texto: '#91A9A3',
    textoAtivo: '#397F78',
    borda: '#DCE7E2',
    bordaAtiva: '#397F78',
  };
}

// =====================================================
// AJUSTE DO TAMANHO E DA COR DOS TEXTOS
// =====================================================

function ajustarEstiloTexto(
  estilo,
  tamanhoTexto,
  cores
) {
  const estiloBase = StyleSheet.flatten(estilo) || {};

  const estiloAjustado = {
    ...estiloBase,
  };

  if (
    tamanhoTexto === 'aumentado' &&
    typeof estiloBase.fontSize === 'number'
  ) {
    estiloAjustado.fontSize = Math.round(
      estiloBase.fontSize * 1.2
    );

    if (typeof estiloBase.lineHeight === 'number') {
      estiloAjustado.lineHeight = Math.round(
        estiloBase.lineHeight * 1.2
      );
    }
  }

  return estiloAjustado;
}

// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================

export default function TabButton({
  label,
  icon,
  activeIcon,
  active,
  onPress,
  fotoPerfil,
  tamanhoTexto = 'normal',
  altoContraste = false,
  temaEscuro = false,
}) {
  const cores = obterCores(
    temaEscuro,
    altoContraste
  );

  const corIcone = active
    ? cores.textoAtivo
    : cores.texto;

  const texto = (estilo) => {
    const estiloBase = ajustarEstiloTexto(
      estilo,
      tamanhoTexto,
      cores
    );

    return {
      ...estiloBase,
      color: active
        ? cores.textoAtivo
        : cores.texto,
    };
  };

  // =====================================================
  // ESTILO DA FOTO DE PERFIL
  // =====================================================

  const estiloFoto = [
    styles.fotoPerfil,
    {
      borderColor: active
        ? cores.bordaAtiva
        : cores.borda,

      borderWidth: active ? 2.5 : 1.5,
    },
  ];

  return (
    <TouchableOpacity
      style={styles.tabButton}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{
        selected: active,
      }}
    >
      {fotoPerfil ? (
        <Image
          source={{ uri: fotoPerfil }}
          style={estiloFoto}
        />
      ) : (
        <Ionicons
          name={active ? activeIcon : icon}
          size={23}
          color={corIcone}
        />
      )}

      <Text
        style={[
          texto(styles.tabLabel),
          active && styles.activeTabLabel,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// =====================================================
// ESTILOS
// =====================================================

const styles = StyleSheet.create({
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },

  fotoPerfil: {
    width: 26,
    height: 26,
    borderRadius: 13,
  },

  tabLabel: {
    fontSize: 11,
  },

  activeTabLabel: {
    fontWeight: 'bold',
  },
});

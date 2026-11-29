
import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import {
  corDoTema,
  cardDoTema,
  caixaDoTema,
} from '../utils/tema';

// =====================================================
// AJUSTE DE ACESSIBILIDADE
// =====================================================

function ajustarEstiloTexto(estilo, tamanhoTexto) {
  const estiloBase = StyleSheet.flatten(estilo) || {};
  const resultado = { ...estiloBase };

  if (
    tamanhoTexto === 'aumentado' &&
    typeof resultado.fontSize === 'number'
  ) {
    resultado.fontSize = Math.round(
      resultado.fontSize * 1.2
    );

    if (typeof resultado.lineHeight === 'number') {
      resultado.lineHeight = Math.round(
        resultado.lineHeight * 1.2
      );
    }
  }

  return resultado;
}

// =====================================================
// CARTÃO DE SERVIÇO
// =====================================================

export default function ServiceCard({
  servico,
  onPress,
  tamanhoTexto = 'normal',
  altoContraste = false,
  temaEscuro = false,
  leituraEmVozAlta = false,
  onLerTexto,
  onPararLeitura,
}) {
  const nomeServico =
    typeof servico === 'string'
      ? servico
      : servico?.nome || '';

  // =====================================================
  // PALETAS DE CORES
  // =====================================================

  const PALETA_ALTO_CONTRASTE_CLARO = {
    card: '#FFFFFF',
    caixa: '#FFFFFF',
    texto: '#000000',
    destaque: '#003F3A',
    borda: '#000000',
  };

  const PALETA_ALTO_CONTRASTE_ESCURO = {
    card: '#111111',
    caixa: '#080808',
    texto: '#FFFFFF',
    destaque: '#7FFFD4',
    borda: '#FFFFFF',
  };

  // =====================================================
  // DEFINIÇÃO DAS CORES
  // =====================================================

  const coresAltoContraste = altoContraste
    ? temaEscuro
      ? PALETA_ALTO_CONTRASTE_ESCURO
      : PALETA_ALTO_CONTRASTE_CLARO
    : null;

  const fundoCard = altoContraste
    ? coresAltoContraste.card
    : cardDoTema(temaEscuro, false);

  const fundoIcone = altoContraste
    ? coresAltoContraste.caixa
    : caixaDoTema(temaEscuro, false);

  const corTexto = altoContraste
    ? coresAltoContraste.texto
    : corDoTema(
        '#315B57',
        temaEscuro,
        false
      );

  const corDestaque = altoContraste
    ? coresAltoContraste.destaque
    : corDoTema(
        '#397F78',
        temaEscuro,
        false
      );

  const corSecundaria = altoContraste
    ? coresAltoContraste.texto
    : corDoTema(
        '#718C87',
        temaEscuro,
        false
      );

  const corBorda = altoContraste
    ? coresAltoContraste.borda
    : temaEscuro
      ? '#40534C'
      : '#E0ECE7';

  // =====================================================
  // TEXTO
  // =====================================================

  const texto = (estilo) => {
    const estiloBase = ajustarEstiloTexto(
      estilo,
      tamanhoTexto
    );

    return {
      ...estiloBase,
      color: corTexto,
    };
  };

  // =====================================================
  // COMPONENTE
  // =====================================================

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.serviceCard,
        {
          backgroundColor: fundoCard,
          borderColor: corBorda,
          borderWidth: altoContraste ? 2 : 1,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`Serviço: ${nomeServico}`}
    >
      <View
        style={[
          styles.serviceIconContainer,
          {
            backgroundColor: fundoIcone,
            borderColor: corBorda,
            borderWidth: altoContraste ? 1 : 0,
          },
        ]}
      >
        <Ionicons
          name="heart-circle-outline"
          size={25}
          color={corDestaque}
        />
      </View>

      <Text style={texto(styles.serviceName)}>
        {nomeServico}
      </Text>

      {leituraEmVozAlta && onLerTexto && (
        <View style={styles.controlesLeitura}>
          <Pressable
            onPress={(event) => {
              event.stopPropagation();
              onLerTexto(nomeServico);
            }}
            style={styles.botaoLeitura}
            accessibilityRole="button"
            accessibilityLabel={`Ouvir ${nomeServico}`}
          >
            <Ionicons
              name="volume-high-outline"
              size={19}
              color={corDestaque}
            />
          </Pressable>

          {onPararLeitura && (
            <Pressable
              onPress={(event) => {
                event.stopPropagation();
                onPararLeitura();
              }}
              style={styles.botaoLeitura}
              accessibilityRole="button"
              accessibilityLabel="Parar leitura"
            >
              <Ionicons
                name="stop-circle-outline"
                size={19}
                color={corSecundaria}
              />
            </Pressable>
          )}
        </View>
      )}
    </Pressable>
  );
}

// =====================================================
// ESTILOS
// =====================================================

const styles = StyleSheet.create({
  serviceCard: {
    borderRadius: 12,
    padding: 18,
    marginBottom: 11,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
  },

  serviceIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },

  serviceName: {
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
  },

  controlesLeitura: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginLeft: 8,
  },

  botaoLeitura: {
    padding: 5,
  },
});

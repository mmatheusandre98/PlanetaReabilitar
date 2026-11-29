
import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { corDoTema } from '../utils/tema';

import styles from '../styles/estilos';
import ServiceCard from '../components/ServiceCard';

// =====================================================
// AJUSTE DE ACESSIBILIDADE
// =====================================================

function ajustarEstiloTexto(estilo, tamanhoTexto) {
  const estiloBase = StyleSheet.flatten(estilo) || {};

  if (
    tamanhoTexto !== 'aumentado' ||
    typeof estiloBase.fontSize !== 'number'
  ) {
    return estiloBase;
  }

  return {
    ...estiloBase,
    fontSize: Math.round(estiloBase.fontSize * 1.2),

    ...(typeof estiloBase.lineHeight === 'number'
      ? {
          lineHeight: Math.round(estiloBase.lineHeight * 1.2),
        }
      : {}),
  };
}

// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================

export default function Servicos({
  servicos = [],
  carregando = false,
  onSelecionarServico,

  tamanhoTexto = 'normal',
  altoContraste = false,
  temaEscuro = false,

  leituraEmVozAlta = false,
  onLerTexto,
  onPararLeitura,
}) {
  // =====================================================
  // PALETAS DE CORES
  // =====================================================

  const PALETA_CLARA = {
    fundo: '#F5F9F7',
    card: '#FFFFFF',
    caixa: '#EAF6F3',
    texto: '#244B43',
    secundario: '#526B64',
    destaque: '#397F78',
    borda: '#C5D8D1',
    icone: '#397F78',
  };

  const PALETA_ESCURO = {
    fundo: '#16211E',
    card: '#2B3B36',
    caixa: '#22302C',
    texto: '#EDF3F1',
    secundario: '#C2D0CA',
    destaque: '#7FC1B4',
    borda: '#40534C',
    icone: '#7FC1B4',
  };

  const PALETA_ALTO_CONTRASTE_CLARO = {
    fundo: '#FFFFFF',
    card: '#FFFFFF',
    caixa: '#FFFFFF',
    texto: '#000000',
    secundario: '#000000',
    destaque: '#003F3A',
    borda: '#000000',
    icone: '#003F3A',
  };

  const PALETA_ALTO_CONTRASTE_ESCURO = {
    fundo: '#000000',
    card: '#111111',
    caixa: '#080808',
    texto: '#FFFFFF',
    secundario: '#FFFFFF',
    destaque: '#7FFFD4',
    borda: '#FFFFFF',
    icone: '#7FFFD4',
  };

  // =====================================================
  // SELEÇÃO DA PALETA
  // =====================================================

  const cores = altoContraste
    ? temaEscuro
      ? PALETA_ALTO_CONTRASTE_ESCURO
      : PALETA_ALTO_CONTRASTE_CLARO
    : temaEscuro
      ? PALETA_ESCURO
      : PALETA_CLARA;

  const cor = (corOriginal) => {
    if (altoContraste) {
      return cores.destaque;
    }

    return corDoTema(
      corOriginal,
      temaEscuro,
      false
    );
  };

  // =====================================================
  // ESTILOS VISUAIS
  // =====================================================

  const texto = (estilo, tipo = 'principal') => {
    const estiloBase = ajustarEstiloTexto(
      estilo,
      tamanhoTexto
    );

    const base = StyleSheet.flatten(estiloBase) || {};

    let corTexto = cores.texto;

    if (tipo === 'secundario') {
      corTexto = cores.secundario;
    }

    if (!altoContraste && base.color) {
      corTexto = corDoTema(
        base.color,
        temaEscuro,
        false
      );
    }

    return {
      ...base,
      color: corTexto,
    };
  };

  const estiloCaixa = {
    backgroundColor: cores.caixa,
    borderColor: cores.borda,
    borderWidth: altoContraste ? 2 : 0,
  };

  const descricaoPagina =
    'Conheça as modalidades de atendimento oferecidas pela Planeta Reabilitar Saúde.';

  // =====================================================
  // LEITURA EM VOZ ALTA
  // =====================================================

  const renderizarControlesLeitura = (conteudo) => {
    if (
      !leituraEmVozAlta ||
      !onLerTexto ||
      !conteudo
    ) {
      return null;
    }

    return (
      <View style={localStyles.controlesLeitura}>
        <TouchableOpacity
          style={[
            localStyles.botaoLeitura,
            estiloCaixa,
          ]}
          onPress={() => onLerTexto(conteudo)}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Ouvir conteúdo"
        >
          <Ionicons
            name="volume-high-outline"
            size={17}
            color={cores.icone}
          />

          <Text style={texto(localStyles.textoBotaoLeitura)}>
            Ouvir
          </Text>
        </TouchableOpacity>

        {onPararLeitura ? (
          <TouchableOpacity
            style={[
              localStyles.botaoLeitura,
              estiloCaixa,
            ]}
            onPress={onPararLeitura}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Parar leitura"
          >
            <Ionicons
              name="stop-circle-outline"
              size={17}
              color={cores.icone}
            />

            <Text style={texto(localStyles.textoBotaoLeitura)}>
              Parar
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>
    );
  };

  // =====================================================
  // CARREGAMENTO
  // =====================================================

  const renderizarCarregamento = () => (
    <View
      style={localStyles.estadoCarregamento}
      accessibilityRole="progressbar"
      accessibilityLabel="Carregando serviços"
    >
      <ActivityIndicator
        size="large"
        color={cores.destaque}
      />

      <Text style={texto(localStyles.textoEstado)}>
        Carregando serviços...
      </Text>
    </View>
  );

  // =====================================================
  // ESTADO VAZIO
  // =====================================================

  const renderizarEstadoVazio = () => (
    <View
      style={[
        localStyles.estadoVazio,
        estiloCaixa,
      ]}
    >
      <Ionicons
        name="briefcase-outline"
        size={34}
        color={cores.icone}
      />

      <Text style={texto(localStyles.textoEstado)}>
        Nenhum serviço disponível no momento.
      </Text>
    </View>
  );

  // =====================================================
  // EXIBIÇÃO DA TELA
  // =====================================================

  return (
    <View
      style={[
        styles.page,
        {
          backgroundColor: cores.fundo,
        },
      ]}
    >
      <Text style={texto(styles.pageTitle)}>
        Nossos serviços
      </Text>

      <Text style={texto(styles.sectionDescription, 'secundario')}>
        {descricaoPagina}
      </Text>

      {renderizarControlesLeitura(descricaoPagina)}

      {carregando ? (
        renderizarCarregamento()
      ) : servicos.length === 0 ? (
        renderizarEstadoVazio()
      ) : (
        servicos.map((servico, index) => (
          <ServiceCard
            key={
              typeof servico === 'string'
                ? servico
                : servico.id || `${servico.nome}-${index}`
            }
            servico={servico}
            index={index}
            tamanhoTexto={tamanhoTexto}
            altoContraste={altoContraste}
            temaEscuro={temaEscuro}
            onPress={() => onSelecionarServico(servico)}
            leituraEmVozAlta={leituraEmVozAlta}
            onLerTexto={onLerTexto}
            onPararLeitura={onPararLeitura}
          />
        ))
      )}
    </View>
  );
}

// =====================================================
// ESTILOS DOS CONTROLES E ESTADOS
// =====================================================

const localStyles = StyleSheet.create({
  controlesLeitura: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
    marginBottom: 12,
  },

  botaoLeitura: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 11,
    borderRadius: 8,
  },

  textoBotaoLeitura: {
    fontSize: 12,
    fontWeight: '700',
  },

  estadoCarregamento: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 12,
  },

  estadoVazio: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 30,
    paddingHorizontal: 16,
    gap: 12,
    borderRadius: 12,
  },

  textoEstado: {
    fontSize: 15,
    textAlign: 'center',
    fontWeight: '600',
  },
});

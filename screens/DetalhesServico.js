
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
  fundoDoTema,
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
// COMPONENTE PRINCIPAL
// =====================================================

export default function DetalhesServico({
  servico,
  onAgendar,
  onVoltar,
  tamanhoTexto = 'normal',
  altoContraste = false,
  temaEscuro = false,
  leituraEmVozAlta = false,
  onLerTexto,
  onPararLeitura,
}) {
  // =====================================================
  // PALETAS DE ALTO CONTRASTE
  // =====================================================

  const PALETA_ALTO_CONTRASTE_CLARO = {
    fundo: '#FFFFFF',
    cartao: '#FFFFFF',
    caixa: '#FFFFFF',
    texto: '#000000',
    secundario: '#222222',
    destaque: '#003F3A',
    borda: '#000000',
    botaoFundo: '#003F3A',
    botaoTexto: '#FFFFFF',
    identificacao: '#003F3A',
  };

  const PALETA_ALTO_CONTRASTE_ESCURO = {
    fundo: '#000000',
    cartao: '#111111',
    caixa: '#080808',
    texto: '#FFFFFF',
    secundario: '#FFFFFF',
    destaque: '#7FFFD4',
    borda: '#FFFFFF',
    botaoFundo: '#7FFFD4',
    botaoTexto: '#000000',
    identificacao: '#7FFFD4',
  };

  const coresHC = altoContraste
    ? temaEscuro
      ? PALETA_ALTO_CONTRASTE_ESCURO
      : PALETA_ALTO_CONTRASTE_CLARO
    : null;

  // =====================================================
  // CORES DO TEMA
  // =====================================================

  const fundoPrincipal = altoContraste
    ? coresHC.fundo
    : fundoDoTema(temaEscuro, false);

  const fundoCartao = altoContraste
    ? coresHC.cartao
    : cardDoTema(temaEscuro, false);

  const fundoCaixa = altoContraste
    ? coresHC.caixa
    : caixaDoTema(temaEscuro, false);

  const cor = (corOriginal) =>
    altoContraste
      ? coresHC.destaque
      : corDoTema(corOriginal, temaEscuro, false);

  const corBorda = altoContraste
    ? coresHC.borda
    : temaEscuro
      ? '#40534C'
      : '#E0ECE7';

  // =====================================================
  // TEXTOS
  // =====================================================

  const texto = (estilo, tipo = 'principal') => {
    const estiloBase = ajustarEstiloTexto(
      estilo,
      tamanhoTexto
    );

    const resultado = { ...estiloBase };

    // Alto contraste
    if (altoContraste) {
      resultado.color =
        tipo === 'secundario'
          ? coresHC.secundario
          : tipo === 'identificacao'
            ? coresHC.identificacao
            : coresHC.texto;

      return resultado;
    }

    // Tema escuro normal
    if (temaEscuro) {
      if (tipo === 'identificacao') {
        resultado.color = '#7FC1B4';
      } else if (tipo === 'secundario') {
        resultado.color = '#E0EAE5';
      } else {
        resultado.color = '#F4F8F6';
      }

      // Evita transparência herdada dos estilos originais.
      resultado.opacity = 1;

      return resultado;
    }

    // Tema claro normal
    if (resultado.color) {
      resultado.color = corDoTema(
        resultado.color,
        false,
        false
      );
    }

    return resultado;
  };

  const estiloBorda = altoContraste
    ? {
        borderWidth: 2,
        borderColor: corBorda,
      }
    : {
        borderWidth: temaEscuro ? 1 : 0,
        borderColor: corBorda,
      };

  // =====================================================
  // DADOS DO SERVIÇO
  // =====================================================

  const nomeServico =
    typeof servico === 'string'
      ? servico
      : servico?.nome || '';

  const descricaoServico =
    typeof servico === 'object' && servico
      ? servico.descricao || 'Descrição ainda não cadastrada.'
      : '';

  const localAtendimento =
    typeof servico === 'object' && servico
      ? servico.local_atendimento
      : null;

  const locais = {
    clinica: 'Atendimento na clínica',
    domicilio: 'Atendimento em domicílio',
    ambos: 'Atendimento na clínica ou em domicílio',
  };

  const textoLocal = locais[localAtendimento] || null;

  const valorServico =
    typeof servico === 'object' && servico
      ? servico.valor
      : null;

  const textoValor =
    valorServico !== null &&
    valorServico !== undefined &&
    Number.isFinite(Number(valorServico))
      ? Number(valorServico).toLocaleString('pt-BR', {
          style: 'currency',
          currency: 'BRL',
        })
      : null;

  // =====================================================
  // LEITURA EM VOZ ALTA
  // =====================================================

  const renderizarControlesLeitura = (conteudo) => {
    if (!leituraEmVozAlta || !onLerTexto || !conteudo) {
      return null;
    }

    return (
      <View style={localStyles.controlesLeitura}>
        <Pressable
          onPress={() => onLerTexto(conteudo)}
          style={[
            localStyles.botaoLeitura,
            { backgroundColor: fundoCaixa },
            estiloBorda,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Ouvir conteúdo"
        >
          <Ionicons
            name="volume-high-outline"
            size={19}
            color={cor('#397F78')}
          />

          <Text style={texto(localStyles.textoBotaoLeitura)}>
            Ouvir
          </Text>
        </Pressable>

        {onPararLeitura && (
          <Pressable
            onPress={onPararLeitura}
            style={[
              localStyles.botaoLeitura,
              { backgroundColor: fundoCaixa },
              estiloBorda,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Parar leitura"
          >
            <Ionicons
              name="stop-circle-outline"
              size={19}
              color={cor('#718C87')}
            />

            <Text
              style={texto(localStyles.textoBotaoLeitura)}
            >
              Parar
            </Text>
          </Pressable>
        )}
      </View>
    );
  };

  // =====================================================
  // SERVIÇO NÃO ENCONTRADO
  // =====================================================

  if (!nomeServico) {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: fundoPrincipal },
        ]}
      >
        <Text style={texto(styles.titulo)}>
          Serviço não encontrado
        </Text>

        <Pressable
          style={[
            styles.botaoVoltar,
            altoContraste && estiloBorda,
          ]}
          onPress={onVoltar}
          accessibilityRole="button"
        >
          <Text style={texto(styles.textoBotaoVoltar)}>
            Voltar aos serviços
          </Text>
        </Pressable>
      </View>
    );
  }

  // =====================================================
  // TEXTO PARA LEITURA
  // =====================================================

  const textoCompleto = [
    'Conheça nossa especialidade.',
    `Serviço: ${nomeServico}.`,
    `Sobre o serviço: ${descricaoServico}.`,
    textoValor ? `Valor do atendimento: ${textoValor}.` : '',
    textoLocal ? `Local de atendimento: ${textoLocal}.` : '',
  ]
    .filter(Boolean)
    .join(' ');

  // =====================================================
  // EXIBIÇÃO
  // =====================================================

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: fundoPrincipal },
      ]}
    >
      <Pressable
        onPress={onVoltar}
        style={[
          styles.botaoVoltar,
          altoContraste && estiloBorda,
        ]}
        accessibilityRole="button"
      >
        <Text style={texto(styles.textoBotaoVoltar)}>
          ‹ Voltar aos serviços
        </Text>
      </Pressable>

      <View
        style={[
          styles.conteudo,
          {
            backgroundColor: fundoCartao,
            borderColor: corBorda,
            borderWidth: altoContraste ? 2 : temaEscuro ? 1 : 0,
          },
        ]}
      >
        {renderizarControlesLeitura(textoCompleto)}

        <Text
          style={texto(
            styles.identificacao,
            'identificacao'
          )}
        >
          CONHEÇA NOSSA ESPECIALIDADE
        </Text>

        <Text style={texto(styles.titulo)}>
          {nomeServico}
        </Text>

        <View
          style={[
            styles.linha,
            { backgroundColor: cor('#75B9A9') },
          ]}
        />

        <Text style={texto(styles.subtitulo)}>
          Sobre o serviço
        </Text>

        <Text style={texto(styles.descricao, 'secundario')}>
          {descricaoServico}
        </Text>

        {textoValor && (
          <View
            style={[
              styles.avisoLocal,
              {
                backgroundColor: fundoCaixa,
                borderColor: corBorda,
                borderWidth: altoContraste ? 2 : temaEscuro ? 1 : 0,
              },
            ]}
          >
            <Text style={texto(styles.avisoTitulo)}>
              Valor do atendimento
            </Text>

            <Text style={texto(styles.avisoTexto, 'secundario')}>
              {textoValor}
            </Text>
          </View>
        )}

        {textoLocal && (
          <View
            style={[
              styles.avisoLocal,
              {
                backgroundColor: fundoCaixa,
                borderColor: corBorda,
                borderWidth: altoContraste ? 2 : temaEscuro ? 1 : 0,
              },
            ]}
          >
            <Text style={texto(styles.avisoTitulo)}>
              Local de atendimento
            </Text>

            <Text style={texto(styles.avisoTexto, 'secundario')}>
              {textoLocal}
            </Text>
          </View>
        )}
      </View>

      <Pressable
        style={({ pressed }) => [
          styles.botaoAgendar,
          {
            backgroundColor: altoContraste
              ? coresHC.botaoFundo
              : cor('#75B9A9'),
            borderColor: altoContraste
              ? coresHC.borda
              : 'transparent',
            borderWidth: altoContraste ? 2 : 0,
          },
          pressed && styles.botaoPressionado,
        ]}
        onPress={onAgendar}
        accessibilityRole="button"
        accessibilityLabel={`Agendar atendimento de ${nomeServico}`}
      >
        <Text
          style={[
            texto(styles.textoBotaoAgendar),
            {
              color: altoContraste
                ? coresHC.botaoTexto
                : '#FFFFFF',
            },
          ]}
        >
          Agendar atendimento
        </Text>
      </Pressable>
    </View>
  );
}

// =====================================================
// ESTILOS DOS CONTROLES DE LEITURA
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
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 8,
  },

  textoBotaoLeitura: {
    fontSize: 12,
    fontWeight: '700',
  },
});

// =====================================================
// ESTILOS DA TELA
// =====================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },

  botaoVoltar: {
    alignSelf: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 5,
    marginBottom: 20,
    borderRadius: 8,
  },

  textoBotaoVoltar: {
    color: '#315B57',
    fontSize: 15,
    fontWeight: '700',
  },

  conteudo: {
    borderRadius: 14,
    padding: 22,
    elevation: 2,
  },

  identificacao: {
    color: '#75B9A9',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 12,
  },

  titulo: {
    color: '#315B57',
    fontSize: 25,
    fontWeight: 'bold',
    marginBottom: 18,
  },

  linha: {
    height: 2,
    width: 45,
    marginBottom: 22,
  },

  subtitulo: {
    color: '#315B57',
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  descricao: {
    color: '#555555',
    fontSize: 15,
    lineHeight: 25,
  },

  avisoLocal: {
    borderRadius: 10,
    padding: 15,
    marginTop: 22,
  },

  avisoTitulo: {
    color: '#315B57',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 5,
  },

  avisoTexto: {
    color: '#555555',
    fontSize: 14,
  },

  botaoAgendar: {
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 25,
  },

  textoBotaoAgendar: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },

  botaoPressionado: {
    opacity: 0.8,
  },
});

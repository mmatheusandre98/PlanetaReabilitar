
import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  Switch,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
  ScrollView,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import styles from '../styles/estilos';

// =====================================================
// PALETA DE ALTO CONTRASTE CLARO
// =====================================================

const CORES_ALTO_CONTRASTE_CLARO = {
  '#FFFFFF': '#FFFFFF',
  '#EAF6F3': '#FFFFFF',
  '#F2F6F5': '#FFFFFF',
  '#F5F9F7': '#FFFFFF',
  '#E5ECE9': '#000000',
  '#D5DEDB': '#000000',
  '#397F78': '#003F3A',
  '#315B57': '#003F3A',
  '#718C87': '#222222',
  '#777777': '#222222',
  '#333333': '#000000',
  '#8BC7BD': '#003F3A',
  '#40534C': '#000000',
};

// =====================================================
// PALETA DO TEMA ESCURO
// =====================================================

const CORES_TEMA_ESCURO = {
  '#FFFFFF': '#2B3B36',
  '#EAF6F3': '#22302C',
  '#F2F6F5': '#22302C',
  '#F5F9F7': '#16211E',
  '#E5ECE9': '#40534C',
  '#D5DEDB': '#40534C',
  '#397F78': '#7FC1B4',
  '#315B57': '#EDF3F1',
  '#718C87': '#A9B6B2',
  '#777777': '#A9B6B2',
  '#333333': '#EDF3F1',
  '#8BC7BD': '#7FC1B4',
  '#003F3A': '#7FC1B4',
  '#40534C': '#40534C',
};

// =====================================================
// PALETA DE ALTO CONTRASTE ESCURO
// =====================================================

const CORES_ALTO_CONTRASTE_ESCURO = {
  fundos: {
    '#16211E': '#050B09',
    '#2B3B36': '#111F1A',
    '#22302C': '#14231E',
    '#EAF6F3': '#14231E',
    '#F2F6F5': '#14231E',
    '#F5F9F7': '#050B09',
    '#397F78': '#111F1A',
    '#315B57': '#111F1A',
  },

  textos: {
    '#FFFFFF': '#FFFFFF',
    '#EDF3F1': '#FFFFFF',
    '#A9B6B2': '#E0ECE7',
    '#7FC1B4': '#A8FFE8',
    '#7FC1A0': '#A8FFE8',
    '#333333': '#FFFFFF',
    '#315B57': '#FFFFFF',
    '#397F78': '#A8FFE8',
    '#718C87': '#E0ECE7',
    '#777777': '#E0ECE7',
    '#003F3A': '#A8FFE8',
    '#8BC7BD': '#A8FFE8',
  },

  bordas: {
    '#40534C': '#C5DED4',
    '#E5ECE9': '#C5DED4',
    '#D5DEDB': '#C5DED4',
    '#397F78': '#C5DED4',
    '#315B57': '#C5DED4',
  },
};

// =====================================================
// AJUSTE DE CORES
// =====================================================

function ajustarCor(
  cor,
  altoContraste,
  temaEscuro = false,
  propriedade = 'color'
) {
  if (typeof cor !== 'string') return cor;

  const chave = cor.toUpperCase();

  if (temaEscuro) {
    const corEscura = CORES_TEMA_ESCURO[chave] || chave;

    if (!altoContraste) {
      return corEscura;
    }

    const paleta = CORES_ALTO_CONTRASTE_ESCURO;

    if (propriedade === 'backgroundColor') {
      return paleta.fundos[corEscura] || corEscura;
    }

    if (propriedade === 'borderColor') {
      return paleta.bordas[corEscura] || corEscura;
    }

    return paleta.textos[corEscura] || corEscura;
  }

  if (altoContraste) {
    return CORES_ALTO_CONTRASTE_CLARO[chave] || chave;
  }

  return chave;
}

// =====================================================
// AJUSTE VISUAL DE ESTILOS
// =====================================================

function ajustarEstiloVisual(
  estilo,
  altoContraste,
  temaEscuro = false
) {
  const estiloBase = StyleSheet.flatten(estilo) || {};
  const estiloAjustado = { ...estiloBase };

  ['color', 'backgroundColor', 'borderColor'].forEach(
    (propriedade) => {
      if (estiloAjustado[propriedade]) {
        estiloAjustado[propriedade] = ajustarCor(
          estiloAjustado[propriedade],
          altoContraste,
          temaEscuro,
          propriedade
        );
      }
    }
  );

  return estiloAjustado;
}

// =====================================================
// AJUSTE DE ACESSIBILIDADE DO TEXTO
// =====================================================

function ajustarEstiloTexto(
  estilo,
  tamanhoTexto,
  altoContraste,
  temaEscuro = false
) {
  const estiloBase = StyleSheet.flatten(estilo) || {};

  const estiloAjustado = ajustarEstiloVisual(
    estiloBase,
    altoContraste,
    temaEscuro
  );

  if (
    tamanhoTexto !== 'aumentado' ||
    typeof estiloBase.fontSize !== 'number'
  ) {
    return estiloAjustado;
  }

  return {
    ...estiloAjustado,
    fontSize: Math.round(estiloBase.fontSize * 1.2),

    ...(typeof estiloBase.lineHeight === 'number'
      ? {
          lineHeight: Math.round(
            estiloBase.lineHeight * 1.2
          ),
        }
      : {}),
  };
}

// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================

export default function Configuracoes({
  onVoltar,
  configuracoes,
  onSalvarConfiguracoes,
  carregando,

  leituraEmVozAlta: leituraEmVozAltaAtiva = false,
  onLerTexto,
  onAbrirTrocarSenha,

  temaEscuro: temaEscuroInicial = false,
  altoContraste: altoContrasteInicial = false,

  onPararLeitura,
}) {
  const [salvando, setSalvando] = useState(false);
  const [tamanhoTexto, setTamanhoTexto] = useState('normal');

  const [altoContraste, setAltoContraste] = useState(
    altoContrasteInicial
  );

  const [leituraEmVozAlta, setLeituraEmVozAlta] = useState(false);

  const [temaEscuro, setTemaEscuro] = useState(
    temaEscuroInicial
  );

  // =====================================================
  // HELPERS VISUAIS
  // =====================================================

  const texto = (estilo) =>
    ajustarEstiloTexto(
      estilo,
      tamanhoTexto,
      altoContraste,
      temaEscuro
    );

  const visual = (estilo) =>
    ajustarEstiloVisual(
      estilo,
      altoContraste,
      temaEscuro
    );

  const cor = (valor) =>
    ajustarCor(valor, altoContraste, temaEscuro);

  const fundoPagina = temaEscuro
    ? altoContraste ? '#050B09' : '#16211E'
    : altoContraste ? '#FFFFFF' : '#F5F9F7';

  const fundoCard = temaEscuro
    ? altoContraste ? '#111F1A' : '#2B3B36'
    : '#FFFFFF';

  const fundoCaixa = temaEscuro
    ? altoContraste ? '#14231E' : '#22302C'
    : altoContraste ? '#FFFFFF' : '#EAF6F3';

  const corBorda = temaEscuro
    ? altoContraste ? '#C5DED4' : '#40534C'
    : altoContraste ? '#000000' : '#E5ECE9';

  const fundoDestaque = altoContraste
    ? temaEscuro ? '#245B4B' : '#003F3A'
    : temaEscuro ? '#315B57' : '#397F78';

  const bordaDestaque = altoContraste
    ? temaEscuro ? '#A8FFE8' : '#000000'
    : fundoDestaque;

  const corSwitchDesativado = altoContraste
    ? temaEscuro ? '#718C87' : '#333333'
    : temaEscuro ? '#40534C' : '#D5DEDB';

  const corSwitchAtivado = altoContraste
    ? temaEscuro ? '#A8FFE8' : '#003F3A'
    : temaEscuro ? '#7FC1B4' : '#00574F';

  // =====================================================
  // ESTILOS DAS OPÇÕES DE TAMANHO
  // =====================================================

  const estiloOpcaoTamanho = (selecionado) => ({
    flex: 1,
    minHeight: 48,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,

    backgroundColor: selecionado
      ? fundoDestaque
      : fundoCaixa,

    borderWidth: selecionado
      ? 3
      : altoContraste ? 2 : 1,

    borderColor: selecionado
      ? bordaDestaque
      : corBorda,
  });

  const corTextoOpcao = (selecionado) => {
    if (selecionado) return '#FFFFFF';

    if (temaEscuro) return '#FFFFFF';

    return altoContraste ? '#003F3A' : '#315B57';
  };

  // =====================================================
  // ESTILOS DOS CARTÕES
  // =====================================================

  const estiloCartao = {
    backgroundColor: fundoCard,
    borderWidth: altoContraste ? 2 : 1,
    borderColor: corBorda,
    borderRadius: 14,
    padding: 18,
    marginTop: 20,
  };

  const estiloDivisoria = {
    height: altoContraste ? 2 : 1,
    backgroundColor: corBorda,
    marginBottom: 16,
  };

  const estiloIconeSecao = {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: fundoCaixa,
    alignItems: 'center',
    justifyContent: 'center',
    ...(altoContraste
      ? {
          borderWidth: 2,
          borderColor: corBorda,
        }
      : {}),
  };

  // =====================================================
  // ATUALIZAÇÃO DAS CONFIGURAÇÕES
  // =====================================================

  useEffect(() => {
    if (configuracoes) {
      setTamanhoTexto(
        configuracoes.tamanho_texto || 'normal'
      );

      setAltoContraste(
        configuracoes.alto_contraste || false
      );

      setTemaEscuro(
        configuracoes.tema === 'escuro'
      );

      setLeituraEmVozAlta(
        configuracoes.leitura_em_voz_alta || false
      );
    }
  }, [configuracoes]);

  // =====================================================
  // SALVAMENTO GENÉRICO
  // =====================================================

  const atualizarConfiguracao = async (alteracao) => {
    if (salvando) return;

    setSalvando(true);

    try {
      const sucesso = await onSalvarConfiguracoes(alteracao);

      if (!sucesso) {
        Alert.alert(
          'Não foi possível salvar',
          'Sua preferência não foi alterada. Tente novamente.'
        );
      }
    } finally {
      setSalvando(false);
    }
  };

  // =====================================================
  // ALTERAR TAMANHO DO TEXTO
  // =====================================================

  const alterarTamanhoTexto = async (novoTamanho) => {
    if (novoTamanho === tamanhoTexto || salvando) {
      return;
    }

    const tamanhoAnterior = tamanhoTexto;

    setSalvando(true);
    setTamanhoTexto(novoTamanho);

    try {
      const sucesso = await onSalvarConfiguracoes({
        tamanho_texto: novoTamanho,
      });

      if (!sucesso) {
        setTamanhoTexto(tamanhoAnterior);

        Alert.alert(
          'Não foi possível salvar',
          'Sua preferência não foi alterada. Tente novamente.'
        );
      }
    } finally {
      setSalvando(false);
    }
  };

  // =====================================================
  // ALTERAR ALTO CONTRASTE
  // =====================================================

  const alterarAltoContraste = async (valor) => {
    if (salvando) return;

    const valorAnterior = altoContraste;

    setSalvando(true);
    setAltoContraste(valor);

    try {
      const sucesso = await onSalvarConfiguracoes({
        alto_contraste: valor,
      });

      if (!sucesso) {
        setAltoContraste(valorAnterior);

        Alert.alert(
          'Não foi possível salvar',
          'Sua preferência não foi alterada. Tente novamente.'
        );
      }
    } finally {
      setSalvando(false);
    }
  };

  // =====================================================
  // ALTERAR LEITURA EM VOZ ALTA
  // =====================================================

  const alterarLeituraEmVozAlta = async (valor) => {
    if (salvando) return;

    const valorAnterior = leituraEmVozAlta;

    setSalvando(true);
    setLeituraEmVozAlta(valor);

    try {
      const sucesso = await onSalvarConfiguracoes({
        leitura_em_voz_alta: valor,
      });

      if (!sucesso) {
        setLeituraEmVozAlta(valorAnterior);

        Alert.alert(
          'Não foi possível salvar',
          'Sua preferência não foi alterada. Tente novamente.'
        );
      }
    } finally {
      setSalvando(false);
    }
  };

  // =====================================================
  // ALTERAR TEMA
  // =====================================================

  const alterarTemaEscuro = async (valor) => {
    if (salvando) return;

    const valorAnterior = temaEscuro;

    setSalvando(true);
    setTemaEscuro(valor);

    try {
      const sucesso = await onSalvarConfiguracoes({
        tema: valor ? 'escuro' : 'claro',
      });

      if (!sucesso) {
        setTemaEscuro(valorAnterior);

        Alert.alert(
          'Não foi possível salvar',
          'Sua preferência não foi alterada. Tente novamente.'
        );
      }
    } finally {
      setSalvando(false);
    }
  };

  // =====================================================
  // TEXTO COMPLETO PARA LEITURA
  // =====================================================

  const conteudoCompleto = [
    'Tela de configurações.',
    'Personalize sua experiência no aplicativo.',
    'Seção de acessibilidade.',
    'Recursos para facilitar o uso do aplicativo.',
    'Tamanho do texto. Escolha o tamanho de texto mais confortável para você.',
    'As opções disponíveis são normal e aumentado.',
    'Alto contraste. Aumenta a diferença entre cores e elementos visuais.',
    'Leitura em voz alta. Permite ouvir textos e informações do aplicativo.',
    'Suas preferências são salvas na sua conta e permanecem disponíveis quando você entrar novamente no aplicativo.',
    'Seção de segurança.',
    'Trocar senha. Altere a senha de acesso à sua conta.',
    'Tema escuro. Usa cores escuras para diminuir o brilho da tela.',
  ].join(' ');

  // =====================================================
  // CARREGAMENTO
  // =====================================================

  if (carregando) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          paddingVertical: 50,
          backgroundColor: fundoPagina,
        }}
      >
        <ActivityIndicator
          size="large"
          color={cor('#397F78')}
        />

        <Text
          style={texto({
            marginTop: 12,
            color: '#718C87',
            fontSize: 13,
          })}
        >
          Carregando suas configurações...
        </Text>
      </View>
    );
  }

  // =====================================================
  // TELA PRINCIPAL
  // =====================================================

  return (
  <ScrollView
    style={[
      styles.page,
      {
        flex: 1,
        backgroundColor: fundoPagina,
      },
    ]}
    contentContainerStyle={{
      paddingBottom: 30,
    }}
    showsVerticalScrollIndicator={false}
  >
      {/* CABEÇALHO */}

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginBottom: 10,
        }}
      >
        <TouchableOpacity
          onPress={onVoltar}
          style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            backgroundColor: fundoCaixa,
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 12,
            borderWidth: altoContraste ? 2 : 0,
            borderColor: corBorda,
          }}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={cor('#397F78')}
          />
        </TouchableOpacity>

        <Text style={texto(styles.pageTitle)}>
          Configurações
        </Text>
      </View>

      <Text style={texto(styles.sectionDescription)}>
        Personalize sua experiência no aplicativo.
      </Text>

      {/* LEITURA DA TELA */}

      {leituraEmVozAltaAtiva && onLerTexto ? (
        <View style={estilosLeitura.container}>
          <TouchableOpacity
            style={visual(estilosLeitura.botao)}
            onPress={() => onLerTexto(conteudoCompleto)}
          >
            <Ionicons
              name="volume-high"
              size={17}
              color={cor('#003F3A')}
            />

            <Text style={texto(estilosLeitura.textoBotao)}>
              Ouvir conteúdo completo
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              visual(estilosLeitura.botao),
              {
                backgroundColor: fundoCaixa,
                borderWidth: altoContraste ? 2 : 0,
                borderColor: corBorda,
              },
            ]}
            onPress={onPararLeitura}
          >
            <Ionicons
              name="stop-circle-outline"
              size={17}
              color={cor('#003F3A')}
            />

            <Text style={texto(estilosLeitura.textoBotao)}>
              Parar
            </Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {/* SEÇÃO DE ACESSIBILIDADE */}

      <View style={estiloCartao}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            marginBottom: 14,
          }}
        >
          <View style={estiloIconeSecao}>
            <Ionicons
              name="accessibility-outline"
              size={25}
              color={cor('#397F78')}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text
              style={texto({
                fontSize: 17,
                fontWeight: '700',
                color: '#315B57',
              })}
            >
              Acessibilidade
            </Text>

            <Text
              style={texto({
                fontSize: 12,
                color: '#718C87',
                marginTop: 3,
              })}
            >
              Recursos para facilitar o uso do aplicativo.
            </Text>
          </View>
        </View>

        <View style={estiloDivisoria} />

        {/* TAMANHO DO TEXTO */}

        <View style={{ marginBottom: 20 }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              marginBottom: 10,
            }}
          >
            <Ionicons
              name="text-outline"
              size={22}
              color={cor('#397F78')}
            />

            <Text
              style={texto({
                flex: 1,
                fontSize: 14,
                fontWeight: '600',
                color: '#333333',
              })}
            >
              Tamanho do texto
            </Text>
          </View>

          <Text
            style={texto({
              fontSize: 12,
              color: '#777777',
              marginBottom: 10,
              lineHeight: 18,
            })}
          >
            Escolha o tamanho de texto mais confortável para você.
          </Text>

          <View
            style={{
              flexDirection: 'row',
              gap: 10,
            }}
          >
            {/* NORMAL */}

            <TouchableOpacity
              disabled={salvando}
              onPress={() => alterarTamanhoTexto('normal')}
              style={estiloOpcaoTamanho(
                tamanhoTexto === 'normal'
              )}
              accessibilityRole="radio"
              accessibilityState={{
                selected: tamanhoTexto === 'normal',
              }}
            >
              {tamanhoTexto === 'normal' && (
                <Ionicons
                  name="checkmark-circle"
                  size={18}
                  color="#FFFFFF"
                />
              )}

              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '700',
                  color: corTextoOpcao(
                    tamanhoTexto === 'normal'
                  ),
                }}
              >
                Normal
              </Text>
            </TouchableOpacity>

            {/* AUMENTADO */}

            <TouchableOpacity
              disabled={salvando}
              onPress={() => alterarTamanhoTexto('aumentado')}
              style={estiloOpcaoTamanho(
                tamanhoTexto === 'aumentado'
              )}
              accessibilityRole="radio"
              accessibilityState={{
                selected: tamanhoTexto === 'aumentado',
              }}
            >
              {tamanhoTexto === 'aumentado' && (
                <Ionicons
                  name="checkmark-circle"
                  size={18}
                  color="#FFFFFF"
                />
              )}

              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '700',
                  color: corTextoOpcao(
                    tamanhoTexto === 'aumentado'
                  ),
                }}
              >
                Aumentado
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={estiloDivisoria} />

        {/* ALTO CONTRASTE */}

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            marginBottom: 18,
          }}
        >
          <Ionicons
            name="contrast-outline"
            size={22}
            color={cor('#397F78')}
          />

          <View style={{ flex: 1 }}>
            <Text
              style={texto({
                fontSize: 14,
                fontWeight: '600',
                color: '#333333',
              })}
            >
              Alto contraste
            </Text>

            <Text
              style={texto({
                fontSize: 12,
                color: '#777777',
                marginTop: 4,
                lineHeight: 18,
              })}
            >
              Aumenta a diferença entre cores e elementos visuais.
            </Text>
          </View>

          <Switch
            value={altoContraste}
            onValueChange={alterarAltoContraste}
            disabled={salvando}
            trackColor={{
              false: corSwitchDesativado,
              true: corSwitchAtivado,
            }}
            thumbColor={
              altoContraste ? '#FFFFFF' : '#F4F4F4'
            }
          />
        </View>

        <View style={estiloDivisoria} />

        {/* LEITURA EM VOZ ALTA */}

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <Ionicons
            name="volume-high-outline"
            size={22}
            color={cor('#397F78')}
          />

          <View style={{ flex: 1 }}>
            <Text
              style={texto({
                fontSize: 14,
                fontWeight: '600',
                color: '#333333',
              })}
            >
              Leitura em voz alta
            </Text>

            <Text
              style={texto({
                fontSize: 12,
                color: '#777777',
                marginTop: 4,
                lineHeight: 18,
              })}
            >
              Permite ouvir textos e informações do aplicativo.
            </Text>
          </View>

          <Switch
            value={leituraEmVozAlta}
            onValueChange={alterarLeituraEmVozAlta}
            disabled={salvando}
            trackColor={{
              false: corSwitchDesativado,
              true: corSwitchAtivado,
            }}
            thumbColor={
              leituraEmVozAlta ? '#FFFFFF' : '#F4F4F4'
            }
          />
        </View>

        <View style={estiloDivisoria} />

        {/* TEMA ESCURO */}

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <Ionicons
            name="moon-outline"
            size={22}
            color={cor('#397F78')}
          />

          <View style={{ flex: 1 }}>
            <Text
              style={texto({
                fontSize: 14,
                fontWeight: '600',
                color: '#333333',
              })}
            >
              Tema escuro
            </Text>

            <Text
              style={texto({
                fontSize: 12,
                color: '#777777',
                marginTop: 4,
                lineHeight: 18,
              })}
            >
              Usa cores escuras para diminuir o brilho da tela.
            </Text>
          </View>

          <Switch
            value={temaEscuro}
            onValueChange={alterarTemaEscuro}
            disabled={salvando}
            trackColor={{
              false: corSwitchDesativado,
              true: corSwitchAtivado,
            }}
            thumbColor={
              temaEscuro ? '#FFFFFF' : '#F4F4F4'
            }
          />
        </View>
      </View>

      {/* SEÇÃO DE SEGURANÇA */}

      <View style={estiloCartao}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            marginBottom: 14,
          }}
        >
          <View style={estiloIconeSecao}>
            <Ionicons
              name="shield-checkmark-outline"
              size={25}
              color={cor('#397F78')}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text
              style={texto({
                fontSize: 17,
                fontWeight: '700',
                color: '#315B57',
              })}
            >
              Segurança
            </Text>

            <Text
              style={texto({
                fontSize: 12,
                color: '#718C87',
                marginTop: 3,
              })}
            >
              Proteja o acesso à sua conta.
            </Text>
          </View>
        </View>

        <View style={estiloDivisoria} />

        {/* TROCAR SENHA */}

        <TouchableOpacity
          onPress={onAbrirTrocarSenha}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
          }}
          accessibilityRole="button"
          accessibilityLabel="Trocar senha"
        >
          <Ionicons
            name="lock-closed-outline"
            size={22}
            color={cor('#397F78')}
          />

          <View style={{ flex: 1 }}>
            <Text
              style={texto({
                fontSize: 14,
                fontWeight: '600',
                color: '#333333',
              })}
            >
              Trocar senha
            </Text>

            <Text
              style={texto({
                fontSize: 12,
                color: '#777777',
                marginTop: 4,
                lineHeight: 18,
              })}
            >
              Altere a senha de acesso à sua conta.
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={20}
            color={cor('#397F78')}
          />
        </TouchableOpacity>
      </View>

      {/* INDICADOR DE SALVAMENTO */}

      {salvando && (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: 16,
            gap: 8,
          }}
        >
          <ActivityIndicator
            size="small"
            color={cor('#397F78')}
          />

          <Text
            style={texto({
              fontSize: 12,
              color: '#718C87',
            })}
          >
            Salvando suas preferências...
          </Text>
        </View>
      )}

      {/* INFORMAÇÃO */}

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: 10,
          marginTop: 18,
          paddingHorizontal: 4,
        }}
      >
        <Ionicons
          name="information-circle-outline"
          size={19}
          color={cor('#718C87')}
        />

        <Text
          style={texto({
            flex: 1,
            fontSize: 12,
            color: '#718C87',
            lineHeight: 18,
          })}
        >
          Suas preferências são salvas na sua conta e permanecem
          disponíveis quando você entrar novamente no aplicativo.
        </Text>
      </View>
    </ScrollView>
  );
}

// =====================================================
// ESTILOS DA LEITURA EM VOZ ALTA
// =====================================================

const estilosLeitura = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 14,
    marginBottom: 4,
  },

  botao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#EAF6F3',
  },

  textoBotao: {
    fontSize: 12,
    fontWeight: '600',
    color: '#003F3A',
  },
});

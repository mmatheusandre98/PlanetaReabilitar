
import React from 'react';

import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { Image as ExpoImage } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';

import {
  corDoTema,
  fundoDoTema,
  cardDoTema,
  caixaDoTema,
} from '../utils/tema';

import styles from '../styles/estilos';

// =====================================================
// CORES DE DESTAQUE
// =====================================================

const CORES_DESTAQUE = [
  '#397F78',
  '#27836F',
  '#75B9A9',
  '#8BC7BD',
  '#237A4B',
  '#00574F',
];

const CORES_DESTAQUE_CLARO = '#003F3A';
const CORES_DESTAQUE_ESCURO = '#7FFFD4';

// =====================================================
// PALETA DE TEXTOS PARA TEMA ESCURO
// =====================================================

const TEXTOS_TEMA_ESCURO = {
  principal: '#F4F8F6',
  secundario: '#D0DCD7',
  auxiliar: '#C0CEC8',
  destaque: '#7FC1B4',
};

// =====================================================
// AJUSTE DO TAMANHO DOS TEXTOS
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
          lineHeight: Math.round(
            estiloBase.lineHeight * 1.2
          ),
        }
      : {}),
  };
}

// =====================================================
// CÁLCULO DE LUMINÂNCIA
// =====================================================

function obterLuminancia(cor) {
  if (typeof cor !== 'string') return null;

  let hex = cor.replace('#', '');

  if (hex.length === 3) {
    hex = hex
      .split('')
      .map((letra) => letra + letra)
      .join('');
  }

  if (!/^[0-9A-Fa-f]{6}$/.test(hex)) {
    return null;
  }

  const valores = [
    parseInt(hex.substring(0, 2), 16),
    parseInt(hex.substring(2, 4), 16),
    parseInt(hex.substring(4, 6), 16),
  ].map((valor) => {
    const normalizado = valor / 255;

    return normalizado <= 0.03928
      ? normalizado / 12.92
      : Math.pow(
          (normalizado + 0.055) / 1.055,
          2.4
        );
  });

  return (
    0.2126 * valores[0] +
    0.7152 * valores[1] +
    0.0722 * valores[2]
  );
}

// =====================================================
// CORES DOS TEXTOS
// =====================================================

function obterCorTexto(
  corOriginal,
  temaEscuro,
  altoContraste
) {
  if (typeof corOriginal !== 'string') {
    return temaEscuro ? '#FFFFFF' : '#244B43';
  }

  const original = corOriginal.toUpperCase();

  if (temaEscuro && altoContraste) {
    if (CORES_DESTAQUE.includes(original)) {
      return CORES_DESTAQUE_ESCURO;
    }

    if (original === '#B7791F') {
      return '#FFD27A';
    }

    return '#FFFFFF';
  }

  if (!temaEscuro && altoContraste) {
    if (CORES_DESTAQUE.includes(original)) {
      return CORES_DESTAQUE_CLARO;
    }

    if (original === '#B7791F') {
      return '#6B3D00';
    }

    return '#000000';
  }

  if (temaEscuro) {
    // Cores de destaque permanecem em verde-água.
    if (CORES_DESTAQUE.includes(original)) {
      return TEXTOS_TEMA_ESCURO.destaque;
    }

    if (original === '#B7791F') {
      return '#FFD27A';
    }

    // Informações secundárias recebem cinza claro.
    if (
      [
        '#64748B',
        '#777777',
        '#718C87',
        '#71847E',
        '#8A9B97',
        '#91A9A3',
        '#9AAEAA',
      ].includes(original)
    ) {
      return TEXTOS_TEMA_ESCURO.auxiliar;
    }

    // Demais textos recebem branco suave.
    return TEXTOS_TEMA_ESCURO.principal;
  }

  const corConvertida = corDoTema(
    original,
    false,
    false
  );

  const luminancia = obterLuminancia(corConvertida);

  if (
    luminancia !== null &&
    luminancia > 0.78
  ) {
    return '#244B43';
  }

  return corConvertida || '#244B43';
}

// =====================================================
// AJUSTE DE CORES EM ALTO CONTRASTE
// =====================================================

function ajustarCores(
  estilo,
  altoContraste,
  temaEscuro = false
) {
  const estiloBase = StyleSheet.flatten(estilo) || {};

  if (!altoContraste) {
    return estiloBase;
  }

  const estiloAjustado = { ...estiloBase };

  const propriedadesDeFundo = [
    'backgroundColor',
  ];

  const propriedadesDeBorda = [
    'borderColor',
    'borderTopColor',
    'borderBottomColor',
    'borderLeftColor',
    'borderRightColor',
  ];

  propriedadesDeFundo.forEach((propriedade) => {
    const valor = estiloAjustado[propriedade];

    if (typeof valor !== 'string') return;

    const corOriginal = valor.toUpperCase();

    if (
      temaEscuro &&
      [
        '#FFFFFF',
        '#EAF6F3',
        '#EAF2F0',
        '#DCEFE9',
        '#D1EAE3',
        '#D5E8E2',
        '#DCEBE6',
        '#DFECE7',
        '#E7EFEC',
        '#C8E4DB',
      ].includes(corOriginal)
    ) {
      estiloAjustado[propriedade] = '#111F1A';
    }

    if (!temaEscuro) {
      const luminancia = obterLuminancia(corOriginal);

      if (
        luminancia !== null &&
        luminancia > 0.85 &&
        corOriginal !== '#FFFFFF'
      ) {
        estiloAjustado[propriedade] = '#FFFFFF';
      }
    }
  });

  propriedadesDeBorda.forEach((propriedade) => {
    estiloAjustado[propriedade] = temaEscuro
      ? '#FFFFFF'
      : '#000000';
  });

  return estiloAjustado;
}

// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================

export default function DetalhesNoticia({
  noticia,
  onVoltar,
  tamanhoTexto = 'normal',
  leituraEmVozAlta = false,
  onLerTexto,
  onPararLeitura,
  temaEscuro = false,
  altoContraste = false,
}) {
  if (!noticia) return null;

  // =====================================================
  // FUNÇÕES DE TEMA
  // =====================================================

  const visual = (estilo) =>
    ajustarCores(
      estilo,
      altoContraste,
      temaEscuro
    );

  const cartao = (estilo) => [
    visual(estilo),
    {
      backgroundColor: cardDoTema(
        temaEscuro,
        altoContraste
      ),

      ...(altoContraste
        ? {
            borderWidth: 2,
            borderColor: temaEscuro
              ? '#FFFFFF'
              : '#000000',
          }
        : {}),
    },
  ];

  const caixa = (estilo) => [
    visual(estilo),
    {
      backgroundColor: caixaDoTema(
        temaEscuro,
        altoContraste
      ),

      ...(altoContraste
        ? {
            borderWidth: 1,
            borderColor: temaEscuro
              ? '#FFFFFF'
              : '#000000',
          }
        : {}),
    },
  ];

  const texto = (estilo, corPadrao = '#333333') => {
    const estiloBase = ajustarEstiloTexto(
      estilo,
      tamanhoTexto
    );

    const base = StyleSheet.flatten(estiloBase) || {};

    return {
      ...base,
      color: obterCorTexto(
        base.color || corPadrao,
        temaEscuro,
        altoContraste
      ),
      ...(temaEscuro && !altoContraste
        ? { opacity: 1 }
        : {}),
    };
  };

  const cor = (original) =>
    obterCorTexto(
      original,
      temaEscuro,
      altoContraste
    );

  // =====================================================
  // CORES DOS ELEMENTOS
  // =====================================================

  const fundo = fundoDoTema(
    temaEscuro,
    altoContraste
  );

  const corDestaque = altoContraste
    ? temaEscuro
      ? '#7FFFD4'
      : '#003F3A'
    : cor('#397F78');

  const borda = altoContraste
    ? temaEscuro
      ? '#FFFFFF'
      : '#000000'
    : temaEscuro
      ? '#40534C'
      : 'transparent';

  // =====================================================
  // DADOS DA NOTÍCIA
  // =====================================================

  const ehEvento = noticia.tipo === 'evento';

  const textoCompleto =
    noticia.texto_completo?.trim() ||
    noticia.descricao ||
    '';

  const conteudoParaLeitura = [
    ehEvento ? 'Evento.' : 'Notícia.',
    noticia.categoria ||
      (ehEvento ? 'Sem categoria' : ''),
    noticia.data
      ? `${ehEvento ? 'Data do evento:' : 'Data:'} ${noticia.data}`
      : '',
    ehEvento && noticia.hora
      ? `Horário: ${noticia.hora}`
      : '',
    ehEvento && noticia.local
      ? `Local: ${noticia.local}`
      : '',
    noticia.titulo
      ? `Título: ${noticia.titulo}`
      : '',
    noticia.descricao
      ? `Descrição: ${noticia.descricao}`
      : '',
    textoCompleto !== noticia.descricao
      ? textoCompleto
      : '',
  ]
    .filter(Boolean)
    .join('. ');

  // =====================================================
  // LEITURA EM VOZ ALTA
  // =====================================================

  const renderizarControlesLeitura = () => {
    if (!leituraEmVozAlta || !onLerTexto) {
      return null;
    }

    return (
      <View
        style={[
          estilosLeitura.container,
          {
            backgroundColor: 'transparent',
          },
        ]}
      >
        <TouchableOpacity
          style={caixa(estilosLeitura.botao)}
          onPress={() =>
            onLerTexto(conteudoParaLeitura)
          }
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Ouvir conteúdo completo"
        >
          <Ionicons
            name="volume-high"
            size={18}
            color={corDestaque}
          />

          <Text
            style={texto(
              estilosLeitura.textoBotao,
              '#397F78'
            )}
          >
            Ouvir conteúdo completo
          </Text>
        </TouchableOpacity>

        {onPararLeitura ? (
          <TouchableOpacity
            style={caixa(estilosLeitura.botao)}
            onPress={onPararLeitura}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Parar leitura"
          >
            <Ionicons
              name="stop-circle-outline"
              size={18}
              color={cor('#718C87')}
            />

            <Text
              style={texto(
                estilosLeitura.textoBotao,
                '#718C87'
              )}
            >
              Parar
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>
    );
  };

  // =====================================================
  // RENDERIZAÇÃO
  // =====================================================

  return (
    <View
      style={[
        visual(styles.newsDetails),
        {
          flex: 1,
          backgroundColor: fundo,
        },
      ]}
    >
      {/* BOTÃO VOLTAR */}

      <TouchableOpacity
        style={[
          caixa(styles.newsBackButton),
          {
            borderColor: borda,
          },
        ]}
        onPress={onVoltar}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Voltar"
      >
        <Ionicons
          name="arrow-back"
          size={22}
          color={corDestaque}
        />

        <Text
          style={texto(
            styles.newsBackText,
            '#397F78'
          )}
        >
          Voltar
        </Text>
      </TouchableOpacity>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 20,
        }}
      >
        {/* IMAGEM */}

        {noticia.imagem ? (
          <ExpoImage
            source={{ uri: noticia.imagem }}
            style={styles.newsDetailsImage}
            contentFit="cover"
          />
        ) : null}

        {/* CONTEÚDO PRINCIPAL */}

        <View
          style={cartao(styles.newsDetailsContent)}
        >
          {/* CATEGORIA */}

          <Text
            style={[
              texto(
                styles.newsCategory,
                '#397F78'
              ),
              {
                color: corDestaque,
              },
            ]}
          >
            {noticia.categoria ||
              (ehEvento
                ? 'EVENTO'
                : 'SEM CATEGORIA')}
          </Text>

          {/* DATA */}

          {noticia.data ? (
            <Text
              style={texto(
                styles.newsDate,
                '#777777'
              )}
            >
              {ehEvento ? 'Data do evento: ' : ''}
              {noticia.data}
            </Text>
          ) : null}

          {/* HORÁRIO */}

          {ehEvento && noticia.hora ? (
            <Text
              style={texto(
                styles.newsDate,
                '#777777'
              )}
            >
              Horário: {noticia.hora}
            </Text>
          ) : null}

          {/* LOCAL */}

          {ehEvento && noticia.local ? (
            <Text
              style={texto(
                styles.newsDate,
                '#777777'
              )}
            >
              Local: {noticia.local}
            </Text>
          ) : null}

          {/* TÍTULO */}

          <Text
            style={[
              texto(
                styles.newsDetailsTitle,
                '#333333'
              ),
              temaEscuro && !altoContraste
                ? {
                    color: TEXTOS_TEMA_ESCURO.principal,
                  }
                : {},
            ]}
          >
            {noticia.titulo}
          </Text>

          {/* DESCRIÇÃO */}

          {noticia.descricao ? (
            <Text
              style={[
                texto(
                  styles.newsDetailsDescription,
                  '#444444'
                ),
                temaEscuro && !altoContraste
                  ? {
                      color: TEXTOS_TEMA_ESCURO.secundario,
                    }
                  : {},
              ]}
            >
              {noticia.descricao}
            </Text>
          ) : null}

          {/* TEXTO COMPLETO */}

          {textoCompleto ? (
            <Text
              style={[
                texto({
                  fontSize: 15,
                  lineHeight: 25,
                  color: '#444444',
                  marginTop: 20,
                  textAlign: 'justify',
                }),
                temaEscuro && !altoContraste
                  ? {
                      color: TEXTOS_TEMA_ESCURO.principal,
                    }
                  : {},
              ]}
            >
              {textoCompleto}
            </Text>
          ) : null}

          {/* LEITURA EM VOZ ALTA */}

          {renderizarControlesLeitura()}
        </View>
      </ScrollView>
    </View>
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
    marginTop: 20,
    marginBottom: 20,
  },

  botao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 8,
  },

  textoBotao: {
    fontSize: 12,
    fontWeight: '600',
    color: '#397F78',
  },
});

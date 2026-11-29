import React, { useState } from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { Image as ExpoImage } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';

import styles from '../styles/estilos';

// =====================================================
// PALETA DE ALTO CONTRASTE - TEMA CLARO
// =====================================================

const CORES_ALTO_CONTRASTE = {
  '#EAF6F3': '#FFFFFF',
  '#D1EAE3': '#000000',
  '#397F78': '#003F3A',
  '#315B57': '#002B27',
  '#75B9A9': '#00574F',
  '#718C87': '#222222',
  '#E5ECE9': '#000000',
  '#777777': '#222222',
  '#FFFFFF': '#FFFFFF',
  '#333333': '#000000',
  '#999999': '#222222',
  '#003F3A': '#003F3A',
  '#002B27': '#002B27',
};

// =====================================================
// PALETA DO TEMA ESCURO
// =====================================================

const CORES_TEMA_ESCURO = {
  fundos: {
    '#FFFFFF': '#2B3B36',
    '#F5F9F7': '#16211E',
    '#F7FAF9': '#16211E',
    '#F4F8F6': '#243330',
    '#EAF6F3': '#22302C',
    '#D1EAE3': '#22302C',
    '#E5ECE9': '#31403C',
    '#EAF1EE': '#22302C',
  },

  textos: {
    '#333333': '#EDF3F1',
    '#315B57': '#DCEBE6',
    '#718C87': '#A9B6B2',
    '#777777': '#A9B6B2',
    '#397F78': '#7FC1B4',
    '#003F3A': '#C8E6DF',
    '#002B27': '#C8E6DF',
    '#75B9A9': '#7FC1B4',
    '#D1EAE3': '#C8E6DF',
    '#FFFFFF': '#FFFFFF',
    '#999999': '#A9B6B2',
  },

  bordas: {
    '#E5ECE9': '#40534C',
    '#EAF6F3': '#40534C',
    '#FFFFFF': '#40534C',
    '#D1EAE3': '#40534C',
  },
};

// =====================================================
// ALTO CONTRASTE - TEMA ESCURO
// =====================================================

const CORES_ALTO_CONTRASTE_ESCURO = {
  fundos: {
    '#16211E': '#050B09',
    '#F5F9F7': '#050B09',
    '#F7FAF9': '#050B09',
    '#FFFFFF': '#111F1A',
    '#F4F8F6': '#14231E',
    '#EAF6F3': '#14231E',
    '#D1EAE3': '#14231E',
    '#E5ECE9': '#14231E',
    '#EAF1EE': '#14231E',
    '#22302C': '#14231E',
    '#2B3B36': '#111F1A',
    '#243330': '#14231E',
    '#31403C': '#14231E',
  },

  textos: {
    '#333333': '#FFFFFF',
    '#315B57': '#FFFFFF',
    '#718C87': '#E0ECE7',
    '#777777': '#E0ECE7',
    '#397F78': '#A8FFE8',
    '#003F3A': '#A8FFE8',
    '#002B27': '#A8FFE8',
    '#75B9A9': '#A8FFE8',
    '#D1EAE3': '#FFFFFF',
    '#FFFFFF': '#FFFFFF',
    '#999999': '#E0ECE7',
    '#EDF3F1': '#FFFFFF',
    '#A9B6B2': '#E0ECE7',
    '#C8E6DF': '#FFFFFF',
    '#DCEBE6': '#FFFFFF',
  },

  bordas: {
    '#E5ECE9': '#C5DED4',
    '#EAF6F3': '#C5DED4',
    '#FFFFFF': '#C5DED4',
    '#D1EAE3': '#C5DED4',
    '#40534C': '#C5DED4',
  },
};

// =====================================================
// AJUSTES DE ACESSIBILIDADE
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
// CONVERSÃO DE CORES
// =====================================================

function ajustarCor(valor, propriedade, altoContraste, temaEscuro) {
  if (typeof valor !== 'string') return valor;

  const chave = valor.toUpperCase();

  if (temaEscuro) {
    let corEscura;

    if (propriedade === 'backgroundColor') {
      corEscura =
        CORES_TEMA_ESCURO.fundos[chave] || valor;
    } else if (
      propriedade === 'borderColor' ||
      propriedade === 'borderTopColor' ||
      propriedade === 'borderBottomColor' ||
      propriedade === 'borderLeftColor' ||
      propriedade === 'borderRightColor'
    ) {
      corEscura =
        CORES_TEMA_ESCURO.bordas[chave] || '#40534C';
    } else {
      corEscura =
        CORES_TEMA_ESCURO.textos[chave] || valor;
    }

    if (!altoContraste) {
      return corEscura;
    }

    const chaveEscura = corEscura.toUpperCase();

    if (propriedade === 'backgroundColor') {
      return (
        CORES_ALTO_CONTRASTE_ESCURO.fundos[chaveEscura] ||
        corEscura
      );
    }

    if (
      propriedade === 'borderColor' ||
      propriedade === 'borderTopColor' ||
      propriedade === 'borderBottomColor' ||
      propriedade === 'borderLeftColor' ||
      propriedade === 'borderRightColor'
    ) {
      return (
        CORES_ALTO_CONTRASTE_ESCURO.bordas[chaveEscura] ||
        corEscura
      );
    }

    return (
      CORES_ALTO_CONTRASTE_ESCURO.textos[chaveEscura] ||
      corEscura
    );
  }

  if (altoContraste) {
    return CORES_ALTO_CONTRASTE[chave] || valor;
  }

  return valor;
}

function ajustarCores(estilo, altoContraste, temaEscuro) {
  const estiloBase = StyleSheet.flatten(estilo) || {};
  const estiloAjustado = { ...estiloBase };

  const propriedadesDeCor = [
    'color',
    'backgroundColor',
    'borderColor',
    'borderTopColor',
    'borderBottomColor',
    'borderLeftColor',
    'borderRightColor',
  ];

  propriedadesDeCor.forEach((propriedade) => {
    const valor = estiloAjustado[propriedade];

    if (typeof valor === 'string') {
      estiloAjustado[propriedade] = ajustarCor(
        valor,
        propriedade,
        altoContraste,
        temaEscuro
      );
    }
  });

  if (altoContraste) {
    if (
      typeof estiloBase.backgroundColor === 'string' &&
      typeof estiloBase.borderRadius === 'number' &&
      estiloBase.borderRadius >= 8 &&
      estiloBase.padding !== undefined
    ) {
      estiloAjustado.borderWidth = 2;
      estiloAjustado.borderColor = temaEscuro
        ? '#C5DED4'
        : '#000000';
    }
  }

  return estiloAjustado;
}

// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================

export default function Perfil({
  tamanhoTexto = 'normal',
  altoContraste = false,
  temaEscuro = false,

  leituraEmVozAlta = false,
  onLerTexto,
  onPararLeitura,

  usuarioLogado,
  dadosPerfil,
  fotoPerfil,
  fotoPerfilUsuarioId,
  sairUsuario,
  carregando,
  onAbrirPacientes,
  onAbrirAgendamentos,
  onAbrirEdicaoPerfil,
  onAbrirConfiguracoes,
}) {
  const [mostrarInformacoesAdicionais, setMostrarInformacoesAdicionais] =
    useState(false);

  const texto = (estilo) =>
    ajustarCores(
      ajustarEstiloTexto(estilo, tamanhoTexto),
      altoContraste,
      temaEscuro
    );

  const visual = (estilo) =>
    ajustarCores(estilo, altoContraste, temaEscuro);

  const cor = (corOriginal, propriedade = 'color') =>
    ajustarCor(
      corOriginal,
      propriedade,
      altoContraste,
      temaEscuro
    );

  // =====================================================
  // FUNDOS
  // =====================================================

  const fundoPagina = temaEscuro
    ? altoContraste
      ? '#050B09'
      : '#16211E'
    : altoContraste
      ? '#FFFFFF'
      : '#F5F9F7';

  const fundoCartaoPrincipal = temaEscuro
    ? altoContraste
      ? '#111F1A'
      : '#2B3B36'
    : altoContraste
      ? '#003F3A'
      : '#397F78';

  const bordaAltoContraste = altoContraste
    ? {
        borderWidth: 2,
        borderColor: temaEscuro ? '#C5DED4' : '#000000',
        elevation: 0,
      }
    : temaEscuro
      ? {
          borderWidth: 1,
          borderColor: '#40534C',
        }
      : {};

  // =====================================================
  // TEXTOS DO CARTÃO PRINCIPAL
  // =====================================================

  const textoCartao = (estilo) => {
    const resultado = texto(estilo);

    if (altoContraste) {
      return {
        ...resultado,
        color: '#FFFFFF',
      };
    }

    return resultado;
  };

  if (!usuarioLogado) return null;

  // =====================================================
  // DADOS DO RESPONSÁVEL
  // =====================================================

  const metadados = usuarioLogado.user_metadata || {};

  function obterCampo(campo) {
  const valor =
    dadosPerfil?.[campo] ??
    metadados[campo] ??
    usuarioLogado[campo];

  if (valor === null || valor === undefined || String(valor).trim() === '') {
    return '';
  }

  return String(valor).trim();
}

  function formatarTelefone(telefone) {
  if (!telefone) return '';

  const numeros = String(telefone).replace(/\D/g, '');

  if (numeros.length === 11) {
    return numeros.replace(
      /^(\d{2})(\d{5})(\d{4})$/,
      '($1) $2-$3'
    );
  }

  if (numeros.length === 10) {
    return numeros.replace(
      /^(\d{2})(\d{4})(\d{4})$/,
      '($1) $2-$3'
    );
  }

  return telefone;
}

  function formatarData(data) {
    if (!data) return '';

    const correspondencia = data.match(
      /^(\d{4})-(\d{2})-(\d{2})/
    );

    if (correspondencia) {
      return `${correspondencia[3]}/${correspondencia[2]}/${correspondencia[1]}`;
    }

    return data;
  }

  const nomeUsuario =
    obterCampo('nome') || 'Nome não informado';

  const emailUsuario =
    usuarioLogado.email || '';

  const telefoneUsuario =
  formatarTelefone(obterCampo('telefone'));

  // =====================================================
  // CAMPOS ADICIONAIS
  // =====================================================

  const camposAdicionais = [
    {
      titulo: 'Data de nascimento',
      valor: formatarData(obterCampo('data_nascimento')),
      icone: 'calendar-outline',
    },
    {
      titulo: 'RG',
      valor: obterCampo('rg'),
      icone: 'card-outline',
    },
    {
      titulo: 'Endereço',
      valor: obterCampo('endereco_completo'),
      icone: 'location-outline',
      larguraTotal: true,
    },
   {
  titulo: 'Telefone secundário',
  valor: formatarTelefone(obterCampo('telefone_secundario')),
  icone: 'call-outline',
},
    {
      titulo: 'Contato de emergência',
      valor: obterCampo('contato_emergencia_nome'),
      icone: 'person-outline',
    },
   {
  titulo: 'Telefone de emergência',
  valor: formatarTelefone(obterCampo('contato_emergencia_telefone')),
  icone: 'medical-outline',
},
    {
      titulo: 'Preferência de contato',
      valor: obterCampo('preferencia_contato'),
      icone: 'chatbubble-outline',
    },
    {
      titulo: 'Observações administrativas',
      valor: obterCampo('observacoes_administrativas'),
      icone: 'document-text-outline',
      larguraTotal: true,
    },
  ].filter((campo) => campo.valor !== '');

  // =====================================================
  // LEITURA EM VOZ ALTA
  // =====================================================

  const renderizarControlesLeitura = (conteudo) => {
    if (!leituraEmVozAlta || !conteudo || !onLerTexto) {
      return null;
    }

    const fundoBotao = temaEscuro
      ? altoContraste
        ? '#14231E'
        : '#22302C'
      : '#EAF6F3';

    const corBotao = temaEscuro && altoContraste
      ? '#A8FFE8'
      : cor('#003F3A');

    return (
      <View style={estilosLeitura.container}>
        <TouchableOpacity
          style={[
            estilosLeitura.botao,
            {
              backgroundColor: fundoBotao,
              borderWidth: altoContraste ? 2 : 0,
              borderColor: temaEscuro && altoContraste
                ? '#C5DED4'
                : cor('#397F78', 'borderColor'),
            },
          ]}
          onPress={() => onLerTexto(conteudo)}
          accessibilityRole="button"
          accessibilityLabel="Ouvir conteúdo"
        >
          <Ionicons
            name="volume-high-outline"
            size={17}
            color={corBotao}
          />

          <Text style={texto(estilosLeitura.textoBotao)}>
            Ouvir
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            estilosLeitura.botao,
            {
              backgroundColor: fundoBotao,
              borderWidth: altoContraste ? 2 : 0,
              borderColor: temaEscuro && altoContraste
                ? '#C5DED4'
                : cor('#397F78', 'borderColor'),
            },
          ]}
          onPress={() => onPararLeitura?.()}
          accessibilityRole="button"
          accessibilityLabel="Parar leitura"
        >
          <Ionicons
            name="stop-circle-outline"
            size={17}
            color={corBotao}
          />

          <Text style={texto(estilosLeitura.textoBotao)}>
            Parar
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  // =====================================================
  // CONTEÚDO PARA LEITURA
  // =====================================================

  const informacoesPerfil = [
    `Responsável: ${nomeUsuario}.`,
    emailUsuario ? `E-mail: ${emailUsuario}.` : '',
    telefoneUsuario ? `Telefone: ${telefoneUsuario}.` : '',
    ...camposAdicionais.map(
      (campo) => `${campo.titulo}: ${campo.valor}.`
    ),
  ]
    .filter(Boolean)
    .join(' ');

  // =====================================================
  // CAMPOS ADICIONAIS DENTRO DO CARTÃO
  // =====================================================

  const renderizarCampoPerfil = (campo) => {
    if (!campo) return null;

    return (
      <View
        key={campo.titulo}
        style={[
          estilosPerfil.campoAdicional,
          campo.larguraTotal
            ? estilosPerfil.campoLarguraTotal
            : estilosPerfil.campoColuna,
          {
            backgroundColor: temaEscuro
  ? altoContraste
    ? '#14231E'
    : '#22302C'
  : altoContraste
    ? '#002B27'
    : '#315B57',
            borderColor: altoContraste
              ? temaEscuro
                ? '#C5DED4'
                : '#000000'
              : temaEscuro
                ? '#40534C'
                : '#397F78',
          },
        ]}
      >
        <View
          style={[
            estilosPerfil.iconeCampo,
            {
              backgroundColor: temaEscuro
  ? altoContraste
    ? '#050B09'
    : '#16211E'
  : altoContraste
    ? '#050B09'
    : '#244A45',
            },
          ]}
        >
          <Ionicons
            name={campo.icone}
            size={19}
            color={altoContraste ? '#FFFFFF' : '#A8D8CB'}
          />
        </View>

        <View style={estilosPerfil.conteudoCampo}>
          <Text style={textoCartao(estilosPerfil.tituloCampo)}>
            {campo.titulo}
          </Text>

          <Text style={textoCartao(estilosPerfil.valorCampo)}>
            {campo.valor}
          </Text>
        </View>
      </View>
    );
  };

  // Organiza automaticamente os campos em linhas de até dois itens.
  // Campos marcados com larguraTotal ocupam uma linha inteira.

  const linhasCamposAdicionais = [];
let camposDaLinha = [];

camposAdicionais.forEach((campo) => {
  if (campo.larguraTotal) {
    if (camposDaLinha.length > 0) {
      linhasCamposAdicionais.push({
        tipo: camposDaLinha.length === 1 ? 'completa' : 'dupla',
        campos: [...camposDaLinha],
      });

      camposDaLinha = [];
    }

    linhasCamposAdicionais.push({
      tipo: 'completa',
      campos: [campo],
    });

    return;
  }

  camposDaLinha.push(campo);

  if (camposDaLinha.length === 2) {
    linhasCamposAdicionais.push({
      tipo: 'dupla',
      campos: [...camposDaLinha],
    });

    camposDaLinha = [];
  }
});

if (camposDaLinha.length > 0) {
  linhasCamposAdicionais.push({
    tipo: 'completa',
    campos: [...camposDaLinha],
  });
}

  // =====================================================
  // ESTILO DOS CARDS DE NAVEGAÇÃO
  // =====================================================

  const estiloCardNavegacao = visual({
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5ECE9',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  });

  // =====================================================
  // EXIBIÇÃO
  // =====================================================

  return (
    <View
      style={[
        visual(styles.page),
        {
          backgroundColor: fundoPagina,
        },
      ]}
    >
      <Text style={texto(styles.pageTitle)}>
        Meu perfil
      </Text>

      <Text style={texto(styles.sectionDescription)}>
        Sua identificação na Planeta Reabilitar Saúde.
      </Text>

      {renderizarControlesLeitura(
        'Meu perfil. Sua identificação na Planeta Reabilitar Saúde.'
      )}

      {/* CARTÃO ÚNICO DE IDENTIFICAÇÃO */}

      <View
        style={[
          visual(styles.profileCard),
          {
            backgroundColor: fundoCartaoPrincipal,
          },
          bordaAltoContraste,
        ]}
      >
        {/* CABEÇALHO */}

        <View style={visual(styles.profileCardHeader)}>
          <View>
            <Text style={textoCartao(styles.profileBrand)}>
              PLANETA
            </Text>

            <Text style={textoCartao(styles.profileBrandSub)}>
              REABILITAR SAÚDE
            </Text>
          </View>

          <Ionicons
            name="id-card-outline"
            size={30}
            color={
              altoContraste
                ? '#FFFFFF'
                : cor('#D1EAE3')
            }
          />
        </View>

        {/* IDENTIFICAÇÃO */}

        <View style={visual(styles.profileIdentity)}>
          <View
            style={[
              visual(styles.profileAvatar),
              {
                backgroundColor: temaEscuro
                  ? altoContraste
                    ? '#14231E'
                    : '#22302C'
                  : altoContraste
                    ? '#FFFFFF'
                    : '#EAF6F3',
                borderWidth: altoContraste ? 2 : 0,
                borderColor: altoContraste
                  ? '#C5DED4'
                  : 'transparent',
              },
            ]}
          >
            {fotoPerfil &&
            fotoPerfilUsuarioId === usuarioLogado.id ? (
              <ExpoImage
                source={{ uri: fotoPerfil }}
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 36,
                }}
                contentFit="cover"
                cachePolicy="none"
              />
            ) : (
              <Ionicons
                name="person"
                size={42}
                color={cor('#397F78')}
              />
            )}
          </View>

          <View style={visual(styles.profileIdentityText)}>
            <Text style={textoCartao(styles.profileRole)}>
              RESPONSÁVEL
            </Text>

            <Text style={textoCartao(styles.profileName)}>
              {nomeUsuario}
            </Text>
          </View>
        </View>

        {/* DIVISÓRIA */}

        <View
          style={[
            visual(styles.profileDivider),
            temaEscuro && {
              backgroundColor: altoContraste
                ? '#C5DED4'
                : '#40534C',
            },
          ]}
        />

        {/* DADOS PRINCIPAIS */}

        <View style={visual(styles.profileInfo)}>
          {emailUsuario !== '' && (
            <>
              <Text style={textoCartao(styles.profileInfoLabel)}>
                E-MAIL
              </Text>

              <Text style={textoCartao(styles.profileInfoValue)}>
                {emailUsuario}
              </Text>
            </>
          )}

          {telefoneUsuario !== '' && (
            <>
              <Text style={textoCartao(styles.profileInfoLabel)}>
                TELEFONE
              </Text>

              <Text style={textoCartao(styles.profileInfoValue)}>
                {telefoneUsuario}
              </Text>
            </>
          )}
        </View>

        {/* DADOS ADICIONAIS - DENTRO DO MESMO CARTÃO */}

        {camposAdicionais.length > 0 && (
          <>
            <View
              style={[
                estilosPerfil.divisorAdicional,
                {
                  backgroundColor: temaEscuro
                    ? altoContraste
                      ? '#C5DED4'
                      : '#40534C'
                    : '#D1EAE3',
                },
              ]}
            />

            <View style={estilosPerfil.secaoAdicional}>
              <TouchableOpacity
                style={estilosPerfil.tituloSecao}
                onPress={() =>
                  setMostrarInformacoesAdicionais((anterior) => !anterior)
                }
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={
                  mostrarInformacoesAdicionais
                    ? 'Recolher informações adicionais'
                    : 'Expandir informações adicionais'
                }
                accessibilityState={{
                  expanded: mostrarInformacoesAdicionais,
                }}
              >
                <View style={estilosPerfil.tituloSecaoConteudo}>
                  <Ionicons
                    name="information-circle-outline"
                    size={19}
                    color={
                      altoContraste
                        ? '#FFFFFF'
                        : cor('#D1EAE3')
                    }
                  />

                  <Text style={textoCartao(estilosPerfil.textoSecao)}>
                    INFORMAÇÕES ADICIONAIS
                  </Text>
                </View>

                <Ionicons
                  name={
                    mostrarInformacoesAdicionais
                      ? 'chevron-up'
                      : 'chevron-down'
                  }
                  size={21}
                  color={
                    altoContraste
                      ? '#FFFFFF'
                      : cor('#D1EAE3')
                  }
                />
              </TouchableOpacity>

             {mostrarInformacoesAdicionais && (
  <View style={estilosPerfil.gradeAdicional}>
    {linhasCamposAdicionais.map((linha, indice) => (
      <View
        key={`linha-adicional-${indice}`}
        style={
          linha.tipo === 'completa'
            ? estilosPerfil.linhaCompleta
            : estilosPerfil.linhaCampos
        }
      >
        {linha.campos.map(renderizarCampoPerfil)}
      </View>
    ))}
  </View>
)}
            </View>
          </>
        )}

        {/* LEITURA */}

        {renderizarControlesLeitura(informacoesPerfil)}

        {/* RODAPÉ */}

        <View style={visual(styles.profileCardFooter)}>
          <Text style={textoCartao(styles.profileFooterText)}>
            IDENTIFICAÇÃO DO RESPONSÁVEL
          </Text>

          <Ionicons
            name="checkmark-circle"
            size={20}
            color={
              altoContraste
                ? '#FFFFFF'
                : cor('#D1EAE3')
            }
          />
        </View>
      </View>

      {/* EDITAR PERFIL */}

      <TouchableOpacity
        style={[
          visual({
            backgroundColor: '#397F78',
            borderRadius: 12,
            padding: 16,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            marginTop: 1,
            marginBottom: 16,
          }),
          temaEscuro && !altoContraste && {
            backgroundColor: '#315B57',
          },
          temaEscuro && altoContraste && {
            backgroundColor: '#00574F',
          },
          bordaAltoContraste,
        ]}
        onPress={onAbrirEdicaoPerfil}
        accessibilityRole="button"
      >
        <Ionicons
          name="create-outline"
          size={21}
          color="#FFFFFF"
        />

        <Text
          style={{
            color: '#FFFFFF',
            fontSize: tamanhoTexto === 'aumentado' ? 18 : 15,
            fontWeight: '600',
          }}
        >
          Editar perfil
        </Text>
      </TouchableOpacity>

      {/* MEUS DEPENDENTES */}

      <TouchableOpacity
        style={[
          estiloCardNavegacao,
          bordaAltoContraste,
        ]}
        onPress={onAbrirPacientes}
      >
        <Ionicons
          name="people-outline"
          size={25}
          color={cor('#397F78')}
        />

        <View style={{ flex: 1 }}>
          <Text
            style={texto({
              fontSize: 15,
              fontWeight: '600',
              color: '#333333',
            })}
          >
            Meus dependentes
          </Text>

          <Text
            style={texto({
              fontSize: 12,
              color: '#777777',
              marginTop: 4,
            })}
          >
            Gerencie os dependentes vinculados à sua conta.
          </Text>
        </View>

        <Ionicons
          name="chevron-forward"
          size={20}
          color={cor('#397F78')}
        />
      </TouchableOpacity>

      {renderizarControlesLeitura(
        'Meus dependentes. Gerencie os dependentes vinculados à sua conta.'
      )}

      {/* MEUS AGENDAMENTOS */}

      <TouchableOpacity
        style={[
          estiloCardNavegacao,
          { marginBottom: 16 },
          bordaAltoContraste,
        ]}
        onPress={onAbrirAgendamentos}
      >
        <Ionicons
          name="calendar-outline"
          size={25}
          color={cor('#397F78')}
        />

        <View style={{ flex: 1 }}>
          <Text
            style={texto({
              fontSize: 15,
              fontWeight: '600',
              color: '#333333',
            })}
          >
            Meus agendamentos
          </Text>

          <Text
            style={texto({
              fontSize: 12,
              color: '#777777',
              marginTop: 4,
            })}
          >
            Consulte suas solicitações e atendimentos.
          </Text>
        </View>

        <Ionicons
          name="chevron-forward"
          size={20}
          color={cor('#397F78')}
        />
      </TouchableOpacity>

      {renderizarControlesLeitura(
        'Meus agendamentos. Consulte suas solicitações e atendimentos.'
      )}

      {/* CONFIGURAÇÕES */}

      <TouchableOpacity
        style={[
          estiloCardNavegacao,
          { marginBottom: 16 },
          bordaAltoContraste,
        ]}
        onPress={onAbrirConfiguracoes}
      >
        <Ionicons
          name="settings-outline"
          size={25}
          color={cor('#397F78')}
        />

        <View style={{ flex: 1 }}>
          <Text
            style={texto({
              fontSize: 15,
              fontWeight: '600',
              color: '#333333',
            })}
          >
            Configurações
          </Text>

          <Text
            style={texto({
              fontSize: 12,
              color: '#777777',
              marginTop: 4,
            })}
          >
            Preferências e acessibilidade do aplicativo.
          </Text>
        </View>

        <Ionicons
          name="chevron-forward"
          size={20}
          color={cor('#397F78')}
        />
      </TouchableOpacity>

      {renderizarControlesLeitura(
        'Configurações. Preferências e acessibilidade do aplicativo.'
      )}

      {/* SAIR DA CONTA */}

      <TouchableOpacity
        style={[
          visual(styles.profileLogoutButton),
          bordaAltoContraste,
        ]}
        onPress={sairUsuario}
        disabled={carregando}
      >
        <Ionicons
          name="log-out-outline"
          size={20}
          color={cor('#397F78')}
        />

        <Text style={texto(styles.profileLogoutText)}>
          {carregando ? 'Saindo...' : 'Sair da conta'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

// =====================================================
// ESTILOS DOS DADOS ADICIONAIS DO PERFIL
// =====================================================

const estilosPerfil = StyleSheet.create({
  divisorAdicional: {
    height: 1,
    marginTop: 16,
    marginBottom: 15,
  },

  secaoAdicional: {
    marginBottom: 14,
  },

  tituloSecao: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    marginBottom: 4,
  },

  tituloSecaoConteudo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  textoSecao: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: '#FFFFFF',
  },

  // Grade com duas colunas

  gradeAdicional: {
    flexDirection: 'column',
    gap: 10,
  },

  linhaCampos: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 10,
  },

  linhaCompleta: {
    flexDirection: 'row',
    width: '100%',
  },

  campoAdicional: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'stretch',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    minWidth: 0,
    minHeight: 115,
    gap: 6,
  },

  campoColuna: {
    flex: 1,
  },

  campoLarguraTotal: {
    width: '100%',
    flex: 0,
  },

  espacoCampo: {
    flex: 1,
  },

  iconeCampo: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  conteudoCampo: {
    flex: 1,
    width: '100%',
    justifyContent: 'flex-start',
  },

  tituloCampo: {
    fontSize: 11,
    fontWeight: '800',
    color: '#EAF6F3',
    marginBottom: 6,
    textTransform: 'uppercase',
    lineHeight: 15,
    minHeight: 30,
  },

  valorCampo: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
    lineHeight: 19,
    textAlignVertical: 'top',
  },
});

// =====================================================
// ESTILOS DA LEITURA EM VOZ ALTA
// =====================================================

const estilosLeitura = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
    marginBottom: 12,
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
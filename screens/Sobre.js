
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Linking,
  Alert,
  StyleSheet,
  ActivityIndicator,
  Image,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../supabase';
import { useUrlFoto } from '../utils/fotos';
import styles from '../styles/estilos';

// =====================================================
// PALETA DE ALTO CONTRASTE CLARO
// =====================================================

const CORES_ALTO_CONTRASTE_CLARO = {
  '#EAF6F3': '#FFFFFF',
  '#EAF1EE': '#FFFFFF',
  '#397F78': '#003F3A',
  '#315B57': '#002B27',
  '#718C87': '#222222',
  '#FFFFFF': '#FFFFFF',
  '#333333': '#000000',
};

// =====================================================
// PALETA DO TEMA ESCURO
// =====================================================

const CORES_TEMA_ESCURO = {
  fundos: {
    '#FFFFFF': '#2B3B36',
    '#F5F9F7': '#16211E',
    '#F7FAF9': '#16211E',
    '#EAF6F3': '#22302C',
    '#EAF1EE': '#22302C',
    '#EAF5F0': '#22302C',
    '#F4F8F6': '#243330',
    '#F4F5F5': '#243330',
  },

  textos: {
    '#315B57': '#DCEBE6',
    '#718C87': '#A9B6B2',
    '#333333': '#EDF3F1',
    '#397F78': '#7FC1B4',
    '#FFFFFF': '#FFFFFF',
  },

  bordas: {
    '#EAF1EE': '#40534C',
    '#EAF6F3': '#40534C',
    '#FFFFFF': '#40534C',
  },
};

// =====================================================
// PALETA DE ALTO CONTRASTE ESCURO
// =====================================================

const CORES_ALTO_CONTRASTE_ESCURO = {
  fundos: {
    '#2B3B36': '#111F1A',
    '#22302C': '#14231E',
    '#31403C': '#192A24',
    '#16211E': '#050B09',
  },

  textos: {
    '#DCEBE6': '#FFFFFF',
    '#A9B6B2': '#E0ECE7',
    '#EDF3F1': '#FFFFFF',
    '#7FC1B4': '#A8FFE8',
    '#FFFFFF': '#FFFFFF',
  },

  bordas: {
    '#40534C': '#C5DED4',
    '#7FC1B4': '#A8FFE8',
  },
};

// =====================================================
// AJUSTE DE CORES
// =====================================================

function ajustarCor(
  cor,
  altoContraste,
  temaEscuro,
  tipo = 'color'
) {
  if (typeof cor !== 'string') return cor;

  const chave = cor.toUpperCase();

  if (temaEscuro) {
    let corEscura = cor;

    if (tipo === 'backgroundColor') {
      corEscura = CORES_TEMA_ESCURO.fundos[chave] || cor;
    } else if (
      tipo === 'borderColor' ||
      tipo === 'borderBottomColor' ||
      tipo === 'borderTopColor'
    ) {
      corEscura = CORES_TEMA_ESCURO.bordas[chave] || '#40534C';
    } else if (tipo === 'color') {
      corEscura = CORES_TEMA_ESCURO.textos[chave] || cor;
    }

    if (!altoContraste) return corEscura;

    const chaveEscura = corEscura.toUpperCase();

    if (tipo === 'backgroundColor') {
      return (
        CORES_ALTO_CONTRASTE_ESCURO.fundos[chaveEscura] ||
        corEscura
      );
    }

    if (
      tipo === 'borderColor' ||
      tipo === 'borderBottomColor' ||
      tipo === 'borderTopColor'
    ) {
      return (
        CORES_ALTO_CONTRASTE_ESCURO.bordas[chaveEscura] ||
        '#C5DED4'
      );
    }

    return (
      CORES_ALTO_CONTRASTE_ESCURO.textos[chaveEscura] ||
      corEscura
    );
  }

  if (altoContraste) {
    return CORES_ALTO_CONTRASTE_CLARO[chave] || cor;
  }

  return cor;
}

// =====================================================
// AJUSTE DE ESTILOS
// =====================================================

function ajustarEstilo(
  estilo,
  tamanhoTexto,
  altoContraste,
  temaEscuro
) {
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

  [
    'backgroundColor',
    'color',
    'borderColor',
    'borderBottomColor',
    'borderTopColor',
  ].forEach((propriedade) => {
    if (typeof resultado[propriedade] === 'string') {
      resultado[propriedade] = ajustarCor(
        resultado[propriedade],
        altoContraste,
        temaEscuro,
        propriedade
      );
    }
  });

  return resultado;
}

// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================

export default function Sobre({
  onAbrirServicos,
  onAbrirAgenda,
  tamanhoTexto = 'normal',
  altoContraste = false,
  temaEscuro = false,
  leituraEmVozAlta = false,
  onLerTexto,
  onPararLeitura,
}) {
  const [equipeAberta, setEquipeAberta] = useState(false);
  const [equipe, setEquipe] = useState([]);
  const [carregandoEquipe, setCarregandoEquipe] = useState(false);
  const [erroEquipe, setErroEquipe] = useState(null);
  const [equipeCarregada, setEquipeCarregada] = useState(false);

  const textoEstilo = (estilo) =>
    ajustarEstilo(
      estilo,
      tamanhoTexto,
      altoContraste,
      temaEscuro
    );

  const visual = (estilo) =>
    ajustarEstilo(
      estilo,
      'normal',
      altoContraste,
      temaEscuro
    );

  const cor = (original) =>
    ajustarCor(
      original,
      altoContraste,
      temaEscuro,
      'color'
    );

  const fundo = (original) =>
    ajustarCor(
      original,
      altoContraste,
      temaEscuro,
      'backgroundColor'
    );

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
  // CARREGAR EQUIPE PÚBLICA
  // =====================================================

  const carregarEquipe = async () => {
    setCarregandoEquipe(true);
    setErroEquipe(null);

    try {
      const { data, error } = await supabase.rpc(
        'listar_profissionais_publico'
      );

      if (error) {
        console.error('Erro ao carregar equipe:', error);
        setErroEquipe(
          'Não foi possível carregar a equipe no momento.'
        );
        return;
      }

      setEquipe(data || []);

      setEquipeCarregada(true);
    } catch (error) {
      console.error('Erro inesperado ao carregar equipe:', error);
      setErroEquipe(
        'Não foi possível carregar a equipe no momento.'
      );
    } finally {
      setCarregandoEquipe(false);
    }
  };

  const alternarEquipe = async () => {
    const vaiAbrir = !equipeAberta;

    setEquipeAberta(vaiAbrir);

    if (vaiAbrir && !equipeCarregada) {
      await carregarEquipe();
    }
  };

  // =====================================================
  // LEITURA EM VOZ ALTA
  // =====================================================

  const renderizarControlesLeitura = (conteudo) => {
    if (!leituraEmVozAlta || !onLerTexto || !conteudo) {
      return null;
    }

    return (
      <View
        style={[
          estilosLeitura.controlesLeitura,
          temaEscuro && {
            backgroundColor: 'transparent',
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => onLerTexto(conteudo)}
          activeOpacity={0.7}
          style={[
            estilosLeitura.botaoLeitura,
            altoContraste && {
              borderWidth: 1,
              borderColor: temaEscuro ? '#C5DED4' : '#000000',
              borderRadius: 6,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Ouvir conteúdo"
        >
          <Ionicons
            name="volume-high-outline"
            size={18}
            color={cor('#397F78')}
          />

          <Text
            style={[
              estilosLeitura.textoBotaoLeitura,
              { color: cor('#397F78') },
              textoEstilo({}),
            ]}
          >
            Ouvir
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => onPararLeitura?.()}
          activeOpacity={0.7}
          style={[
            estilosLeitura.botaoLeitura,
            altoContraste && {
              borderWidth: 1,
              borderColor: temaEscuro ? '#C5DED4' : '#000000',
              borderRadius: 6,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Parar leitura"
        >
          <Ionicons
            name="stop-circle-outline"
            size={18}
            color={cor('#397F78')}
          />

          <Text
            style={[
              estilosLeitura.textoBotaoLeitura,
              { color: cor('#397F78') },
              textoEstilo({}),
            ]}
          >
            Parar
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  // =====================================================
  // LINKS E CONTATOS
  // =====================================================

  const abrirLink = async (url) => {
    try {
      await Linking.openURL(url);
    } catch (error) {
      Alert.alert(
        'Não foi possível abrir',
        'Tente novamente mais tarde.'
      );
    }
  };

  const endereco =
    'Rua Caratuva, lote 17 - Jardim Sulacap, Rio de Janeiro - RJ';

  const abrirMapa = () => {
    const url =
      'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(endereco);

    abrirLink(url);
  };

  const abrirTelefone = () => {
    abrirLink('tel:21968114898');
  };

  const abrirInstagram = () => {
    abrirLink(
      'https://www.instagram.com/planetareabilitarsaude/'
    );
  };

  // =====================================================
  // COMPONENTES VISUAIS
  // =====================================================

  const Card = ({ titulo, icone, children }) => (
    <View
      style={[
        {
          backgroundColor: fundo('#FFFFFF'),
          borderRadius: 18,
          padding: 18,
          marginTop: 16,
          elevation: temaEscuro ? 0 : 2,
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: temaEscuro ? 0 : 0.06,
          shadowRadius: 5,
        },
        bordaAltoContraste,
      ]}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          marginBottom: 10,
        }}
      >
        {icone ? (
          <View
            style={[
              {
                width: 36,
                height: 36,
                borderRadius: 11,
                backgroundColor: fundo('#EAF6F3'),
                alignItems: 'center',
                justifyContent: 'center',
              },
              bordaAltoContraste,
            ]}
          >
            <Ionicons
              name={icone}
              size={20}
              color={cor('#397F78')}
            />
          </View>
        ) : null}

        <Text
          style={[
            textoEstilo({
              color: '#315B57',
              fontSize: 17,
              fontWeight: 'bold',
            }),
            { flex: 1 },
          ]}
        >
          {titulo}
        </Text>
      </View>

      {children}
    </View>
  );

  const BotaoAcao = ({
    texto,
    icone,
    onPress,
  }) => (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={texto}
      style={[
        {
          backgroundColor: temaEscuro
            ? altoContraste
              ? '#1B5145'
              : '#286C70'
            : altoContraste
              ? '#003F3A'
              : '#397F78',
          borderRadius: 12,
          paddingVertical: 14,
          paddingHorizontal: 16,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 9,
          marginTop: 15,
        },
        bordaAltoContraste,
      ]}
    >
      <Text
        style={textoEstilo({
          color: '#FFFFFF',
          fontSize: 14,
          fontWeight: 'bold',
        })}
      >
        {texto}
      </Text>

      <Ionicons
        name={icone}
        size={18}
        color="#FFFFFF"
      />
    </TouchableOpacity>
  );

  const Informacao = ({
    icone,
    titulo,
    descricao,
    onPress,
    acao,
  }) => (
    <View>
      <TouchableOpacity
        activeOpacity={onPress ? 0.7 : 1}
        onPress={onPress}
        disabled={!onPress}
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityLabel={
          onPress ? `${titulo}: ${descricao}` : undefined
        }
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: 13,
          gap: 13,
          borderBottomWidth: altoContraste ? 2 : 1,
          borderBottomColor: temaEscuro
            ? altoContraste
              ? '#C5DED4'
              : '#40534C'
            : altoContraste
              ? '#000000'
              : '#EAF1EE',
        }}
      >
        <View
          style={[
            {
              width: 42,
              height: 42,
              borderRadius: 12,
              backgroundColor: fundo('#EAF6F3'),
              alignItems: 'center',
              justifyContent: 'center',
            },
            bordaAltoContraste,
          ]}
        >
          <Ionicons
            name={icone}
            size={21}
            color={cor('#397F78')}
          />
        </View>

        <View style={{ flex: 1 }}>
          <Text
            style={textoEstilo({
              color: '#718C87',
              fontSize: 12,
              marginBottom: 4,
            })}
          >
            {titulo}
          </Text>

          <Text
            style={textoEstilo({
              color: '#315B57',
              fontSize: 14,
              fontWeight: '600',
              lineHeight: 20,
            })}
          >
            {descricao}
          </Text>
        </View>

        {acao ? (
          <Ionicons
            name="open-outline"
            size={18}
            color={cor('#397F78')}
          />
        ) : null}
      </TouchableOpacity>

      {renderizarControlesLeitura(
        `${titulo}. ${descricao}`
      )}
    </View>
  );

  // =====================================================
  // TELA
  // =====================================================

  return (
    <View
      style={[
        visual(styles.page),
        {
          backgroundColor: temaEscuro
            ? altoContraste
              ? '#050B09'
              : '#16211E'
            : altoContraste
              ? '#FFFFFF'
              : '#F5F9F7',
        },
      ]}
    >
      {/* APRESENTAÇÃO */}

      <View
        style={[
          {
            backgroundColor: temaEscuro
              ? altoContraste
                ? '#003F3A'
                : '#315B57'
              : altoContraste
                ? '#003F3A'
                : '#315B57',
            borderRadius: 18,
            padding: 20,
            marginBottom: 2,
          },
          bordaAltoContraste,
        ]}
      >
        <Text
          style={textoEstilo({
            color: '#FFFFFF',
            fontSize: 12,
            fontWeight: 'bold',
            letterSpacing: 1.2,
            marginBottom: 8,
          })}
        >
          PLANETA REABILITAR SAÚDE
        </Text>

        <Text
          style={textoEstilo({
            color: '#FFFFFF',
            fontSize: 23,
            fontWeight: 'bold',
            lineHeight: 30,
            marginBottom: 10,
          })}
        >
          Cuidado, desenvolvimento e qualidade de vida.
        </Text>

        <Text
          style={textoEstilo({
            color: '#FFFFFF',
            fontSize: 14,
            lineHeight: 23,
          })}
        >
          Um espaço dedicado à saúde e à reabilitação,
          com atendimentos voltados às necessidades de
          cada pessoa e ao seu bem-estar.
        </Text>

        {renderizarControlesLeitura(
          'Planeta Reabilitar Saúde. Cuidado, desenvolvimento e qualidade de vida. Um espaço dedicado à saúde e à reabilitação, com atendimentos voltados às necessidades de cada pessoa e ao seu bem-estar.'
        )}
      </View>

      {/* NOSSO PROPÓSITO */}

      <Card
        titulo="Nosso propósito"
        icone="heart-outline"
      >
        <Text
          style={textoEstilo({
            color: '#718C87',
            fontSize: 14,
            lineHeight: 23,
          })}
        >
          Acreditamos na importância de um cuidado
          individualizado, que respeite as particularidades
          de cada pessoa. Nosso objetivo é contribuir para
          a reabilitação, o desenvolvimento, a autonomia
          e uma melhor qualidade de vida.
        </Text>

        {renderizarControlesLeitura(
          'Nosso propósito. Acreditamos na importância de um cuidado individualizado, que respeite as particularidades de cada pessoa. Nosso objetivo é contribuir para a reabilitação, o desenvolvimento, a autonomia e uma melhor qualidade de vida.'
        )}
      </Card>

      {/* EQUIPE */}

      <Card
        titulo="Nossa equipe"
        icone="people-outline"
      >
        <Text
          style={textoEstilo({
            color: '#718C87',
            fontSize: 14,
            lineHeight: 23,
          })}
        >
          Contamos com profissionais dedicados ao cuidado
          e ao acompanhamento dos pacientes, buscando
          oferecer atenção e qualidade em cada atendimento.
        </Text>

        {renderizarControlesLeitura(
          'Nossa equipe. Contamos com profissionais dedicados ao cuidado e ao acompanhamento dos pacientes, buscando oferecer atenção e qualidade em cada atendimento.'
        )}

        <TouchableOpacity
          onPress={alternarEquipe}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel={
            equipeAberta
              ? 'Recolher lista da equipe'
              : 'Conhecer nossa equipe'
          }
          accessibilityState={{ expanded: equipeAberta }}
          style={[
            {
              backgroundColor: fundo('#EAF6F3'),
              borderRadius: 12,
              padding: 14,
              marginTop: 15,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            },
            bordaAltoContraste,
          ]}
        >
          <Text
            style={textoEstilo({
              color: '#315B57',
              fontSize: 14,
              fontWeight: 'bold',
            })}
          >
            {equipeAberta ? 'Ocultar equipe' : 'Conhecer profissionais'}
          </Text>

          <Ionicons
            name={equipeAberta ? 'chevron-up' : 'chevron-down'}
            size={21}
            color={cor('#397F78')}
          />
        </TouchableOpacity>

        {equipeAberta && (
          <View style={{ marginTop: 16 }}>
            {carregandoEquipe ? (
              <ActivityIndicator
                size="large"
                color={cor('#397F78')}
              />
            ) : erroEquipe ? (
              <View>
                <Text
                  style={textoEstilo({
                    color: '#C0392B',
                    fontSize: 13,
                    lineHeight: 20,
                  })}
                >
                  {erroEquipe}
                </Text>

                <TouchableOpacity
                  onPress={carregarEquipe}
                  style={{ marginTop: 10 }}
                  accessibilityRole="button"
                >
                  <Text
                    style={textoEstilo({
                      color: '#397F78',
                      fontWeight: 'bold',
                      fontSize: 14,
                    })}
                  >
                    Tentar novamente
                  </Text>
                </TouchableOpacity>
              </View>
            ) : equipe.length === 0 ? (
              <Text
                style={textoEstilo({
                  color: '#718C87',
                  fontSize: 14,
                })}
              >
                Nenhum profissional disponível no momento.
              </Text>
            ) : (
              equipe.map((profissional) => (
                <View
                  key={profissional.profissional_id}
                  style={[
                    {
                      flexDirection: 'row',
                      alignItems: 'flex-start',
                      paddingVertical: 14,
                      borderBottomWidth: 1,
                      borderBottomColor: temaEscuro
                        ? '#40534C'
                        : '#EAF1EE',
                    },
                  ]}
                >
                  <FotoProfissionalSobre
                    caminho={profissional.foto_perfil}
                    fundo={fundo}
                    cor={cor}
                    bordaAltoContraste={bordaAltoContraste}
                  />

                  <View style={{ flex: 1 }}>
                    <Text
                      style={textoEstilo({
                        color: '#315B57',
                        fontSize: 15,
                        fontWeight: 'bold',
                        marginBottom: 6,
                      })}
                    >
                      {profissional.profissional_nome}
                    </Text>

                    <Text
                      style={textoEstilo({
                        color: '#718C87',
                        fontSize: 11,
                        fontWeight: 'bold',
                        marginBottom: 5,
                      })}
                    >
                      ESPECIALIDADES
                    </Text>

                    {(profissional.servicos || []).length > 0 ? (
                      profissional.servicos.map((servico) => (
                        <View
                          key={servico.id}
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            marginTop: 4,
                          }}
                        >
                          <Ionicons
                            name="checkmark-circle-outline"
                            size={15}
                            color={cor('#397F78')}
                          />

                          <Text
                            style={[
                              textoEstilo({
                                color: '#718C87',
                                fontSize: 13,
                                lineHeight: 19,
                              }),
                              { marginLeft: 6, flex: 1 },
                            ]}
                          >
                            {servico.nome}
                          </Text>
                        </View>
                      ))
                    ) : (
                      <Text
                        style={textoEstilo({
                          color: '#718C87',
                          fontSize: 13,
                        })}
                      >
                        Especialidades não informadas.
                      </Text>
                    )}
                  </View>
                </View>
              ))
            )}
          </View>
        )}
      </Card>

      {/* SERVIÇOS */}

      <Card
        titulo="Nossos atendimentos"
        icone="medical-outline"
      >
        <Text
          style={textoEstilo({
            color: '#718C87',
            fontSize: 14,
            lineHeight: 23,
          })}
        >
          Conheça as modalidades terapêuticas disponíveis
          na clínica e encontre informações sobre os
          atendimentos oferecidos.
        </Text>

        {renderizarControlesLeitura(
          'Nossos atendimentos. Conheça as modalidades terapêuticas disponíveis na clínica e encontre informações sobre os atendimentos oferecidos.'
        )}

        <BotaoAcao
          texto="Conhecer nossos serviços"
          icone="arrow-forward"
          onPress={onAbrirServicos}
        />
      </Card>

      {/* LOCALIZAÇÃO */}

      <Card
        titulo="Onde estamos"
        icone="location-outline"
      >
        <Text
          style={textoEstilo({
            color: '#718C87',
            fontSize: 14,
            lineHeight: 22,
            marginBottom: 5,
          })}
        >
          Estamos localizados em:
        </Text>

        <Informacao
          icone="location"
          titulo="Nosso endereço"
          descricao="Rua Caratuva, lote 17 - Jardim Sulacap, Rio de Janeiro - RJ"
        />

        {renderizarControlesLeitura(
          'Estamos localizados na Rua Caratuva, lote 17, Jardim Sulacap, Rio de Janeiro, RJ.'
        )}

        <BotaoAcao
          texto="Ver localização no mapa"
          icone="map-outline"
          onPress={abrirMapa}
        />
      </Card>

      {/* CONTATO */}

      <Card
        titulo="Fale conosco"
        icone="chatbubble-ellipses-outline"
      >
        <Text
          style={textoEstilo({
            color: '#718C87',
            fontSize: 14,
            lineHeight: 22,
            marginBottom: 5,
          })}
        >
          Entre em contato ou acompanhe nossas novidades
          pelas redes sociais.
        </Text>

        <Informacao
          icone="call-outline"
          titulo="Telefone"
          descricao="(21) 96811-4898"
          onPress={abrirTelefone}
          acao
        />

        <Informacao
          icone="logo-instagram"
          titulo="Instagram"
          descricao="@planetareabilitarsaude"
          onPress={abrirInstagram}
          acao
        />

        {renderizarControlesLeitura(
          'Fale conosco. Entre em contato pelo telefone (21) 96811-4898 ou acompanhe nossas novidades pelo Instagram, no perfil planetareabilitarsaude.'
        )}
      </Card>

      {/* AGENDAMENTO */}

      <View
        style={[
          {
            backgroundColor: temaEscuro
              ? altoContraste
                ? '#1B5145'
                : '#223F39'
              : altoContraste
                ? '#003F3A'
                : '#315B57',
            borderRadius: 18,
            padding: 20,
            marginTop: 16,
            marginBottom: 20,
          },
          bordaAltoContraste,
        ]}
      >
        <Ionicons
          name="calendar-outline"
          size={29}
          color="#FFFFFF"
        />

        <Text
          style={textoEstilo({
            color: '#FFFFFF',
            fontSize: 19,
            fontWeight: 'bold',
            marginTop: 10,
            marginBottom: 7,
          })}
        >
          Agende seu atendimento
        </Text>

        <Text
          style={textoEstilo({
            color: '#FFFFFF',
            fontSize: 14,
            lineHeight: 22,
            opacity: 0.95,
          })}
        >
          Consulte os dias e horários disponíveis e
          encontre o melhor momento para seu atendimento.
        </Text>

        {renderizarControlesLeitura(
          'Agende seu atendimento. Consulte os dias e horários disponíveis e encontre o melhor momento para seu atendimento.'
        )}

        <TouchableOpacity
          onPress={onAbrirAgenda}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Consultar horários disponíveis"
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 12,
            padding: 14,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 9,
            marginTop: 16,
          }}
        >
          <Text
            style={{
              color: '#315B57',
              fontSize: 14,
              fontWeight: 'bold',
            }}
          >
            Consultar horários
          </Text>

          <Ionicons
            name="arrow-forward"
            size={18}
            color="#315B57"
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

// =====================================================
// FOTO DO PROFISSIONAL
// =====================================================

function FotoProfissionalSobre({
  caminho,
  fundo,
  cor,
  bordaAltoContraste,
}) {
  const url = useUrlFoto(caminho);

  if (url) {
    return (
      <Image
        source={{ uri: url }}
        style={{
          width: 54,
          height: 54,
          borderRadius: 27,
          marginRight: 13,
        }}
        resizeMode="cover"
      />
    );
  }

  return (
    <View
      style={[
        {
          width: 54,
          height: 54,
          borderRadius: 27,
          backgroundColor: fundo('#EAF6F3'),
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 13,
        },
        bordaAltoContraste,
      ]}
    >
      <Ionicons
        name="person"
        size={27}
        color={cor('#397F78')}
      />
    </View>
  );
}

// =====================================================
// ESTILOS DOS CONTROLES DE LEITURA
// =====================================================

const estilosLeitura = StyleSheet.create({
  controlesLeitura: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
    marginBottom: 4,
  },

  botaoLeitura: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 5,
    paddingHorizontal: 6,
  },

  textoBotaoLeitura: {
    fontSize: 12,
    fontWeight: '600',
  },
});

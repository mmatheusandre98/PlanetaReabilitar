import React, { useState, useEffect, useContext } from 'react';

import {
  View as ViewNativo,
  Text as TextoNativo,
  TextInput as TextInputNativo,
  TouchableOpacity as TouchableOpacityNativo,
  Pressable as PressableNativo,
  ScrollView as ScrollViewNativo,
  Image,
  ActivityIndicator as ActivityIndicatorNativo,
  StyleSheet,
} from 'react-native';

import { Ionicons as IoniconsNativo } from '@expo/vector-icons';
import { useUrlFoto } from '../utils/fotos';

import styles from '../styles/estilos';

// =====================================================
// PALETA - TEMA CLARO
// =====================================================

const CORES_ALTO_CONTRASTE = {
  '#FFFFFF': '#FFFFFF',
  '#F5F9F7': '#FFFFFF',
  '#EAF6F3': '#FFFFFF',
  '#E5ECE9': '#000000',
  '#DCE5E2': '#000000',
  '#397F78': '#003F3A',
  '#555555': '#222222',
  '#777777': '#222222',
  '#999999': '#222222',
  '#333333': '#000000',
  '#83AAA4': '#003F3A',
};

// =====================================================
// TEMA ESCURO
// =====================================================

const CORES_TEMA_ESCURO = {
  '#FFFFFF': '#2B3B36',
  '#F5F9F7': '#16211E',
  '#EAF6F3': '#22302C',
  '#E5ECE9': '#40534C',
  '#DCE5E2': '#40534C',
  '#397F78': '#7FC1B4',
  '#555555': '#EDF3F1',
  '#777777': '#A9B6B2',
  '#999999': '#A9B6B2',
  '#333333': '#EDF3F1',
  '#83AAA4': '#315B57',
};

// =====================================================
// ALTO CONTRASTE - TEMA ESCURO
// =====================================================

const CORES_ALTO_CONTRASTE_ESCURO = {
  '#16211E': '#050B09',
  '#2B3B36': '#111F1A',
  '#22302C': '#14231E',
  '#40534C': '#C5DED4',
  '#7FC1B4': '#A8FFE8',
  '#315B57': '#A8FFE8',
  '#EDF3F1': '#FFFFFF',
  '#A9B6B2': '#E0ECE7',
  '#FFFFFF': '#FFFFFF',
  '#050B09': '#050B09',
  '#111F1A': '#111F1A',
  '#14231E': '#14231E',
  '#C5DED4': '#C5DED4',
  '#E0ECE7': '#E0ECE7',
  '#A8FFE8': '#A8FFE8',
};

// =====================================================
// CONVERSÃO DE CORES
// =====================================================

function ajustarCor(cor, temaEscuro, altoContraste, propriedade = 'color') {
  if (typeof cor !== 'string') return cor;

  const original = cor.toUpperCase();

  if (temaEscuro) {
    if (propriedade === 'color' && original === '#FFFFFF') {
      return '#FFFFFF';
    }

    const corEscura = CORES_TEMA_ESCURO[original] || original;

    if (altoContraste) {
      return CORES_ALTO_CONTRASTE_ESCURO[corEscura] || corEscura;
    }

    return corEscura;
  }

  if (altoContraste) {
    return CORES_ALTO_CONTRASTE[original] || original;
  }

  return original;
}

// =====================================================
// CONTEXTO VISUAL
// =====================================================

const ContextoTema = React.createContext({
  temaEscuro: false,
  altoContraste: false,
  tamanhoTexto: 'normal',
});

function ajustarEstiloVisual(estilo, temaEscuro, altoContraste) {
  const base = StyleSheet.flatten(estilo) || {};
  const resultado = { ...base };

  if (resultado.color) {
    resultado.color = ajustarCor(
      resultado.color,
      temaEscuro,
      altoContraste,
      'color'
    );
  }

  if (resultado.backgroundColor) {
    resultado.backgroundColor = ajustarCor(
      resultado.backgroundColor,
      temaEscuro,
      altoContraste,
      'backgroundColor'
    );
  }

  if (resultado.borderColor) {
    resultado.borderColor = ajustarCor(
      resultado.borderColor,
      temaEscuro,
      altoContraste,
      'borderColor'
    );
  }

  if (
    altoContraste &&
    typeof base.backgroundColor === 'string' &&
    typeof base.borderRadius === 'number' &&
    base.borderRadius >= 8 &&
    base.padding !== undefined
  ) {
    resultado.borderWidth = 2;
    resultado.borderColor = temaEscuro ? '#C5DED4' : '#000000';
  }

  return resultado;
}

// =====================================================
// COMPONENTES ADAPTADOS AO TEMA
// =====================================================

function View({ style, ...props }) {
  const { temaEscuro, altoContraste } = useContext(ContextoTema);

  return (
    <ViewNativo
      {...props}
      style={ajustarEstiloVisual(style, temaEscuro, altoContraste)}
    />
  );
}

function Text({ style, ...props }) {
  const {
    temaEscuro,
    altoContraste,
    tamanhoTexto,
  } = useContext(ContextoTema);

  const estiloBase = StyleSheet.flatten(style) || {};

  const estiloVisual = ajustarEstiloVisual(
    estiloBase,
    temaEscuro,
    altoContraste
  );

  if (
    tamanhoTexto === 'aumentado' &&
    typeof estiloBase.fontSize === 'number'
  ) {
    estiloVisual.fontSize = Math.round(estiloBase.fontSize * 1.2);

    if (typeof estiloBase.lineHeight === 'number') {
      estiloVisual.lineHeight = Math.round(
        estiloBase.lineHeight * 1.2
      );
    }
  }

  return (
    <TextoNativo
      {...props}
      style={estiloVisual}
    />
  );
}

function TouchableOpacity({ style, ...props }) {
  const { temaEscuro, altoContraste } = useContext(ContextoTema);

  return (
    <TouchableOpacityNativo
      {...props}
      style={ajustarEstiloVisual(style, temaEscuro, altoContraste)}
    />
  );
}

function Pressable({ style, ...props }) {
  const { temaEscuro, altoContraste } = useContext(ContextoTema);

  const estiloFinal =
    typeof style === 'function'
      ? (estado) =>
          ajustarEstiloVisual(
            style(estado),
            temaEscuro,
            altoContraste
          )
      : ajustarEstiloVisual(
          style,
          temaEscuro,
          altoContraste
        );

  return (
    <PressableNativo
      {...props}
      style={estiloFinal}
    />
  );
}

function ScrollView({ style, ...props }) {
  const { temaEscuro, altoContraste } = useContext(ContextoTema);

  return (
    <ScrollViewNativo
      {...props}
      style={ajustarEstiloVisual(style, temaEscuro, altoContraste)}
    />
  );
}

function TextInput({ style, ...props }) {
  const { temaEscuro, altoContraste } = useContext(ContextoTema);

  return (
    <TextInputNativo
      {...props}
      style={ajustarEstiloVisual(style, temaEscuro, altoContraste)}
    />
  );
}

function Ionicons({ color, ...props }) {
  const { temaEscuro, altoContraste } = useContext(ContextoTema);

  const corFinal = color
    ? ajustarCor(color, temaEscuro, altoContraste, 'color')
    : color;

  return (
    <IoniconsNativo
      {...props}
      color={corFinal}
    />
  );
}

function ActivityIndicator({ color, ...props }) {
  const { temaEscuro, altoContraste } = useContext(ContextoTema);

  const corFinal = color
    ? ajustarCor(color, temaEscuro, altoContraste, 'color')
    : color;

  return (
    <ActivityIndicatorNativo
      {...props}
      color={corFinal}
    />
  );
}

// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================

export default function EditarPaciente({
  paciente,
  onVoltar,
  onSalvar,
  selecionarFotoPaciente,
  tamanhoTexto = 'normal',
  temaEscuro = false,
  altoContraste = false,
  leituraEmVozAlta = false,
  onLerTexto,
  onPararLeitura,
}) {
  const [nome, setNome] = useState('');
  const [dataNascimento, setDataNascimento] = useState('');

  // INFORMAÇÕES ADICIONAIS

  const [cpf, setCpf] = useState('');
  const [sexo, setSexo] = useState('');
  const [enderecoProprio, setEnderecoProprio] = useState('');
  const [diagnosticos, setDiagnosticos] = useState('');
  const [alergias, setAlergias] = useState('');
  const [medicamentos, setMedicamentos] = useState('');
  const [restricoes, setRestricoes] = useState('');

  const [mostrarInformacoesAdicionais, setMostrarInformacoesAdicionais] =
    useState(false);

  const [salvando, setSalvando] = useState(false);

  const fotoPaciente = useUrlFoto(
    paciente?.foto_perfil
  );

  // =====================================================
  // CARREGAR DADOS DO PACIENTE
  // =====================================================

  useEffect(() => {
    if (paciente) {
      setNome(paciente.nome || '');

      if (paciente.data_nascimento) {
        const partes = paciente.data_nascimento.split('-');

        setDataNascimento(
          partes.length === 3
            ? `${partes[2]}/${partes[1]}/${partes[0]}`
            : paciente.data_nascimento
        );
      } else {
        setDataNascimento('');
      }

      setCpf(formatarCPF(paciente.cpf || ''));
      setSexo(paciente.sexo || '');
      setEnderecoProprio(paciente.endereco_proprio || '');
      setDiagnosticos(
        paciente.diagnosticos_condicoes_saude || ''
      );
      setAlergias(paciente.alergias || '');
      setMedicamentos(paciente.medicamentos_em_uso || '');
      setRestricoes(
        paciente.restricoes_cuidados_especiais || ''
      );

      setMostrarInformacoesAdicionais(
        Boolean(
          paciente.cpf ||
          paciente.sexo ||
          paciente.endereco_proprio ||
          paciente.diagnosticos_condicoes_saude ||
          paciente.alergias ||
          paciente.medicamentos_em_uso ||
          paciente.restricoes_cuidados_especiais
        )
      );
    }
  }, [paciente?.id]);

  // =====================================================
  // CORES
  // =====================================================

  const cor = (valor, propriedade = 'backgroundColor') =>
    ajustarCor(valor, temaEscuro, altoContraste, propriedade);

  const texto = (estilo) => {
    const estiloBase = StyleSheet.flatten(estilo) || {};

    const resultado = ajustarEstiloVisual(
      estiloBase,
      temaEscuro,
      altoContraste
    );

    if (
      tamanhoTexto === 'aumentado' &&
      typeof estiloBase.fontSize === 'number'
    ) {
      resultado.fontSize = Math.round(
        estiloBase.fontSize * 1.2
      );

      if (typeof estiloBase.lineHeight === 'number') {
        resultado.lineHeight = Math.round(
          estiloBase.lineHeight * 1.2
        );
      }
    }

    return resultado;
  };

  const estiloCampo = (fontSize) => ({
    fontSize:
      tamanhoTexto === 'aumentado'
        ? Math.round(fontSize * 1.2)
        : fontSize,

    color: altoContraste
      ? temaEscuro ? '#FFFFFF' : '#000000'
      : temaEscuro ? '#EDF3F1' : '#333333',

    backgroundColor: altoContraste
      ? temaEscuro ? '#14231E' : '#FFFFFF'
      : temaEscuro ? '#22302C' : '#FFFFFF',

    borderColor: altoContraste
      ? temaEscuro ? '#C5DED4' : '#000000'
      : temaEscuro ? '#40534C' : '#DCE5E2',

    borderWidth: altoContraste ? 2 : 1,
  });

  const corPlaceholder = altoContraste
    ? temaEscuro ? '#E0ECE7' : '#333333'
    : temaEscuro ? '#A9B6B2' : '#999999';

  // =====================================================
  // CONTROLES DE LEITURA EM VOZ ALTA
  // =====================================================

  function renderizarControlesLeitura(conteudo) {
    if (
      !leituraEmVozAlta ||
      !conteudo ||
      !onLerTexto
    ) {
      return null;
    }

    const corBotao = temaEscuro && altoContraste
      ? '#A8FFE8'
      : cor('#003F3A', 'color');

    return (
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          marginTop: 8,
          marginBottom: 12,
        }}
      >
        <Pressable
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingVertical: 7,
            paddingHorizontal: 12,
            borderRadius: 8,
            backgroundColor: cor('#EAF6F3'),
            borderWidth: altoContraste ? 2 : 0,
            borderColor: temaEscuro && altoContraste
              ? '#C5DED4'
              : cor('#397F78', 'borderColor'),
          }}
          onPress={() => onLerTexto(conteudo)}
          accessibilityRole="button"
          accessibilityLabel="Ouvir conteúdo"
        >
          <Ionicons
            name="volume-high-outline"
            size={17}
            color={corBotao}
          />

          <Text
            style={{
              fontSize: 12,
              fontWeight: '600',
              color: corBotao,
            }}
          >
            Ouvir
          </Text>
        </Pressable>

        <Pressable
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingVertical: 7,
            paddingHorizontal: 12,
            borderRadius: 8,
            backgroundColor: cor('#EAF6F3'),
            borderWidth: altoContraste ? 2 : 0,
            borderColor: temaEscuro && altoContraste
              ? '#C5DED4'
              : cor('#397F78', 'borderColor'),
          }}
          onPress={() => onPararLeitura?.()}
          accessibilityRole="button"
          accessibilityLabel="Parar leitura"
        >
          <Ionicons
            name="stop-circle-outline"
            size={17}
            color={corBotao}
          />

          <Text
            style={{
              fontSize: 12,
              fontWeight: '600',
              color: corBotao,
            }}
          >
            Parar
          </Text>
        </Pressable>
      </View>
    );
  }

  // =====================================================
  // FORMATAÇÃO DA DATA
  // =====================================================

  function formatarData(valor) {
    const numeros = valor.replace(/\D/g, '').slice(0, 8);

    if (numeros.length <= 2) return numeros;

    if (numeros.length <= 4) {
      return `${numeros.slice(0, 2)}/${numeros.slice(2)}`;
    }

    return `${numeros.slice(0, 2)}/${numeros.slice(2, 4)}/${numeros.slice(4)}`;
  }

  // =====================================================
  // FORMATAÇÃO DO CPF
  // =====================================================

  function formatarCPF(valor) {
    const numeros = String(valor).replace(/\D/g, '').slice(0, 11);

    return numeros
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  }

  // =====================================================
  // SALVAR ALTERAÇÕES
  // =====================================================

  async function salvarAlteracoes() {
    if (salvando) return;

    setSalvando(true);

    try {
      const sucesso = await onSalvar({
        nome,
        data_nascimento: dataNascimento,
        cpf: cpf.trim(),
        sexo: sexo.trim(),
        endereco_proprio: enderecoProprio.trim(),
        diagnosticos_condicoes_saude: diagnosticos.trim(),
        alergias: alergias.trim(),
        medicamentos_em_uso: medicamentos.trim(),
        restricoes_cuidados_especiais: restricoes.trim(),
      });

      if (!sucesso) {
        setSalvando(false);
      }
    } catch (error) {
      console.error('Erro ao salvar alterações:', error);
      setSalvando(false);
    }
  }

  // =====================================================
  // CONTEXTO DO TEMA
  // =====================================================

  const valorTema = {
    temaEscuro,
    altoContraste,
    tamanhoTexto,
  };

  if (!paciente) {
    return (
      <ContextoTema.Provider value={valorTema}>
        <View
          style={[
            styles.page,
            {
              backgroundColor: cor('#F5F9F7'),
              flex: 1,
            },
          ]}
        >
          <Text style={texto(styles.pageTitle)}>
            Dependente não encontrado
          </Text>

          <TouchableOpacity
            onPress={onVoltar}
            style={{
              marginTop: 20,
              padding: 14,
              backgroundColor: cor('#397F78'),
              borderRadius: 8,
              alignItems: 'center',
            }}
          >
            <Text
              style={{
                color: '#FFFFFF',
                fontWeight: '600',
              }}
            >
              Voltar
            </Text>
          </TouchableOpacity>
        </View>
      </ContextoTema.Provider>
    );
  }

  return (
    <ContextoTema.Provider value={valorTema}>
      <ScrollView
        style={[
          styles.page,
          {
            backgroundColor: cor('#F5F9F7'),
            flex: 1,
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* VOLTAR */}

        <TouchableOpacity
          onPress={onVoltar}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 7,
            marginBottom: 20,
            paddingVertical: 8,
          }}
        >
          <Ionicons
            name="arrow-back"
            size={21}
            color={cor('#397F78', 'color')}
          />

          <Text
            style={texto({
              fontSize: 14,
              fontWeight: '600',
              color: '#397F78',
            })}
          >
            Voltar para os detalhes
          </Text>
        </TouchableOpacity>

        <Text style={texto(styles.pageTitle)}>
          Editar perfil
        </Text>

        {renderizarControlesLeitura(
          'Editar perfil do dependente.'
        )}

        {/* FOTO DO DEPENDENTE */}

        <View
          style={{
            backgroundColor: cor('#FFFFFF'),
            borderRadius: 14,
            padding: 20,
            marginTop: 18,
            marginBottom: 24,
            borderWidth: altoContraste ? 2 : 1,
            borderColor: cor('#E5ECE9', 'borderColor'),
            alignItems: 'center',
          }}
        >
          <View
            style={{
              width: 110,
              height: 110,
              borderRadius: 55,
              backgroundColor: cor('#EAF6F3'),
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              marginBottom: 12,
              borderWidth: altoContraste ? 2 : 0,
              borderColor: temaEscuro && altoContraste
                ? '#C5DED4'
                : cor('#397F78', 'borderColor'),
            }}
          >
            {fotoPaciente ? (
              <Image
                source={{ uri: fotoPaciente }}
                style={{
                  width: 110,
                  height: 110,
                }}
              />
            ) : (
              <Ionicons
                name="person-outline"
                size={55}
                color={cor('#397F78', 'color')}
              />
            )}
          </View>

          <Text
            style={texto({
              fontSize: 16,
              fontWeight: '700',
              color: '#397F78',
              marginBottom: 14,
            })}
          >
            Foto do dependente
          </Text>

          <View
            style={{
              flexDirection: 'row',
              gap: 10,
              width: '100%',
            }}
          >
            <TouchableOpacity
              onPress={() => selecionarFotoPaciente('galeria')}
              style={{
                flex: 1,
                backgroundColor: cor('#397F78'),
                padding: 12,
                borderRadius: 8,
                borderWidth: altoContraste ? 2 : 0,
                borderColor: temaEscuro && altoContraste
                  ? '#C5DED4'
                  : '#000000',
                alignItems: 'center',
                flexDirection: 'row',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <Ionicons
                name="images-outline"
                size={18}
                color="#FFFFFF"
              />

              <Text
                style={{
                  color: '#FFFFFF',
                  fontSize: 12,
                  fontWeight: '600',
                }}
              >
                Galeria
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => selecionarFotoPaciente('camera')}
              style={{
                flex: 1,
                backgroundColor: cor('#EAF6F3'),
                padding: 12,
                borderRadius: 8,
                borderWidth: altoContraste ? 2 : 1,
                borderColor: cor('#397F78', 'borderColor'),
                alignItems: 'center',
                flexDirection: 'row',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <Ionicons
                name="camera-outline"
                size={18}
                color={cor('#397F78', 'color')}
              />

              <Text
                style={texto({
                  color: '#397F78',
                  fontSize: 12,
                  fontWeight: '600',
                })}
              >
                Câmera
              </Text>
            </TouchableOpacity>
          </View>

          {renderizarControlesLeitura(
            'Foto do dependente. Você pode escolher uma imagem da galeria ou tirar uma foto usando a câmera.'
          )}
        </View>

        {/* INFORMAÇÕES PESSOAIS */}

        <Text
          style={texto({
            fontSize: 17,
            fontWeight: '700',
            color: '#397F78',
            marginBottom: 12,
          })}
        >
          Informações pessoais
        </Text>

        <View
          style={{
            backgroundColor: cor('#FFFFFF'),
            borderRadius: 12,
            padding: 16,
            marginBottom: 24,
            borderWidth: altoContraste ? 2 : 1,
            borderColor: cor('#E5ECE9', 'borderColor'),
          }}
        >
          <Text
            style={texto({
              fontSize: 13,
              color: '#555555',
              fontWeight: '600',
              marginBottom: 7,
            })}
          >
            Nome completo
          </Text>

          <TextInput
            value={nome}
            onChangeText={setNome}
            placeholder="Digite o nome do dependente"
            placeholderTextColor={corPlaceholder}
            style={{
              borderRadius: 8,
              padding: 12,
              ...estiloCampo(15),
              marginBottom: 18,
            }}
          />

          <Text
            style={texto({
              fontSize: 13,
              color: '#555555',
              fontWeight: '600',
              marginBottom: 7,
            })}
          >
            Data de nascimento
          </Text>

          <TextInput
            value={dataNascimento}
            onChangeText={(valor) =>
              setDataNascimento(formatarData(valor))
            }
            placeholder="DD/MM/AAAA"
            placeholderTextColor={corPlaceholder}
            keyboardType="numeric"
            maxLength={10}
            style={{
              borderRadius: 8,
              padding: 12,
              ...estiloCampo(15),
            }}
          />

          {renderizarControlesLeitura(
            `Informações pessoais do dependente. Nome completo: ${nome || 'Não informado'}. Data de nascimento: ${dataNascimento || 'Não informada'}.`
          )}
        </View>

        {/* INFORMAÇÕES ADICIONAIS */}

        <View
          style={{
            backgroundColor: cor('#FFFFFF'),
            borderRadius: 12,
            marginBottom: 24,
            borderWidth: altoContraste ? 2 : 1,
            borderColor: cor('#E5ECE9', 'borderColor'),
            overflow: 'hidden',
          }}
        >
          <TouchableOpacity
            onPress={() =>
              setMostrarInformacoesAdicionais(
                !mostrarInformacoesAdicionais
              )
            }
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: 16,
            }}
            accessibilityRole="button"
            accessibilityLabel="Informações adicionais"
            accessibilityState={{
              expanded: mostrarInformacoesAdicionais,
            }}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={texto({
                  fontSize: 16,
                  fontWeight: '700',
                  color: '#397F78',
                })}
              >
                Informações adicionais
              </Text>

              <Text
                style={texto({
                  fontSize: 12,
                  color: '#777777',
                  marginTop: 4,
                })}
              >
                CPF, endereço e informações de saúde (opcional)
              </Text>
            </View>

            <Ionicons
              name={
                mostrarInformacoesAdicionais
                  ? 'chevron-up'
                  : 'chevron-down'
              }
              size={22}
              color={cor('#397F78', 'color')}
            />
          </TouchableOpacity>

          {mostrarInformacoesAdicionais && (
            <View
              style={{
                paddingHorizontal: 16,
                paddingBottom: 16,
              }}
            >
              {/* CPF */}

              <Text
                style={texto({
                  fontSize: 13,
                  fontWeight: '600',
                  color: '#555555',
                  marginBottom: 7,
                })}
              >
                CPF
              </Text>

              <TextInput
                value={cpf}
                onChangeText={(valor) =>
                  setCpf(formatarCPF(valor))
                }
                placeholder="000.000.000-00"
                keyboardType="numeric"
                maxLength={14}
                placeholderTextColor={corPlaceholder}
                style={{
                  borderRadius: 8,
                  padding: 12,
                  ...estiloCampo(15),
                  marginBottom: 16,
                }}
              />

              {/* SEXO */}

              <Text
                style={texto({
                  fontSize: 13,
                  fontWeight: '600',
                  color: '#555555',
                  marginBottom: 7,
                })}
              >
                Sexo
              </Text>

              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  gap: 8,
                  marginBottom: 16,
                }}
              >
                {['Feminino', 'Masculino', 'Outro', 'Não informado'].map(
                  (opcao) => (
                    <TouchableOpacity
                      key={opcao}
                      onPress={() =>
                        setSexo(sexo === opcao ? '' : opcao)
                      }
                      style={{
                        width: '47%',
                        paddingVertical: 11,
                        paddingHorizontal: 8,
                        borderRadius: 8,
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: sexo === opcao
                          ? cor('#EAF6F3')
                          : cor('#FFFFFF'),
                        borderWidth: sexo === opcao ? 2 : 1,
                        borderColor: cor(
                          '#397F78',
                          'borderColor'
                        ),
                      }}
                    >
                      <Text
                        style={texto({
                          fontSize: 12,
                          fontWeight: sexo === opcao ? '700' : '500',
                          color: '#397F78',
                          textAlign: 'center',
                        })}
                      >
                        {opcao}
                      </Text>
                    </TouchableOpacity>
                  )
                )}
              </View>

              {/* ENDEREÇO */}

              <Text
                style={texto({
                  fontSize: 13,
                  fontWeight: '600',
                  color: '#555555',
                  marginBottom: 7,
                })}
              >
                Endereço
              </Text>

              <TextInput
                value={enderecoProprio}
                onChangeText={setEnderecoProprio}
                placeholder="Digite o endereço completo"
                multiline
                placeholderTextColor={corPlaceholder}
                style={{
                  borderRadius: 8,
                  padding: 12,
                  minHeight: 75,
                  textAlignVertical: 'top',
                  ...estiloCampo(15),
                  marginBottom: 20,
                }}
              />

              {/* INFORMAÇÕES DE SAÚDE */}

              <Text
                style={texto({
                  fontSize: 15,
                  fontWeight: '700',
                  color: '#397F78',
                  marginBottom: 14,
                })}
              >
                Informações de saúde
              </Text>

              {/* DIAGNÓSTICOS */}

              <Text
                style={texto({
                  fontSize: 13,
                  fontWeight: '600',
                  color: '#555555',
                  marginBottom: 7,
                })}
              >
                Diagnósticos e condições de saúde
              </Text>

              <TextInput
                value={diagnosticos}
                onChangeText={setDiagnosticos}
                placeholder="Informe diagnósticos ou condições de saúde"
                multiline
                placeholderTextColor={corPlaceholder}
                style={{
                  borderRadius: 8,
                  padding: 12,
                  minHeight: 80,
                  textAlignVertical: 'top',
                  ...estiloCampo(15),
                  marginBottom: 16,
                }}
              />

              {/* ALERGIAS */}

              <Text
                style={texto({
                  fontSize: 13,
                  fontWeight: '600',
                  color: '#555555',
                  marginBottom: 7,
                })}
              >
                Alergias
              </Text>

              <TextInput
                value={alergias}
                onChangeText={setAlergias}
                placeholder="Informe alergias conhecidas"
                multiline
                placeholderTextColor={corPlaceholder}
                style={{
                  borderRadius: 8,
                  padding: 12,
                  minHeight: 75,
                  textAlignVertical: 'top',
                  ...estiloCampo(15),
                  marginBottom: 16,
                }}
              />

              {/* MEDICAMENTOS */}

              <Text
                style={texto({
                  fontSize: 13,
                  fontWeight: '600',
                  color: '#555555',
                  marginBottom: 7,
                })}
              >
                Medicamentos em uso
              </Text>

              <TextInput
                value={medicamentos}
                onChangeText={setMedicamentos}
                placeholder="Informe os medicamentos utilizados"
                multiline
                placeholderTextColor={corPlaceholder}
                style={{
                  borderRadius: 8,
                  padding: 12,
                  minHeight: 75,
                  textAlignVertical: 'top',
                  ...estiloCampo(15),
                  marginBottom: 16,
                }}
              />

              {/* RESTRIÇÕES */}

              <Text
                style={texto({
                  fontSize: 13,
                  fontWeight: '600',
                  color: '#555555',
                  marginBottom: 7,
                })}
              >
                Restrições e cuidados especiais
              </Text>

              <TextInput
                value={restricoes}
                onChangeText={setRestricoes}
                placeholder="Informe restrições ou cuidados necessários"
                multiline
                placeholderTextColor={corPlaceholder}
                style={{
                  borderRadius: 8,
                  padding: 12,
                  minHeight: 75,
                  textAlignVertical: 'top',
                  ...estiloCampo(15),
                }}
              />

              {renderizarControlesLeitura(
                `Informações adicionais. CPF: ${cpf || 'Não informado'}. Sexo: ${sexo || 'Não informado'}. Endereço: ${enderecoProprio || 'Não informado'}. Diagnósticos: ${diagnosticos || 'Não informado'}. Alergias: ${alergias || 'Não informado'}. Medicamentos: ${medicamentos || 'Não informado'}. Restrições e cuidados especiais: ${restricoes || 'Não informado'}.`
              )}
            </View>
          )}
        </View>

        {/* BOTÃO SALVAR */}

        <TouchableOpacity
          onPress={salvarAlteracoes}
          disabled={salvando}
          style={{
            backgroundColor: cor(
              salvando ? '#83AAA4' : '#397F78'
            ),
            padding: 15,
            borderRadius: 9,
            borderWidth: altoContraste ? 2 : 0,
            borderColor: temaEscuro && altoContraste
              ? '#C5DED4'
              : '#000000',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'row',
            gap: 8,
            marginBottom: 40,
            opacity: salvando ? 0.8 : 1,
          }}
        >
          {salvando ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons
                name="save-outline"
                size={19}
                color="#FFFFFF"
              />

              <Text
                style={{
                  color: '#FFFFFF',
                  fontSize: 15,
                  fontWeight: '700',
                }}
              >
                Salvar alterações
              </Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </ContextoTema.Provider>
  );
}
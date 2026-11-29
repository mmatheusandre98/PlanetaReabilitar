
import React, { useState } from 'react';

import {
  View,
  Text as TextoNativo,
  TouchableOpacity,
  Pressable,
  ScrollView,
  TextInput,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from 'react-native';

import { Image as ExpoImage } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';

import { useUrlFoto } from '../utils/fotos';
import styles from '../styles/estilos';

// =====================================================
// TEMA ESCURO
// =====================================================

const CORES_TEMA_ESCURO = {
  '#EAF6F3': '#22302C',
  '#D1EAE3': '#2B3B36',
  '#397F78': '#7FC1B4',
  '#315B57': '#315B57',
  '#75B9A9': '#7FC1B4',
  '#718C87': '#A9B6B2',
  '#E5ECE9': '#40534C',
  '#777777': '#A9B6B2',
  '#9AAEAA': '#A9B6B2',
  '#DCE5E1': '#40534C',
  '#FFFFFF': '#2B3B36',
  '#333333': '#EDF3F1',
  '#F4F8F6': '#16211E',
  '#EAF2F0': '#22302C',
  '#F5F9F7': '#16211E',
  '#A9B6B2': '#A9B6B2',
  '#EDF3F1': '#EDF3F1',
  '#22302C': '#22302C',
  '#2B3B36': '#2B3B36',
  '#16211E': '#16211E',
  '#40534C': '#40534C',
  '#003F3A': '#7FC1B4',
};

// =====================================================
// ALTO CONTRASTE - TEMA CLARO
// =====================================================

const CORES_ALTO_CONTRASTE_CLARO = {
  '#EAF6F3': '#FFFFFF',
  '#D1EAE3': '#FFFFFF',
  '#397F78': '#003F3A',
  '#315B57': '#002B27',
  '#75B9A9': '#00574F',
  '#718C87': '#222222',
  '#E5ECE9': '#000000',
  '#777777': '#222222',
  '#9AAEAA': '#222222',
  '#DCE5E1': '#000000',
  '#FFFFFF': '#FFFFFF',
  '#333333': '#000000',
  '#F4F8F6': '#FFFFFF',
  '#EAF2F0': '#FFFFFF',
  '#F5F9F7': '#FFFFFF',
  '#A9B6B2': '#222222',
  '#EDF3F1': '#000000',
  '#22302C': '#FFFFFF',
  '#2B3B36': '#FFFFFF',
  '#16211E': '#FFFFFF',
  '#40534C': '#000000',
  '#003F3A': '#003F3A',
};

// =====================================================
// ALTO CONTRASTE - TEMA ESCURO
// =====================================================

const CORES_ALTO_CONTRASTE_ESCURO = {
  '#1C2724': '#08110E',
  '#16211E': '#050B09',
  '#22302C': '#111F1A',
  '#243330': '#14231E',
  '#2E3B37': '#192A24',
  '#263B32': '#14271E',
  '#2B3B36': '#111F1A',
  '#31403C': '#B8D5CA',
  '#40534C': '#C5DED4',
  '#EDF3F1': '#FFFFFF',
  '#FFFFFF': '#FFFFFF',
  '#A9B6B2': '#E0ECE7',
  '#8FA09B': '#D6E5DF',
  '#7FC1B4': '#A8FFE8',
  '#7FC1A0': '#A8FFE8',
  '#C8E6DF': '#FFFFFF',
  '#DCEBE6': '#FFFFFF',
};

// =====================================================
// PALETAS FINAIS
// =====================================================

const CORES_CLARO = {
  fundo: '#F5F9F7',
  card: '#FFFFFF',
  caixa: '#FFFFFF',
  borda: '#E5ECE9',
  texto: '#333333',
  secundario: '#777777',
  destaque: '#397F78',
};

const CORES_ESCURO = {
  fundo: '#16211E',
  card: '#2B3B36',
  caixa: '#22302C',
  borda: '#40534C',
  texto: '#EDF3F1',
  secundario: '#A9B6B2',
  destaque: '#7FC1B4',
};

const CORES_HC_CLARO = {
  fundo: '#FFFFFF',
  card: '#FFFFFF',
  caixa: '#FFFFFF',
  borda: '#000000',
  texto: '#000000',
  secundario: '#222222',
  destaque: '#003F3A',
};

const CORES_HC_ESCURO = {
  fundo: '#050B09',
  card: '#111F1A',
  caixa: '#14231E',
  borda: '#C5DED4',
  texto: '#FFFFFF',
  secundario: '#E0ECE7',
  destaque: '#A8FFE8',
};

// =====================================================
// AJUSTE DE CORES E BORDAS
// =====================================================

function ajustarCor(cor, temaEscuro, altoContraste) {
  if (typeof cor !== 'string') return cor;

  const original = cor.toUpperCase();

  if (temaEscuro) {
    const corEscura = CORES_TEMA_ESCURO[original] || original;

    if (altoContraste) {
      return CORES_ALTO_CONTRASTE_ESCURO[corEscura] || corEscura;
    }

    return corEscura;
  }

  if (altoContraste) {
    return CORES_ALTO_CONTRASTE_CLARO[original] || original;
  }

  return original;
}

function ajustarEstiloVisual(estilo, temaEscuro, altoContraste) {
  const estiloBase = StyleSheet.flatten(estilo) || {};
  const estiloAjustado = { ...estiloBase };

  if (estiloAjustado.color) {
    const corOriginal = estiloAjustado.color.toUpperCase();

    if (
      temaEscuro &&
      altoContraste &&
      corOriginal === '#FFFFFF'
    ) {
      estiloAjustado.color = '#FFFFFF';
    } else {
      estiloAjustado.color = ajustarCor(
        estiloAjustado.color,
        temaEscuro,
        altoContraste
      );
    }
  }

  if (estiloAjustado.backgroundColor) {
    estiloAjustado.backgroundColor = ajustarCor(
      estiloAjustado.backgroundColor,
      temaEscuro,
      altoContraste
    );
  }

  if (estiloAjustado.borderColor) {
    estiloAjustado.borderColor = ajustarCor(
      estiloAjustado.borderColor,
      temaEscuro,
      altoContraste
    );
  }

  if (
    altoContraste &&
    typeof estiloBase.backgroundColor === 'string' &&
    typeof estiloBase.borderRadius === 'number' &&
    estiloBase.borderRadius >= 8 &&
    estiloBase.padding !== undefined
  ) {
    estiloAjustado.borderWidth = 2;
    estiloAjustado.borderColor = temaEscuro ? '#C5DED4' : '#000000';
  }

  return estiloAjustado;
}

// =====================================================
// AJUSTE DE ACESSIBILIDADE DO TEXTO
// =====================================================

function ajustarEstiloTexto(
  estilo,
  tamanhoTexto,
  temaEscuro,
  altoContraste
) {
  const estiloBase = StyleSheet.flatten(estilo) || {};

  const estiloVisual = ajustarEstiloVisual(
    estiloBase,
    temaEscuro,
    altoContraste
  );

  if (
    tamanhoTexto !== 'aumentado' ||
    typeof estiloBase.fontSize !== 'number'
  ) {
    return estiloVisual;
  }

  return {
    ...estiloVisual,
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

export default function Pacientes({
  pacientes = [],
  carregando,
  onSalvarPaciente,
  onAbrirPaciente,
  onExcluirPaciente,
  onVoltar,
  origem = 'Perfil',
  onCadastroConcluido,
  tamanhoTexto = 'normal',
  temaEscuro = false,
  altoContraste = false,
  leituraEmVozAlta = false,
  onLerTexto,
  onPararLeitura,
}) {
  const [formularioAberto, setFormularioAberto] = useState(false);
  const [nome, setNome] = useState('');
  const [dataNascimento, setDataNascimento] = useState('');
  const [busca, setBusca] = useState('');

  // =====================================================
  // NOVOS CAMPOS DO DEPENDENTE
  // =====================================================

  const [informacoesAdicionaisAbertas, setInformacoesAdicionaisAbertas] =
    useState(false);

  const [cpf, setCpf] = useState('');
  const [sexo, setSexo] = useState('');
  const [enderecoProprio, setEnderecoProprio] = useState('');
  const [diagnosticos, setDiagnosticos] = useState('');
  const [alergias, setAlergias] = useState('');
  const [medicamentos, setMedicamentos] = useState('');
  const [restricoes, setRestricoes] = useState('');

  // =====================================================
  // CORES E ESTILOS
  // =====================================================

  const cores = temaEscuro
    ? altoContraste
      ? CORES_HC_ESCURO
      : CORES_ESCURO
    : altoContraste
      ? CORES_HC_CLARO
      : CORES_CLARO;

  const corVisual = (cor) =>
    ajustarCor(cor, temaEscuro, altoContraste);

  const visual = (estilo) =>
    ajustarEstiloVisual(estilo, temaEscuro, altoContraste);

  const texto = (estilo) =>
    ajustarEstiloTexto(
      estilo,
      tamanhoTexto,
      temaEscuro,
      altoContraste
    );

  const corTextoBotao = temaEscuro && altoContraste
    ? '#08110E'
    : '#FFFFFF';

  const estiloCampo = {
    fontSize: tamanhoTexto === 'aumentado' ? 17 : 14,
    color: cores.texto,
    backgroundColor: cores.caixa,
    borderColor: cores.borda,
    borderWidth: altoContraste ? 2 : 1,
  };

  const corPlaceholder = cores.secundario;
  const corCard = cores.card;
  const corCaixa = cores.caixa;

  // =====================================================
  // BUSCA
  // =====================================================

  const normalizarTexto = (valor) =>
    String(valor || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();

  const pacientesFiltrados = pacientes
    .filter((paciente) =>
      normalizarTexto(paciente.nome).includes(
        normalizarTexto(busca)
      )
    )
    .sort((a, b) =>
      String(a.nome || '').localeCompare(
        String(b.nome || ''),
        'pt-BR'
      )
    );

  // =====================================================
  // CONTROLES DE LEITURA EM VOZ ALTA
  // =====================================================

  function renderizarControlesLeitura(conteudo) {
    if (!leituraEmVozAlta || !conteudo || !onLerTexto) {
      return null;
    }

    return (
      <View style={estilosLeitura.container}>
        <Pressable
          style={[
            estilosLeitura.botao,
            {
              backgroundColor: cores.caixa,
              borderWidth: altoContraste ? 2 : 0,
              borderColor: cores.borda,
            },
          ]}
          onPress={(event) => {
            event.stopPropagation();
            onLerTexto(conteudo);
          }}
          accessibilityRole="button"
          accessibilityLabel="Ouvir conteúdo"
        >
          <Ionicons
            name="volume-high-outline"
            size={17}
            color={cores.destaque}
          />

          <TextoNativo
            style={[
              estilosLeitura.textoBotao,
              { color: cores.destaque },
              texto({}),
            ]}
          >
            Ouvir
          </TextoNativo>
        </Pressable>

        <Pressable
          style={[
            estilosLeitura.botao,
            {
              backgroundColor: cores.caixa,
              borderWidth: altoContraste ? 2 : 0,
              borderColor: cores.borda,
            },
          ]}
          onPress={(event) => {
            event.stopPropagation();
            onPararLeitura?.();
          }}
          accessibilityRole="button"
          accessibilityLabel="Parar leitura"
        >
          <Ionicons
            name="stop-circle-outline"
            size={17}
            color={cores.destaque}
          />

          <TextoNativo
            style={[
              estilosLeitura.textoBotao,
              { color: cores.destaque },
            ]}
          >
            Parar
          </TextoNativo>
        </Pressable>
      </View>
    );
  }

  // =====================================================
  // FORMATAÇÃO DE DATAS
  // =====================================================

  function formatarData(valor) {
    const numeros = valor.replace(/\D/g, '').slice(0, 8);

    if (numeros.length <= 2) {
      return numeros;
    }

    if (numeros.length <= 4) {
      return `${numeros.slice(0, 2)}/${numeros.slice(2)}`;
    }

    return `${numeros.slice(0, 2)}/${numeros.slice(2, 4)}/${numeros.slice(4)}`;
  }

function formatarCPF(valor) {
  return valor
    .replace(/\D/g, '')
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

  function formatarDataExibicao(data) {
    if (!data) return 'Não informada';

    const partes = data.split('-');

    if (partes.length !== 3) return data;

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }

  // =====================================================
  // CAMPO ADICIONAL REUTILIZÁVEL
  // =====================================================

  function renderCampoAdicional(
    titulo,
    valor,
    atualizar,
    placeholder,
    multiline = false
   ) {
    return (
      <View style={{ marginBottom: 14 }}>
        <TextoNativo
          style={texto({
            fontSize: 13,
            fontWeight: '600',
            marginBottom: 8,
            color: cores.texto,
          })}
        >
          {titulo}
        </TextoNativo>

        <TextInput
          value={valor}
          onChangeText={atualizar}
          placeholder={placeholder}
          placeholderTextColor={corPlaceholder}
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
          style={[
            estiloCampo,
            {
              borderRadius: 8,
              padding: 12,
              minHeight: multiline ? 85 : 46,
            },
          ]}
        />
      </View>
    );
  }


function renderSelecaoSexo() {
  const opcoes = [
    'Masculino',
    'Feminino',
    'Outro',
    'Não informado',
  ];

  return (
    <View style={{ marginBottom: 14 }}>
      <TextoNativo
        style={texto({
          fontSize: 13,
          fontWeight: '600',
          marginBottom: 8,
          color: cores.texto,
        })}
      >
        Sexo
      </TextoNativo>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap',justifyContent: 'center', gap: 8 }}>
        {opcoes.map((opcao) => {
          const selecionado = sexo === opcao;

          return (
            <TouchableOpacity
              key={opcao}
              onPress={() => setSexo(opcao)}
              accessibilityRole="radio"
              accessibilityState={{ selected: selecionado }}
              style={{
                width: '47%',
                paddingVertical: 11,
                paddingHorizontal: 14,
                borderRadius: 8,
                borderWidth: altoContraste ? 2 : 1,
                borderColor: selecionado ? cores.destaque : cores.borda,
                backgroundColor: selecionado ? cores.destaque : cores.caixa,
              }}
            >
              <TextoNativo
  style={{
    color: selecionado ? corTextoBotao : cores.texto,
    fontSize: 13,
    fontWeight: selecionado ? '700' : '500',
    textAlign: 'center',
    width: '100%',
  }}
>
  {opcao}
</TextoNativo>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}


  // =====================================================
  // FORMULÁRIO
  // =====================================================

  function limparFormulario() {
    setNome('');
    setDataNascimento('');

    setCpf('');
    setSexo('');
    setEnderecoProprio('');
    setDiagnosticos('');
    setAlergias('');
    setMedicamentos('');
    setRestricoes('');

    setInformacoesAdicionaisAbertas(false);
    setFormularioAberto(false);
  }

  async function salvar() {
    const nomeLimpo = nome.trim();
    const dataLimpa = dataNascimento.trim();

    if (!nomeLimpo || !dataLimpa) {
      Alert.alert(
        'Atenção',
        'Informe o nome completo e a data de nascimento.'
      );
      return;
    }

    const sucesso = await onSalvarPaciente({
      nome: nomeLimpo,
      data_nascimento: dataLimpa,

      cpf,
      sexo,
      endereco_proprio: enderecoProprio,
      diagnosticos_condicoes_saude: diagnosticos,
      alergias,
      medicamentos_em_uso: medicamentos,
      restricoes_cuidados_especiais: restricoes,
    });

    if (sucesso) {
      limparFormulario();

      if (origem === 'Agenda' && onCadastroConcluido) {
        onCadastroConcluido();
      }
    }
  }

  // =====================================================
  // TELA
  // =====================================================

  return (
    <ScrollView
  style={[
    visual(styles.page),
    {
      flex: 1,
      backgroundColor: cores.fundo,
    },
  ]}
  contentContainerStyle={{
    paddingBottom: 110,
  }}
  keyboardShouldPersistTaps="handled"
  showsVerticalScrollIndicator={false}
>
      {/* VOLTAR */}

      <TouchableOpacity
        onPress={onVoltar}
        style={visual({
          alignSelf: 'flex-start',
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: 10,
          marginBottom: 8,
        })}
        accessibilityRole="button"
        accessibilityLabel={
          origem === 'Agenda'
            ? 'Voltar ao agendamento'
            : origem === 'Inicio'
              ? 'Voltar ao início'
              : 'Voltar ao perfil'
        }
      >
        <Ionicons
          name="arrow-back"
          size={20}
          color={cores.destaque}
        />

        <TextoNativo
          style={texto({
            color: cores.destaque,
            fontSize: 15,
            fontWeight: '600',
            marginLeft: 6,
          })}
        >
          {origem === 'Agenda'
            ? 'Voltar ao agendamento'
            : origem === 'Inicio'
              ? 'Voltar ao início'
              : 'Voltar ao perfil'}
        </TextoNativo>
      </TouchableOpacity>

      {/* TÍTULO */}

      <TextoNativo
        style={[
          texto(styles.pageTitle),
          {
            color: cores.texto,
          },
        ]}
      >
        Meus dependentes
      </TextoNativo>

      <TextoNativo
        style={[
          texto(styles.sectionDescription),
          {
            color: cores.secundario,
          },
        ]}
      >
        Gerencie os dependentes vinculados à sua conta.
      </TextoNativo>

      {renderizarControlesLeitura(
        'Meus dependentes. Gerencie os dependentes vinculados à sua conta.'
      )}

      {/* ADICIONAR DEPENDENTE */}

      {!formularioAberto ? (
        <TouchableOpacity
          style={{
            backgroundColor: cores.destaque,
            padding: 16,
            borderRadius: 12,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            marginTop: 20,
            marginBottom: 24,
            borderWidth: altoContraste ? 2 : 0,
            borderColor: cores.borda,
          }}
          onPress={() => setFormularioAberto(true)}
          accessibilityRole="button"
        >
          <Ionicons
            name="add-circle-outline"
            size={22}
            color={corTextoBotao}
          />

          <TextoNativo
            style={{
              color: corTextoBotao,
              fontSize: tamanhoTexto === 'aumentado' ? 18 : 15,
              fontWeight: '600',
            }}
          >
            Adicionar dependente
          </TextoNativo>
        </TouchableOpacity>
      ) : (
        <View
          style={{
            backgroundColor: corCard,
            padding: 18,
            borderRadius: 12,
            marginTop: 20,
            marginBottom: 24,
            borderWidth: altoContraste ? 2 : 1,
            borderColor: cores.borda,
          }}
        >
          <TextoNativo
            style={texto({
              fontSize: 17,
              fontWeight: '600',
              color: cores.destaque,
              marginBottom: 18,
            })}
          >
            Novo dependente
          </TextoNativo>

          {/* NOME */}

          <TextoNativo
            style={texto({
              fontSize: 13,
              fontWeight: '600',
              marginBottom: 8,
              color: cores.texto,
            })}
          >
            Nome completo
          </TextoNativo>

          <TextInput
            value={nome}
            onChangeText={setNome}
            placeholder="Digite o nome completo"
            placeholderTextColor={corPlaceholder}
            style={[
              {
                borderWidth: estiloCampo.borderWidth,
                borderRadius: 8,
                padding: 12,
                marginBottom: 16,
                backgroundColor: corCaixa,
                color: estiloCampo.color,
                borderColor: estiloCampo.borderColor,
              },
              estiloCampo,
            ]}
          />

          {/* DATA DE NASCIMENTO */}

          <TextoNativo
            style={texto({
              fontSize: 13,
              fontWeight: '600',
              marginBottom: 8,
              color: cores.texto,
            })}
          >
            Data de nascimento
          </TextoNativo>

          <TextInput
            value={dataNascimento}
            onChangeText={(textoDigitado) => {
              setDataNascimento(formatarData(textoDigitado));
            }}
            placeholder="DD/MM/AAAA"
            placeholderTextColor={corPlaceholder}
            keyboardType="numeric"
            maxLength={10}
            style={[
              {
                borderWidth: estiloCampo.borderWidth,
                borderRadius: 8,
                padding: 12,
                marginBottom: 8,
                backgroundColor: corCaixa,
                color: estiloCampo.color,
                borderColor: estiloCampo.borderColor,
              },
              estiloCampo,
            ]}
          />

          <TextoNativo
            style={texto({
              fontSize: 12,
              color: cores.secundario,
              marginBottom: 18,
            })}
          >
            Informe a data no formato dia/mês/ano. Exemplo: 23/08/2015.
          </TextoNativo>

          {/* INFORMAÇÕES ADICIONAIS */}

          <TouchableOpacity
            onPress={() =>
              setInformacoesAdicionaisAbertas(
                !informacoesAdicionaisAbertas
              )
            }
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: 14,
              marginBottom: 14,
              borderRadius: 8,
              backgroundColor: corCaixa,
              borderWidth: altoContraste ? 2 : 1,
              borderColor: cores.borda,
            }}
            accessibilityRole="button"
            accessibilityLabel="Informações adicionais opcionais"
            accessibilityState={{
              expanded: informacoesAdicionaisAbertas,
            }}
          >
            <TextoNativo
              style={{
                color: cores.destaque,
                fontSize: 14,
                fontWeight: '600',
              }}
            >
              Informações adicionais (opcional)
            </TextoNativo>

            <Ionicons
              name={
                informacoesAdicionaisAbertas
                  ? 'chevron-up'
                  : 'chevron-down'
              }
              size={20}
              color={cores.destaque}
            />
          </TouchableOpacity>

          {informacoesAdicionaisAbertas && (
            <View
              style={{
                backgroundColor: corCaixa,
                padding: 14,
                borderRadius: 8,
                marginBottom: 16,
                borderWidth: altoContraste ? 2 : 1,
                borderColor: cores.borda,
              }}
            >
             {renderCampoAdicional(
              'CPF',
               cpf,
               (valor) => setCpf(formatarCPF(valor)),
               '000.000.000-00'
)}

             {renderSelecaoSexo()}

              {renderCampoAdicional(
                'Endereço próprio',
                enderecoProprio,
                setEnderecoProprio,
                'Informe o endereço',
              )}

              {renderCampoAdicional(
                'Diagnósticos e condições de saúde',
                diagnosticos,
                setDiagnosticos,
                'Descreva os diagnósticos ou condições de saúde',
                true
              )}

              {renderCampoAdicional(
                'Alergias',
                alergias,
                setAlergias,
                'Informe as alergias',
                true
              )}

              {renderCampoAdicional(
                'Medicamentos em uso',
                medicamentos,
                setMedicamentos,
                'Informe os medicamentos utilizados',
                true
              )}

              {renderCampoAdicional(
                'Restrições e cuidados especiais',
                restricoes,
                setRestricoes,
                'Descreva restrições ou cuidados necessários',
                true
              )}
            </View>
          )}

          {renderizarControlesLeitura(
            'Para cadastrar um dependente, informe o nome completo e a data de nascimento. Os demais dados são opcionais e ficam disponíveis em informações adicionais.'
          )}

          {/* SALVAR */}

          <TouchableOpacity
            onPress={salvar}
            style={{
              backgroundColor: cores.destaque,
              padding: 14,
              borderRadius: 8,
              alignItems: 'center',
              marginBottom: 10,
              borderWidth: altoContraste ? 2 : 0,
              borderColor: cores.borda,
            }}
            accessibilityRole="button"
          >
            <TextoNativo
              style={{
                color: corTextoBotao,
                fontWeight: '600',
                fontSize: tamanhoTexto === 'aumentado' ? 17 : 14,
              }}
            >
              Salvar dependente
            </TextoNativo>
          </TouchableOpacity>

          {/* CANCELAR */}

          <TouchableOpacity
            onPress={limparFormulario}
            style={{
              padding: 12,
              alignItems: 'center',
            }}
            accessibilityRole="button"
          >
            <TextoNativo
              style={texto({
                color: cores.secundario,
                fontWeight: '600',
              })}
            >
              Cancelar
            </TextoNativo>
          </TouchableOpacity>
        </View>
      )}

      {/* BUSCA */}

      {pacientes.length > 0 && (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            borderWidth: altoContraste ? 2 : 1,
            borderColor: cores.borda,
            borderRadius: 10,
            backgroundColor: corCard,
            paddingHorizontal: 12,
            marginBottom: 12,
          }}
        >
          <Ionicons
            name="search-outline"
            size={18}
            color={cores.secundario}
          />

          <TextInput
            style={{
              flex: 1,
              paddingVertical: 10,
              fontSize: tamanhoTexto === 'aumentado' ? 17 : 14,
              color: cores.texto,
            }}
            placeholder="Buscar por nome"
            placeholderTextColor={corPlaceholder}
            value={busca}
            onChangeText={setBusca}
            autoCapitalize="none"
            accessibilityLabel="Buscar dependente por nome"
          />

          {busca !== '' && (
            <Pressable
              onPress={() => setBusca('')}
              accessibilityRole="button"
              accessibilityLabel="Limpar busca"
            >
              <Ionicons
                name="close-circle"
                size={18}
                color={cores.secundario}
              />
            </Pressable>
          )}
        </View>
      )}

      {/* LISTA DE DEPENDENTES */}

      {carregando ? (
        <ActivityIndicator
          size="large"
          color={cores.destaque}
          style={{ marginTop: 20 }}
        />
      ) : pacientesFiltrados.length === 0 ? (
        <View
          style={{
            alignItems: 'center',
            paddingVertical: 35,
            paddingHorizontal: 20,
          }}
        >
          <Ionicons
            name="people-outline"
            size={48}
            color={cores.secundario}
          />

          <TextoNativo
            style={texto({
              fontSize: 16,
              fontWeight: '600',
              color: cores.destaque,
              marginTop: 14,
            })}
          >
            {pacientes.length === 0
              ? 'Nenhum dependente cadastrado'
              : 'Nenhum dependente encontrado'}
          </TextoNativo>

          <TextoNativo
            style={texto({
              fontSize: 13,
              color: cores.secundario,
              textAlign: 'center',
              marginTop: 8,
              lineHeight: 20,
            })}
          >
            Os dependentes que você cadastrar aparecerão aqui.
          </TextoNativo>

          {renderizarControlesLeitura(
            'Nenhum dependente cadastrado. Os dependentes que você cadastrar aparecerão aqui.'
          )}
        </View>
      ) : (
        pacientesFiltrados.map((paciente) => {
          const dataNascimentoFormatada = formatarDataExibicao(
            paciente.data_nascimento
          );

          return (
            <View
              key={paciente.id}
              style={{
                backgroundColor: corCard,
                padding: 16,
                borderRadius: 12,
                marginBottom: 12,
                borderWidth: altoContraste ? 2 : 1,
                borderColor: cores.borda,
              }}
            >
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => onAbrirPaciente(paciente)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                }}
                accessibilityRole="button"
              >
                <FotoPaciente
                  caminho={paciente.foto_perfil}
                  corIcone={cores.destaque}
                  corFundo={cores.caixa}
                  temaEscuro={temaEscuro}
                  altoContraste={altoContraste}
                />

                <View style={{ flex: 1 }}>
                  <TextoNativo
                    style={texto({
                      fontSize: 15,
                      fontWeight: '600',
                      color: cores.texto,
                    })}
                  >
                    {paciente.nome}
                  </TextoNativo>

                  <TextoNativo
                    style={texto({
                      fontSize: 12,
                      color: cores.secundario,
                      marginTop: 4,
                    })}
                  >
                    Nascimento: {dataNascimentoFormatada}
                  </TextoNativo>
                </View>

                <Ionicons
                  name="chevron-forward"
                  size={21}
                  color={cores.destaque}
                />
              </TouchableOpacity>

              {renderizarControlesLeitura(
                `Dependente: ${paciente.nome}. Data de nascimento: ${dataNascimentoFormatada}.`
              )}

              {/* EXCLUIR DEPENDENTE */}

              <TouchableOpacity
                onPress={() => {
                  Alert.alert(
                    'Excluir dependente',
                    `Tem certeza de que deseja excluir ${paciente.nome}?`,
                    [
                      {
                        text: 'Cancelar',
                        style: 'cancel',
                      },
                      {
                        text: 'Excluir',
                        style: 'destructive',
                        onPress: () => onExcluirPaciente?.(paciente),
                      },
                    ]
                  );
                }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  alignSelf: 'flex-end',
                  gap: 7,
                  paddingVertical: 10,
                  paddingHorizontal: 12,
                  marginTop: 12,
                  borderRadius: 8,
                  borderWidth: altoContraste ? 2 : 1,
                  borderColor: cores.borda,
                }}
                accessibilityRole="button"
                accessibilityLabel={`Excluir dependente ${paciente.nome}`}
              >
                <Ionicons
                  name="trash-outline"
                  size={17}
                  color={cores.destaque}
                />

                <TextoNativo
                  style={texto({
                    fontSize: 13,
                    fontWeight: '600',
                    color: cores.destaque,
                  })}
                >
                  Excluir
                </TextoNativo>
              </TouchableOpacity>
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

// =====================================================
// FOTO DO DEPENDENTE
// =====================================================

function FotoPaciente({
  caminho,
  corIcone,
  corFundo,
}) {
  const url = useUrlFoto(caminho);

  if (!url) {
    return (
      <View
        style={{
          width: 46,
          height: 46,
          borderRadius: 23,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: corFundo,
          borderWidth: 1,
          borderColor: corIcone,
        }}
      >
        <Ionicons
          name="person-outline"
          size={27}
          color={corIcone}
        />
      </View>
    );
  }

  return (
    <ExpoImage
      source={{ uri: url }}
      style={{
        width: 46,
        height: 46,
        borderRadius: 23,
      }}
      contentFit="cover"
      cachePolicy="none"
    />
  );
}


// =====================================================
// ESTILOS DE LEITURA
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


import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import { Image as ExpoImage } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';

import styles from '../styles/estilos';

// =====================================================
// PALETAS DE CORES
// =====================================================

const CORES = {
  claro: {
    pagina: '#F5F9F7',
    formulario: '#FFFFFF',
    avatar: '#EAF6F3',
    campo: '#FFFFFF',
    texto: '#333333',
    textoSecundario: '#777777',
    destaque: '#397F78',
    botao: '#397F78',
    borda: '#DCE5E1',
    placeholder: '#777777',
  },

  escuro: {
    pagina: '#16211E',
    formulario: '#2B3B36',
    avatar: '#22302C',
    campo: '#22302C',
    texto: '#EDF3F1',
    textoSecundario: '#A9B6B2',
    destaque: '#7FC1B4',
    botao: '#315B57',
    borda: '#40534C',
    placeholder: '#A9B6B2',
  },

  altoContrasteClaro: {
    pagina: '#FFFFFF',
    formulario: '#FFFFFF',
    avatar: '#FFFFFF',
    campo: '#FFFFFF',
    texto: '#000000',
    textoSecundario: '#222222',
    destaque: '#003F3A',
    botao: '#003F3A',
    borda: '#000000',
    placeholder: '#222222',
  },

  altoContrasteEscuro: {
    pagina: '#050B09',
    formulario: '#111F1A',
    avatar: '#14231E',
    campo: '#14231E',
    texto: '#FFFFFF',
    textoSecundario: '#E0ECE7',
    destaque: '#A8FFE8',
    botao: '#1B5145',
    borda: '#C5DED4',
    placeholder: '#E0ECE7',
  },
};

// =====================================================
// FORMATAÇÃO DOS CAMPOS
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

function converterDataParaISO(valor) {
  if (!valor) return '';

  const partes = valor.split('/');

  if (partes.length !== 3) return valor;

  const [dia, mes, ano] = partes;

  if (
    dia.length !== 2 ||
    mes.length !== 2 ||
    ano.length !== 4
  ) {
    return valor;
  }

  return `${ano}-${mes}-${dia}`;
}

function converterDataParaExibicao(valor) {
  if (!valor) return '';

  const partes = valor.split('-');

  if (partes.length !== 3) return valor;

  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function formatarTelefone(valor) {
  const numeros = valor.replace(/\D/g, '').slice(0, 11);

  if (numeros.length === 0) return '';

  if (numeros.length <= 2) {
    return `(${numeros}`;
  }

  if (numeros.length <= 6) {
    return `(${numeros.slice(0, 2)}) ${numeros.slice(2)}`;
  }

  if (numeros.length <= 10) {
    return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 6)}-${numeros.slice(6)}`;
  }

  return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 7)}-${numeros.slice(7)}`;
}

function formatarRG(valor) {
  return valor
    .toUpperCase()
    .replace(/[^0-9A-Z.-]/g, '');
}

// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================

export default function EditarPerfil({
  usuarioLogado,
  dadosPerfil,
  fotoPerfil,
  selecionarFoto,
  onVoltar,
  onSalvar,
  carregando,
  tamanhoTexto = 'normal',
  altoContraste = false,
  temaEscuro = false,

  leituraEmVozAlta = false,
  onLerTexto,
  onPararLeitura,
}) {
  const metadados = usuarioLogado?.user_metadata || {};

  const [nome, setNome] = useState(
    metadados.nome || ''
  );

  const [telefone, setTelefone] = useState(
    formatarTelefone(metadados.telefone || '')
  );

  const [email, setEmail] = useState(
    usuarioLogado?.email || ''
  );

  const [dataNascimento, setDataNascimento] = useState(
    converterDataParaExibicao(metadados.data_nascimento || '')
  );

  const [rg, setRg] = useState(
    formatarRG(metadados.rg || '')
  );

  const [enderecoCompleto, setEnderecoCompleto] = useState(
    metadados.endereco_completo || ''
  );

  const [telefoneSecundario, setTelefoneSecundario] = useState(
    formatarTelefone(metadados.telefone_secundario || '')
  );

  const [contatoEmergenciaNome, setContatoEmergenciaNome] = useState(
    metadados.contato_emergencia_nome || ''
  );

  const [contatoEmergenciaTelefone, setContatoEmergenciaTelefone] =
    useState(
      formatarTelefone(metadados.contato_emergencia_telefone || '')
    );

  const [preferenciaContato, setPreferenciaContato] = useState(
    metadados.preferencia_contato || ''
  );

  const [observacoesAdministrativas, setObservacoesAdministrativas] =
    useState(
      metadados.observacoes_administrativas || ''
    );

    useEffect(() => {
  const dados = dadosPerfil || {};
  const metadados = usuarioLogado?.user_metadata || {};

  setNome(dados.nome ?? metadados.nome ?? '');

  setTelefone(
    formatarTelefone(dados.telefone ?? metadados.telefone ?? '')
  );

  setEmail(usuarioLogado?.email || '');

  setDataNascimento(
    converterDataParaExibicao(
      dados.data_nascimento ?? metadados.data_nascimento ?? ''
    )
  );

  setRg(formatarRG(dados.rg ?? metadados.rg ?? ''));

  setEnderecoCompleto(
    dados.endereco_completo ?? metadados.endereco_completo ?? ''
  );

  setTelefoneSecundario(
    formatarTelefone(
      dados.telefone_secundario ?? metadados.telefone_secundario ?? ''
    )
  );

  setContatoEmergenciaNome(
    dados.contato_emergencia_nome ??
    metadados.contato_emergencia_nome ??
    ''
  );

  setContatoEmergenciaTelefone(
    formatarTelefone(
      dados.contato_emergencia_telefone ??
      metadados.contato_emergencia_telefone ??
      ''
    )
  );

  setPreferenciaContato(
    dados.preferencia_contato ?? metadados.preferencia_contato ?? ''
  );

  setObservacoesAdministrativas(
    dados.observacoes_administrativas ??
    metadados.observacoes_administrativas ??
    ''
  );
}, [dadosPerfil, usuarioLogado?.email, usuarioLogado?.user_metadata]);

  // =====================================================
  // CONFIGURAÇÃO VISUAL
  // =====================================================

  const paleta = altoContraste
    ? temaEscuro
      ? CORES.altoContrasteEscuro
      : CORES.altoContrasteClaro
    : temaEscuro
      ? CORES.escuro
      : CORES.claro;

  const aumentarTexto = tamanhoTexto === 'aumentado';

  const tamanho = (valor) =>
    aumentarTexto ? Math.round(valor * 1.2) : valor;

  const estiloTexto = (estilo = {}) => {
    const estiloBase = StyleSheet.flatten(estilo) || {};

    return {
      ...estiloBase,
      color: paleta.texto,
      fontSize:
        typeof estiloBase.fontSize === 'number'
          ? tamanho(estiloBase.fontSize)
          : estiloBase.fontSize,
      lineHeight:
        typeof estiloBase.lineHeight === 'number'
          ? tamanho(estiloBase.lineHeight)
          : estiloBase.lineHeight,
    };
  };

  const borda = altoContraste ? 2 : 1;

  // =====================================================
  // ESTILO DOS CAMPOS
  // =====================================================

  const estiloCampo = {
    borderRadius: 8,
    padding: 13,
    fontSize: tamanho(14),
    color: paleta.texto,
    backgroundColor: paleta.campo,
    borderColor: paleta.borda,
    borderWidth: borda,
    marginBottom: 18,
  };

  // =====================================================
  // LEITURA EM VOZ ALTA
  // =====================================================

  const renderizarControlesLeitura = (conteudo) => {
    if (!leituraEmVozAlta || !conteudo || !onLerTexto) {
      return null;
    }

    return (
      <View style={estilosLeitura.container}>
        <TouchableOpacity
          style={[
            estilosLeitura.botao,
            {
              backgroundColor: paleta.avatar,
              borderColor: paleta.borda,
              borderWidth: altoContraste ? 2 : 0,
            },
          ]}
          onPress={() => onLerTexto(conteudo)}
          accessibilityRole="button"
          accessibilityLabel="Ouvir conteúdo"
        >
          <Ionicons
            name="volume-high-outline"
            size={17}
            color={paleta.destaque}
          />

          <Text
            style={[
              estilosLeitura.textoBotao,
              {
                color: paleta.destaque,
                fontSize: tamanho(12),
              },
            ]}
          >
            Ouvir
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            estilosLeitura.botao,
            {
              backgroundColor: paleta.avatar,
              borderColor: paleta.borda,
              borderWidth: altoContraste ? 2 : 0,
            },
          ]}
          onPress={() => onPararLeitura?.()}
          accessibilityRole="button"
          accessibilityLabel="Parar leitura"
        >
          <Ionicons
            name="stop-circle-outline"
            size={17}
            color={paleta.destaque}
          />

          <Text
            style={[
              estilosLeitura.textoBotao,
              {
                color: paleta.destaque,
                fontSize: tamanho(12),
              },
            ]}
          >
            Parar
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  // =====================================================
  // OPÇÕES DE FOTO
  // =====================================================

  function abrirOpcoesFoto() {
    Alert.alert(
      'Foto de perfil',
      'Como deseja adicionar sua foto?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Escolher da galeria',
          onPress: () => selecionarFoto('galeria'),
        },
        {
          text: 'Tirar uma foto',
          onPress: () => selecionarFoto('camera'),
        },
      ]
    );
  }

  // =====================================================
  // SALVAR PERFIL
  // =====================================================

  async function salvar() {
    if (!nome.trim() || !telefone.trim() || !email.trim()) {
      Alert.alert('Atenção', 'Preencha todos os campos.');
      return;
    }

    const sucesso = await onSalvar({
      nome: nome.trim(),
      telefone: telefone.trim(),
      email: email.trim(),

      data_nascimento: converterDataParaISO(dataNascimento),
      rg: rg.trim(),
      endereco_completo: enderecoCompleto,
      telefone_secundario: telefoneSecundario,
      contato_emergencia_nome: contatoEmergenciaNome,
      contato_emergencia_telefone: contatoEmergenciaTelefone,
      preferencia_contato: preferenciaContato,
      observacoes_administrativas: observacoesAdministrativas,
    });

    if (sucesso) {
      onVoltar();
    }
  }

  // =====================================================
  // EXIBIÇÃO
  // =====================================================

  return (
    <ScrollView
      style={[
        styles.page,
        {
          backgroundColor: paleta.pagina,
        },
      ]}
      contentContainerStyle={{
        paddingBottom: 30,
      }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {/* VOLTAR */}

      <TouchableOpacity
        onPress={onVoltar}
        accessibilityRole="button"
        accessibilityLabel="Voltar ao perfil"
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginBottom: 20,
          gap: 8,
        }}
      >
        <Ionicons
          name="arrow-back"
          size={22}
          color={paleta.destaque}
        />

        <Text
          style={{
            color: paleta.destaque,
            fontSize: tamanho(15),
            fontWeight: '600',
          }}
        >
          Voltar ao perfil
        </Text>
      </TouchableOpacity>

      {/* TÍTULO */}

      <Text
        style={[
          estiloTexto(styles.pageTitle),
          {
            color: paleta.texto,
          },
        ]}
      >
        Editar perfil
      </Text>

      <Text
        style={[
          estiloTexto(styles.sectionDescription),
          {
            color: paleta.textoSecundario,
          },
        ]}
      >
        Atualize suas informações de responsável.
      </Text>

      {renderizarControlesLeitura(
        'Editar perfil. Atualize suas informações de responsável.'
      )}

      {/* FOTO DE PERFIL */}

      <View
        style={{
          alignItems: 'center',
          marginTop: 25,
          marginBottom: 28,
        }}
      >
        <TouchableOpacity
          onPress={abrirOpcoesFoto}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Alterar foto de perfil"
          style={{
            width: 112,
            height: 112,
            borderRadius: 56,
            backgroundColor: paleta.avatar,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            borderWidth: altoContraste ? 3 : 2,
            borderColor: paleta.destaque,
          }}
        >
          {fotoPerfil ? (
            <ExpoImage
              source={{ uri: fotoPerfil }}
              style={{
                width: '100%',
                height: '100%',
              }}
              contentFit="cover"
            />
          ) : (
            <Ionicons
              name="person"
              size={55}
              color={paleta.destaque}
            />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={abrirOpcoesFoto}
          accessibilityRole="button"
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            marginTop: 12,
          }}
        >
          <Ionicons
            name="camera-outline"
            size={18}
            color={paleta.destaque}
          />

          <Text
            style={{
              color: paleta.destaque,
              fontWeight: '600',
              fontSize: tamanho(14),
            }}
          >
            Alterar foto
          </Text>
        </TouchableOpacity>

        {renderizarControlesLeitura(
          'Foto de perfil. Alterar foto. Escolha uma imagem da galeria ou tire uma nova foto.'
        )}
      </View>

      {/* FORMULÁRIO */}

      <View
        style={{
          backgroundColor: paleta.formulario,
          borderRadius: 12,
          padding: 18,
          borderWidth: altoContraste ? 2 : 1,
          borderColor: paleta.borda,
          marginBottom: 24,
        }}
      >
        {/* NOME */}

        <Text
          style={{
            fontSize: tamanho(14),
            fontWeight: '600',
            color: paleta.texto,
            marginBottom: 8,
          }}
        >
          Nome completo
        </Text>

        {renderizarControlesLeitura(
          'Campo nome completo. Digite seu nome completo.'
        )}

        <TextInput
          value={nome}
          onChangeText={setNome}
          placeholder="Digite seu nome completo"
          placeholderTextColor={paleta.placeholder}
          autoCapitalize="words"
          accessibilityLabel="Nome completo"
          style={estiloCampo}
        />

        {/* TELEFONE */}

        <Text
          style={{
            fontSize: tamanho(14),
            fontWeight: '600',
            color: paleta.texto,
            marginBottom: 8,
          }}
        >
          Telefone
        </Text>

        {renderizarControlesLeitura(
          'Campo telefone. Digite seu telefone.'
        )}

        <TextInput
          value={telefone}
          onChangeText={(valor) => setTelefone(formatarTelefone(valor))}
          placeholder="(00) 00000-0000"
          placeholderTextColor={paleta.placeholder}
          keyboardType="phone-pad"
          maxLength={15}
          accessibilityLabel="Telefone"
          style={estiloCampo}
        />

        {/* E-MAIL */}

        <Text
          style={{
            fontSize: tamanho(14),
            fontWeight: '600',
            color: paleta.texto,
            marginBottom: 8,
          }}
        >
          E-mail
        </Text>

        {renderizarControlesLeitura(
          'Campo e-mail. Digite seu endereço de e-mail.'
        )}

        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Digite seu e-mail"
          placeholderTextColor={paleta.placeholder}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel="E-mail"
          style={[
            estiloCampo,
            {
              marginBottom: 22,
            },
          ]}
        />

        {/* INFORMAÇÕES ADICIONAIS DO RESPONSÁVEL */}

        <Text
          style={{
            fontSize: tamanho(17),
            fontWeight: '700',
            color: paleta.destaque,
            marginTop: 10,
            marginBottom: 18,
          }}
        >
          Informações adicionais
        </Text>

        {/* DATA DE NASCIMENTO */}

        <Text
          style={{
            color: paleta.texto,
            fontSize: tamanho(14),
            fontWeight: '600',
            marginBottom: 8,
          }}
        >
          Data de nascimento
        </Text>

        <TextInput
          value={dataNascimento}
          onChangeText={(valor) => setDataNascimento(formatarData(valor))}
          placeholder="DD/MM/AAAA"
          placeholderTextColor={paleta.placeholder}
          keyboardType="numeric"
          maxLength={10}
          accessibilityLabel="Data de nascimento"
          style={estiloCampo}
        />

        {/* RG */}

        <Text
          style={{
            color: paleta.texto,
            fontSize: tamanho(14),
            fontWeight: '600',
            marginBottom: 8,
          }}
        >
          RG
        </Text>

        <TextInput
          value={rg}
          onChangeText={(valor) => setRg(formatarRG(valor))}
          placeholder="Digite seu RG"
          placeholderTextColor={paleta.placeholder}
          autoCapitalize="characters"
          accessibilityLabel="RG"
          style={estiloCampo}
        />

        {/* ENDEREÇO COMPLETO */}

        <Text
          style={{
            color: paleta.texto,
            fontSize: tamanho(14),
            fontWeight: '600',
            marginBottom: 8,
          }}
        >
          Endereço completo
        </Text>

        <TextInput
          value={enderecoCompleto}
          onChangeText={setEnderecoCompleto}
          placeholder="Rua, número, complemento, bairro, cidade e CEP"
          placeholderTextColor={paleta.placeholder}
          accessibilityLabel="Endereço completo"
          multiline
          style={[
            estiloCampo,
            {
              minHeight: 75,
              textAlignVertical: 'top',
            },
          ]}
        />

        {/* TELEFONE SECUNDÁRIO */}

        <Text
          style={{
            color: paleta.texto,
            fontSize: tamanho(14),
            fontWeight: '600',
            marginBottom: 8,
          }}
        >
          Telefone secundário
        </Text>

        <TextInput
          value={telefoneSecundario}
          onChangeText={(valor) =>
            setTelefoneSecundario(formatarTelefone(valor))
          }
          placeholder="(00) 00000-0000"
          placeholderTextColor={paleta.placeholder}
          keyboardType="phone-pad"
          maxLength={15}
          accessibilityLabel="Telefone secundário"
          style={estiloCampo}
        />

        {/* NOME DO CONTATO DE EMERGÊNCIA */}

        <Text
          style={{
            color: paleta.texto,
            fontSize: tamanho(14),
            fontWeight: '600',
            marginBottom: 8,
          }}
        >
          Contato de emergência — nome
        </Text>

        <TextInput
          value={contatoEmergenciaNome}
          onChangeText={setContatoEmergenciaNome}
          placeholder="Nome da pessoa para contato"
          placeholderTextColor={paleta.placeholder}
          accessibilityLabel="Nome do contato de emergência"
          style={estiloCampo}
        />

        {/* TELEFONE DO CONTATO DE EMERGÊNCIA */}

        <Text
          style={{
            color: paleta.texto,
            fontSize: tamanho(14),
            fontWeight: '600',
            marginBottom: 8,
          }}
        >
          Contato de emergência — telefone
        </Text>

        <TextInput
          value={contatoEmergenciaTelefone}
          onChangeText={(valor) =>
            setContatoEmergenciaTelefone(formatarTelefone(valor))
          }
          placeholder="(00) 00000-0000"
          placeholderTextColor={paleta.placeholder}
          keyboardType="phone-pad"
          maxLength={15}
          accessibilityLabel="Telefone do contato de emergência"
          style={estiloCampo}
        />

        {/* PREFERÊNCIA DE CONTATO */}

        <Text
          style={{
            color: paleta.texto,
            fontSize: tamanho(14),
            fontWeight: '600',
            marginBottom: 8,
          }}
        >
          Preferência de contato
        </Text>

        <TextInput
          value={preferenciaContato}
          onChangeText={setPreferenciaContato}
          placeholder="Ex.: WhatsApp, ligação ou e-mail"
          placeholderTextColor={paleta.placeholder}
          accessibilityLabel="Preferência de contato"
          style={estiloCampo}
        />

        {/* OBSERVAÇÕES ADMINISTRATIVAS */}

        <Text
          style={{
            color: paleta.texto,
            fontSize: tamanho(14),
            fontWeight: '600',
            marginBottom: 8,
          }}
        >
          Observações administrativas
        </Text>

        <TextInput
          value={observacoesAdministrativas}
          onChangeText={setObservacoesAdministrativas}
          placeholder="Informações administrativas adicionais"
          placeholderTextColor={paleta.placeholder}
          accessibilityLabel="Observações administrativas"
          multiline
          style={[
            estiloCampo,
            {
              minHeight: 90,
              textAlignVertical: 'top',
            },
          ]}
        />

        {renderizarControlesLeitura(
          'Revise seu nome completo, telefone e e-mail antes de salvar as alterações.'
        )}

        {/* BOTÃO SALVAR */}

        <TouchableOpacity
          onPress={salvar}
          disabled={carregando}
          accessibilityRole="button"
          accessibilityLabel="Salvar alterações"
          style={{
            backgroundColor: paleta.botao,
            padding: 15,
            borderRadius: 8,
            borderWidth: altoContraste ? 2 : 0,
            borderColor: altoContraste
              ? paleta.borda
              : 'transparent',
            alignItems: 'center',
            flexDirection: 'row',
            justifyContent: 'center',
            gap: 8,
            opacity: carregando ? 0.7 : 1,
          }}
        >
          {carregando ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Ionicons
              name="save-outline"
              size={19}
              color="#FFFFFF"
            />
          )}

          <Text
            style={{
              color: '#FFFFFF',
              fontWeight: '600',
              fontSize: tamanho(15),
            }}
          >
            {carregando ? 'Salvando...' : 'Salvar alterações'}
          </Text>
        </TouchableOpacity>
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
  },

  textoBotao: {
    fontWeight: '600',
  },
});

import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import styles from '../styles/estilos';
import { supabase } from '../supabase';

// =====================================================
// PALETAS
// =====================================================

const CORES_TEMA_ESCURO = {
  fundo: '#16211E',
  card: '#2B3B36',
  caixa: '#22302C',
  borda: '#40534C',
  texto: '#EDF3F1',
  secundario: '#A9B6B2',
  destaque: '#7FC1B4',
  botao: '#315B57',
};

const CORES_TEMA_CLARO = {
  fundo: '#F5F9F7',
  card: '#FFFFFF',
  caixa: '#FFFFFF',
  borda: '#E5ECE9',
  texto: '#244B43',
  secundario: '#71847E',
  destaque: '#397F78',
  botao: '#397F78',
};

const CORES_ALTO_CONTRASTE_CLARO = {
  fundo: '#FFFFFF',
  card: '#FFFFFF',
  caixa: '#FFFFFF',
  borda: '#000000',
  texto: '#000000',
  secundario: '#222222',
  destaque: '#003F3A',
  botao: '#003F3A',
};

const CORES_ALTO_CONTRASTE_ESCURO = {
  fundo: '#050B09',
  card: '#111F1A',
  caixa: '#14231E',
  borda: '#C5DED4',
  texto: '#FFFFFF',
  secundario: '#E0ECE7',
  destaque: '#A8FFE8',
  botao: '#245B4B',
};

// =====================================================
// COMPONENTE
// =====================================================

export default function TrocarSenha({
  usuarioLogado,
  onVoltar,
  onSucesso,
  temaEscuro = false,
  altoContraste = false,
}) {
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [carregando, setCarregando] = useState(false);

  // =====================================================
  // DEFINIÇÃO DAS CORES
  // =====================================================

  const cores = temaEscuro
    ? altoContraste
      ? CORES_ALTO_CONTRASTE_ESCURO
      : CORES_TEMA_ESCURO
    : altoContraste
      ? CORES_ALTO_CONTRASTE_CLARO
      : CORES_TEMA_CLARO;

  // =====================================================
  // ESTILO DOS CAMPOS
  // =====================================================

  const estiloCampo = [
    styles.input,
    {
      backgroundColor: cores.caixa,
      color: cores.texto,
      borderColor: cores.borda,
      borderWidth: altoContraste ? 2 : 1,
    },
  ];

  const estiloLabel = [
    styles.inputLabel,
    {
      color: cores.texto,
    },
  ];

  // =====================================================
  // SALVAR NOVA SENHA
  // =====================================================

  const salvarNovaSenha = async () => {
    setMensagem('');

    if (!senhaAtual) {
      setMensagem('Informe sua senha atual.');
      return;
    }

    if (novaSenha.length < 6) {
      setMensagem('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }

    if (novaSenha !== confirmarSenha) {
      setMensagem('As senhas não coincidem.');
      return;
    }

    if (novaSenha === senhaAtual) {
      setMensagem('A nova senha precisa ser diferente da atual.');
      return;
    }

    try {
      setCarregando(true);

      // Confere a senha atual tentando entrar com ela.
      const { error: erroLogin } =
        await supabase.auth.signInWithPassword({
          email: usuarioLogado?.email,
          password: senhaAtual,
        });

      if (erroLogin) {
        setMensagem('Senha atual incorreta.');
        return;
      }

      // Troca a senha mantendo a sessão ativa.
      const { error } = await supabase.auth.updateUser({
        password: novaSenha,
      });

      if (error) throw error;

      setSenhaAtual('');
      setNovaSenha('');
      setConfirmarSenha('');

      onSucesso?.();
    } catch (error) {
      console.error('Erro ao trocar senha:', error);

      setMensagem(
        'Não foi possível trocar sua senha. Tente novamente.'
      );
    } finally {
      setCarregando(false);
    }
  };

  // =====================================================
  // TELA
  // =====================================================

  return (
    <View
      style={[
        styles.page,
        {
          flex: 1,
          backgroundColor: cores.fundo,
          paddingHorizontal: 20,
          paddingTop: 20,
        },
      ]}
    >
      {/* VOLTAR */}

      <TouchableOpacity
        onPress={onVoltar}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'flex-start',
          gap: 6,
          paddingVertical: 10,
          paddingHorizontal: 4,
          marginBottom: 14,
          borderRadius: 8,
        }}
        accessibilityRole="button"
        accessibilityLabel="Voltar"
      >
        <Ionicons
          name="arrow-back"
          size={20}
          color={cores.destaque}
        />

        <Text
          style={{
            color: cores.destaque,
            fontSize: 15,
            fontWeight: '700',
          }}
        >
          Voltar
        </Text>
      </TouchableOpacity>

      {/* CABEÇALHO */}

      <View style={{ marginBottom: 24 }}>
        <Text
          style={[
            styles.pageTitle,
            {
              color: cores.texto,
            },
          ]}
        >
          Trocar senha
        </Text>

        <Text
          style={[
            styles.sectionDescription,
            {
              color: cores.secundario,
              marginTop: 8,
              lineHeight: 21,
            },
          ]}
        >
          Informe sua senha atual e escolha uma nova senha para sua conta.
        </Text>
      </View>

      {/* CARTÃO DO FORMULÁRIO */}

      <View
        style={{
          backgroundColor: cores.card,
          borderColor: cores.borda,
          borderWidth: altoContraste ? 2 : 1,
          borderRadius: 14,
          padding: 18,
        }}
      >
        {/* ÍCONE */}

        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: 12,
            backgroundColor: cores.caixa,
            borderWidth: altoContraste ? 2 : 0,
            borderColor: cores.borda,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 20,
          }}
        >
          <Ionicons
            name="lock-closed-outline"
            size={25}
            color={cores.destaque}
          />
        </View>

        {/* SENHA ATUAL */}

        <Text style={estiloLabel}>
          Senha atual
        </Text>

        <TextInput
          style={estiloCampo}
          placeholder="Digite sua senha atual"
          placeholderTextColor={cores.secundario}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          value={senhaAtual}
          onChangeText={setSenhaAtual}
        />

        {/* NOVA SENHA */}

        <Text style={estiloLabel}>
          Nova senha
        </Text>

        <TextInput
          style={estiloCampo}
          placeholder="Digite sua nova senha"
          placeholderTextColor={cores.secundario}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          value={novaSenha}
          onChangeText={setNovaSenha}
        />

        {/* CONFIRMAR SENHA */}

        <Text style={estiloLabel}>
          Confirmar nova senha
        </Text>

        <TextInput
          style={estiloCampo}
          placeholder="Digite novamente sua nova senha"
          placeholderTextColor={cores.secundario}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          value={confirmarSenha}
          onChangeText={setConfirmarSenha}
        />

        {/* MENSAGEM */}

        {mensagem !== '' && (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'flex-start',
              gap: 8,
              backgroundColor: altoContraste
                ? temaEscuro ? '#301A18' : '#FFFFFF'
                : temaEscuro
                  ? '#382A29'
                  : '#FFF0EF',
              borderWidth: altoContraste ? 2 : 1,
              borderColor: altoContraste
                ? '#FF8A80'
                : temaEscuro
                  ? '#80504C'
                  : '#E8C5C1',
              borderRadius: 9,
              padding: 12,
              marginTop: 8,
              marginBottom: 16,
            }}
          >
            <Ionicons
              name="alert-circle-outline"
              size={19}
              color={temaEscuro && altoContraste ? '#FF8A80' : '#C0392B'}
            />

            <Text
              style={{
                flex: 1,
                color: temaEscuro && altoContraste
                  ? '#FFB8B0'
                  : altoContraste
                    ? '#990000'
                    : temaEscuro
                      ? '#FFB8B0'
                      : '#A52A2A',
                fontSize: 13,
                lineHeight: 19,
              }}
            >
              {mensagem}
            </Text>
          </View>
        )}

        {/* BOTÃO SALVAR */}

        <TouchableOpacity
          style={{
            backgroundColor: cores.botao,
            borderRadius: 10,
            padding: 15,
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: 12,
            borderWidth: altoContraste ? 2 : 0,
            borderColor: altoContraste
              ? cores.borda
              : 'transparent',
            opacity: carregando ? 0.7 : 1,
          }}
          onPress={salvarNovaSenha}
          disabled={carregando}
          accessibilityRole="button"
          accessibilityLabel="Salvar nova senha"
        >
          <Text
            style={{
              color: '#FFFFFF',
              fontSize: 15,
              fontWeight: '700',
            }}
          >
            {carregando ? 'Salvando...' : 'Salvar nova senha'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
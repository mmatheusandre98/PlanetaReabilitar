import React from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import styles from '../styles/estilos';

// =====================================================
// AJUSTES DE ACESSIBILIDADE
// =====================================================

const CORES_ALTO_CONTRASTE = {
  '#FFFFFF': '#FFFFFF',
  '#EAF6F3': '#FFFFFF',
  '#397F78': '#003F3A',
  '#315B57': '#002B27',
  '#333333': '#000000',
  '#E5ECE9': '#333333',
  '#777777': '#333333',
  '#75B9A9': '#00574F',
};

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
      ? { lineHeight: Math.round(estiloBase.lineHeight * 1.2) }
      : {}),
  };
}

function ajustarCores(estilo, altoContraste) {
  const estiloBase = StyleSheet.flatten(estilo) || {};

  if (!altoContraste) {
    return estiloBase;
  }

  const estiloAjustado = { ...estiloBase };

  [
    'color',
    'backgroundColor',
    'borderColor',
    'borderTopColor',
    'borderBottomColor',
    'borderLeftColor',
    'borderRightColor',
  ].forEach((propriedade) => {
    const cor = estiloAjustado[propriedade];

    if (typeof cor === 'string') {
      estiloAjustado[propriedade] =
        CORES_ALTO_CONTRASTE[cor.toUpperCase()] || cor;
    }
  });

  return estiloAjustado;
}

export default function Entrar({
  modoCadastro,
  setModoCadastro,
  nome,
  setNome,
  telefone,
  setTelefone,
  email,
  setEmail,
  senha,
  setSenha,
  confirmarSenha,
  setConfirmarSenha,
  mensagem,
  setMensagem,
  carregando,
  cadastrarUsuario,
  entrarUsuario,
  solicitarRecuperacaoSenha,
  tamanhoTexto = 'normal',
  altoContraste = false,
  leituraEmVozAlta = false,
  onLerTexto,
}) {
  function formatarTelefone(valor) {
    const numeros = valor.replace(/\D/g, '').slice(0, 11);

    if (numeros.length === 0) {
      return '';
    }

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

  const texto = (estilo) =>
    ajustarCores(
      ajustarEstiloTexto(estilo, tamanhoTexto),
      altoContraste
    );

  const visual = (estilo) => ajustarCores(estilo, altoContraste);

  const conteudoLeitura = modoCadastro
    ? 'Crie sua conta. Cadastre-se para realizar seus agendamentos.'
    : 'Acesse sua conta. Entre para acessar seus agendamentos.';

  return (
    <View style={visual(styles.page)}>
      <Text style={texto(styles.pageTitle)}>
        {modoCadastro ? 'Crie sua conta' : 'Acesse sua conta'}
      </Text>

      <Text style={texto(styles.sectionDescription)}>
        {modoCadastro
          ? 'Cadastre-se para realizar seus agendamentos.'
          : 'Entre para acessar seus agendamentos.'}
      </Text>

      {leituraEmVozAlta && onLerTexto ? (
        <TouchableOpacity
          style={visual({
            flexDirection: 'row',
            alignItems: 'center',
            alignSelf: 'flex-start',
            gap: 6,
            paddingVertical: 7,
            paddingHorizontal: 12,
            borderRadius: 8,
            backgroundColor: '#EAF6F3',
            marginBottom: 12,
          })}
          onPress={() => onLerTexto(conteudoLeitura)}
          accessibilityRole="button"
          accessibilityLabel="Ouvir conteúdo"
        >
          <Text
            style={texto({
              fontSize: 12,
              fontWeight: '600',
              color: '#003F3A',
            })}
          >
            Ouvir
          </Text>
        </TouchableOpacity>
      ) : null}

      {modoCadastro && (
        <>
          <Text style={texto(styles.inputLabel)}>Nome completo</Text>
          <TextInput
            style={visual(styles.input)}
            placeholder="Digite seu nome completo"
            value={nome}
            onChangeText={setNome}
          />

          <Text style={texto(styles.inputLabel)}>Telefone</Text>
          <TextInput
            style={visual(styles.input)}
            placeholder="(21) 99999-9999"
            keyboardType="phone-pad"
            value={telefone}
            onChangeText={(valor) => setTelefone(formatarTelefone(valor))}
            maxLength={15}
          />
        </>
      )}

      <Text style={texto(styles.inputLabel)}>E-mail</Text>
      <TextInput
        style={visual(styles.input)}
        placeholder="Digite seu e-mail"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />

      <Text style={texto(styles.inputLabel)}>Senha</Text>
      <TextInput
        style={visual(styles.input)}
        placeholder="Digite sua senha"
        secureTextEntry
        value={senha}
        onChangeText={setSenha}
      />

      {modoCadastro && (
        <>
          <Text style={texto(styles.inputLabel)}>Confirmar senha</Text>
          <TextInput
            style={visual(styles.input)}
            placeholder="Digite novamente sua senha"
            secureTextEntry
            value={confirmarSenha}
            onChangeText={setConfirmarSenha}
          />
        </>
      )}

      {!modoCadastro && (
        <TouchableOpacity
          onPress={solicitarRecuperacaoSenha}
          disabled={carregando}
          accessibilityRole="button"
          accessibilityLabel="Esqueci minha senha"
        >
          <Text style={texto(styles.loginNote)}>Esqueci minha senha</Text>
        </TouchableOpacity>
      )}

      {mensagem !== '' && (
        <Text style={texto(styles.loginNote)}>{mensagem}</Text>
      )}

      <TouchableOpacity
        style={visual(styles.loginButton)}
        onPress={modoCadastro ? cadastrarUsuario : entrarUsuario}
        disabled={carregando}
        accessibilityRole="button"
        accessibilityLabel={modoCadastro ? 'Criar conta' : 'Entrar'}
      >
        <Text style={texto(styles.loginButtonText)}>
          {carregando
            ? 'Aguarde...'
            : modoCadastro
              ? 'Criar conta'
              : 'Entrar'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={
          modoCadastro
            ? 'Já possui uma conta? Entre aqui.'
            : 'Não possui uma conta? Cadastre-se.'
        }
        onPress={() => {
          const novoModoCadastro = !modoCadastro;

          setModoCadastro(novoModoCadastro);
          setMensagem('');

          if (novoModoCadastro) {
            setNome('');
            setTelefone('');
            setEmail('');
            setSenha('');
            setConfirmarSenha('');
          }
        }}
      >
        <Text style={texto(styles.loginNote)}>
          {modoCadastro
            ? 'Já possui uma conta? Entre aqui.'
            : 'Não possui uma conta? Cadastre-se.'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

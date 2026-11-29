import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
} from 'react-native';

import styles from '../styles/estilos';
import { supabase } from '../supabase';

export default function RedefinirSenha({ onSucesso }) {
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [carregando, setCarregando] = useState(false);

  const salvarNovaSenha = async () => {
    setMensagem('');

    if (novaSenha.length < 6) {
      setMensagem('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    if (novaSenha !== confirmarSenha) {
      setMensagem('As senhas não coincidem.');
      return;
    }

    try {
      setCarregando(true);

      const { error } = await supabase.auth.updateUser({
        password: novaSenha,
      });

      if (error) throw error;

      onSucesso?.();
    } catch (error) {
      console.error('Erro ao redefinir senha:', error);

      setMensagem(
        'Não foi possível redefinir sua senha. Solicite um novo link e tente novamente.'
      );
    } finally {
      setCarregando(false);
    }
  };

  return (
    <View style={styles.page}>
      <Text style={styles.pageTitle}>Redefinir senha</Text>

      <Text style={styles.sectionDescription}>
        Digite sua nova senha e confirme para concluir a recuperação da sua conta.
      </Text>

      <Text style={styles.inputLabel}>Nova senha</Text>
      <TextInput
        style={styles.input}
        placeholder="Digite sua nova senha"
        secureTextEntry
        autoCapitalize="none"
        value={novaSenha}
        onChangeText={setNovaSenha}
      />

      <Text style={styles.inputLabel}>Confirmar nova senha</Text>
      <TextInput
        style={styles.input}
        placeholder="Digite novamente sua nova senha"
        secureTextEntry
        autoCapitalize="none"
        value={confirmarSenha}
        onChangeText={setConfirmarSenha}
      />

      {mensagem !== '' && (
        <Text style={styles.loginNote}>{mensagem}</Text>
      )}

      <TouchableOpacity
        style={styles.loginButton}
        onPress={salvarNovaSenha}
        disabled={carregando}
      >
        <Text style={styles.loginButtonText}>
          {carregando ? 'Salvando...' : 'Salvar nova senha'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
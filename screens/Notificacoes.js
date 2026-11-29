import React, { useEffect, useState } from 'react';

import {
  View,
  Text as TextoNativo,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../supabase';

import styles from '../styles/estilos';

export default function Notificacoes({
  usuarioLogado,
  onVoltar,
  onAtualizarContador,
}) {
  const [notificacoes, setNotificacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [removendoId, setRemovendoId] = useState(null);

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      try {
        setCarregando(true);

        const { data, error } = await supabase
          .from('notificacoes')
          .select('id, titulo, mensagem, tipo, lida, criado_em')
          .eq('usuarios_id', usuarioLogado.id)
          .order('criado_em', { ascending: false });

        if (error) throw error;

        if (!ativo) return;

        setNotificacoes(data || []);

        // Marca as não lidas como lidas.
        const naoLidas = (data || [])
          .filter((item) => !item.lida)
          .map((item) => item.id);

        if (naoLidas.length > 0) {
          await supabase
            .from('notificacoes')
            .update({ lida: true })
            .in('id', naoLidas);

          onAtualizarContador?.(0);
        }
      } catch (error) {
        console.error('Erro ao carregar notificações:', error);
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    carregar();

    return () => {
      ativo = false;
    };
  }, [usuarioLogado?.id]);

  // =====================================================
  // REMOVER NOTIFICAÇÃO
  // =====================================================

  const removerNotificacao = async (notificacao) => {
    try {
      setRemovendoId(notificacao.id);

      const { error } = await supabase
        .from('notificacoes')
        .delete()
        .eq('id', notificacao.id)
        .eq('usuarios_id', usuarioLogado.id);

      if (error) throw error;

      // Sai da lista na hora, sem recarregar a tela.
      setNotificacoes((anteriores) =>
        anteriores.filter((item) => item.id !== notificacao.id)
      );

      // Se ela ainda não tinha sido lida, o contador do sino diminui.
      if (!notificacao.lida) {
        onAtualizarContador?.((atual) =>
          Math.max(0, (atual || 1) - 1)
        );
      }
    } catch (error) {
      console.error('Erro ao remover notificação:', error);

      Alert.alert(
        'Não foi possível remover',
        error?.message || 'Tente novamente em instantes.'
      );
    } finally {
      setRemovendoId(null);
    }
  };

  const confirmarRemocao = (notificacao) => {
    Alert.alert(
      'Remover notificação',
      `Deseja remover "${notificacao.titulo}"?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: () => removerNotificacao(notificacao),
        },
      ]
    );
  };

  function formatarData(valor) {
    if (!valor) return '';

    const data = new Date(valor);

    return `${String(data.getDate()).padStart(2, '0')}/${String(
      data.getMonth() + 1
    ).padStart(2, '0')}/${data.getFullYear()} às ${String(
      data.getHours()
    ).padStart(2, '0')}:${String(data.getMinutes()).padStart(2, '0')}`;
  }

  function iconeDoTipo(tipo) {
    if (tipo === 'agendamento_confirmado') return 'checkmark-circle-outline';
    if (tipo === 'agendamento_recusado') return 'close-circle-outline';
    if (tipo === 'agendamento_cancelado') return 'ban-outline';
    if (tipo === 'falta_registrada') return 'alert-circle-outline';
    if (tipo === 'atendimento_realizado') return 'checkmark-done-outline';
    if (tipo === 'documento_novo') return 'document-attach-outline';

    return 'notifications-outline';
  }

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{ paddingBottom: 30 }}
      showsVerticalScrollIndicator={false}
    >
      <TouchableOpacity
        onPress={onVoltar}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'flex-start',
          gap: 6,
          paddingVertical: 10,
          marginBottom: 14,
        }}
        accessibilityRole="button"
        accessibilityLabel="Voltar"
      >
        <Ionicons name="arrow-back" size={20} color="#27836F" />

        <TextoNativo
          style={{ color: '#27836F', fontSize: 15, fontWeight: '700' }}
        >
          Voltar
        </TextoNativo>
      </TouchableOpacity>

      <TextoNativo style={styles.pageTitle}>Notificações</TextoNativo>

      <TextoNativo style={styles.sectionDescription}>
        Acompanhe as atualizações dos seus atendimentos.
      </TextoNativo>

      {carregando ? (
        <ActivityIndicator
          size="large"
          color="#397F78"
          style={{ marginTop: 24 }}
        />
      ) : notificacoes.length === 0 ? (
        <View style={{ alignItems: 'center', paddingVertical: 35 }}>
          <Ionicons
            name="notifications-off-outline"
            size={46}
            color="#9AAEAA"
          />

          <TextoNativo
            style={{
              fontSize: 15,
              fontWeight: '600',
              color: '#397F78',
              marginTop: 14,
            }}
          >
            Nenhuma notificação
          </TextoNativo>

          <TextoNativo
            style={{
              fontSize: 13,
              color: '#777777',
              textAlign: 'center',
              marginTop: 8,
            }}
          >
            Você será avisado quando houver novidades nos seus atendimentos.
          </TextoNativo>
        </View>
      ) : (
        notificacoes.map((item) => (
          <View
            key={item.id}
            style={{
              flexDirection: 'row',
              gap: 12,
              padding: 14,
              borderRadius: 12,
              marginBottom: 10,
              borderWidth: 1,
              borderColor: item.lida ? '#E5ECE9' : '#75B9A9',
              backgroundColor: '#FFFFFF',
            }}
          >
            <Ionicons
              name={iconeDoTipo(item.tipo)}
              size={24}
              color="#397F78"
            />

            <View style={{ flex: 1 }}>
              <TextoNativo
                style={{
                  fontSize: 14,
                  fontWeight: '700',
                  color: '#333333',
                }}
              >
                {item.titulo}
              </TextoNativo>

              <TextoNativo
                style={{
                  fontSize: 13,
                  color: '#555555',
                  marginTop: 4,
                  lineHeight: 19,
                }}
              >
                {item.mensagem}
              </TextoNativo>

              <TextoNativo
                style={{ fontSize: 11, color: '#9AAEAA', marginTop: 6 }}
              >
                {formatarData(item.criado_em)}
              </TextoNativo>
            </View>

            <TouchableOpacity
              onPress={() => confirmarRemocao(item)}
              disabled={removendoId === item.id}
              style={{
                alignSelf: 'flex-start',
                padding: 6,
                opacity: removendoId === item.id ? 0.5 : 1,
              }}
              accessibilityRole="button"
              accessibilityLabel={`Remover notificação ${item.titulo}`}
            >
              {removendoId === item.id ? (
                <ActivityIndicator size="small" color="#B83232" />
              ) : (
                <Ionicons
                  name="trash-outline"
                  size={19}
                  color="#B83232"
                />
              )}
            </TouchableOpacity>
          </View>
        ))
      )}
    </ScrollView>
  );
}
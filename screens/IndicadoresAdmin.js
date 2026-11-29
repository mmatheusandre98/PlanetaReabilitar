import React, { useCallback, useEffect, useState } from 'react';

import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../supabase';

function hojeFormatado() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const dia = String(hoje.getDate()).padStart(2, '0');

  return `${ano}-${mes}-${dia}`;
}

function inicioDoMesFormatado() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');

  return `${ano}-${mes}-01`;
}

export default function IndicadoresAdmin({ onAbrirAgendamentos }) {
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [numeros, setNumeros] = useState(null);

    const carregar = useCallback(async (mostrarCarregamento = true) => {
    try {
      if (mostrarCarregamento) {
        setCarregando(true);
      } else {
        setAtualizando(true);
      }

      const { data, error } = await supabase.rpc('indicadores_admin');

      if (error) throw error;

      const linha = Array.isArray(data) ? data[0] : data;

      setNumeros({
        hojeTotal: Number(linha?.hoje_total || 0),
        hojeConfirmados: Number(linha?.hoje_confirmados || 0),
        mesTotal: Number(linha?.mes_total || 0),
        mesRealizados: Number(linha?.mes_realizados || 0),
        mesFaltas: Number(linha?.mes_faltas || 0),
        mesCancelados: Number(linha?.mes_cancelados || 0),
        mesDomicilio: Number(linha?.mes_domicilio || 0),
        semConfirmacao: Number(linha?.sem_confirmacao || 0),
        pacientes: Number(linha?.total_pacientes || 0),
        responsaveis: Number(linha?.total_responsaveis || 0),
      });
    } catch (error) {
      console.error('Erro ao carregar indicadores:', error);
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, []);


  useEffect(() => {
    carregar();
  }, [carregar]);

  useEffect(() => {
    const canal = supabase
      .channel('indicadores-admin-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'agendamentos' },
        () => carregar(false)
      )
      .subscribe();

    return () => {
      supabase.removeChannel(canal);
    };
  }, [carregar]);

  if (carregando || !numeros) {
    return (
      <View style={styles.centralizado}>
        <ActivityIndicator size="large" color="#397F78" />
      </View>
    );
  }

     const cartoes = [
    {
      titulo: 'Atendimentos hoje',
      valor: numeros.hojeTotal,
      detalhe: `${numeros.hojeConfirmados} confirmados`,
      icone: 'today-outline',
      cor: '#397F78',
    },
    {
      titulo: 'Agendados no mês',
      valor: numeros.mesTotal,
      detalhe: `${numeros.mesDomicilio} em casa`,
      icone: 'calendar-outline',
      cor: '#397F78',
    },
    {
      titulo: 'Atendimentos realizados',
      valor: numeros.mesRealizados,
      detalhe: 'no mês',
      icone: 'checkmark-done-outline',
      cor: '#237A4B',
    },
    {
      titulo: 'Pacientes que faltaram',
      valor: numeros.mesFaltas,
      detalhe: 'no mês',
      icone: 'alert-circle-outline',
      cor: '#B83232',
    },
    {
      titulo: 'Presença a confirmar',
      valor: numeros.semConfirmacao,
      detalhe: 'prazo vencido',
      icone: 'help-circle-outline',
      cor: '#B7791F',
    },
    {
      titulo: 'Atendimentos cancelados',
      valor: numeros.mesCancelados,
      detalhe: 'no mês',
      icone: 'ban-outline',
      cor: '#64748B',
    },
    {
      titulo: 'Pacientes cadastrados',
      valor: numeros.pacientes,
      detalhe: 'na clínica',
      icone: 'people-outline',
      cor: '#397F78',
    },
    {
      titulo: 'Responsáveis com conta',
      valor: numeros.responsaveis,
      detalhe: 'no aplicativo',
      icone: 'person-outline',
      cor: '#397F78',
    },
  ];



  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={atualizando}
          onRefresh={() => carregar(false)}
          colors={['#397F78']}
        />
      }
    >
      <Text style={styles.tituloSecao}>Resumo da clínica</Text>

      <Text style={styles.descricaoSecao}>
        Números atualizados automaticamente.
      </Text>

      <View style={styles.grade}>
        {cartoes.map((cartao) => (
                    <View
            key={cartao.titulo}
            style={[styles.cartao, { borderLeftColor: cartao.cor }]}
          >

            <View
              style={[
                styles.iconeCartao,
                { backgroundColor: `${cartao.cor}1A` },
              ]}
            >
              <Ionicons
                name={cartao.icone}
                size={20}
                color={cartao.cor}
              />
            </View>

            <Text style={[styles.numero, { color: cartao.cor }]}>
              {cartao.valor}
            </Text>

            <Text style={styles.rotulo}>{cartao.titulo}</Text>

            <Text style={styles.detalhe}>{cartao.detalhe}</Text>
          </View>
        ))}
      </View>

      {numeros.semConfirmacao > 0 ? (
        <View style={styles.aviso}>
          <Ionicons
            name="alert-circle-outline"
            size={19}
            color="#B7791F"
          />

                    <Text style={styles.textoAviso}>
            {numeros.semConfirmacao === 1
              ? '1 atendimento na clínica sem confirmação de presença.'
              : `${numeros.semConfirmacao} atendimentos na clínica sem confirmação de presença.`}
          </Text>

        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 4,
    marginBottom: 24,
  },

  centralizado: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },

    tituloSecao: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#285D56',
    marginBottom: 8,
  },

  descricaoSecao: {
    fontSize: 14,
    lineHeight: 22,
    color: '#71847E',
    marginBottom: 16,
  },


  grade: {
    gap: 12,
  },

      cartao: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    padding: 15,
    borderWidth: 1,
    borderColor: '#DCEFE9',
    borderLeftWidth: 4,
  },




    iconeCartao: {
    width: 44,
    height: 44,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },


  numero: {
    fontSize: 18,
    fontWeight: '700',
    color: '#344B44',
    marginLeft: 12,
    minWidth: 36,
    textAlign: 'center',
  },

  rotulo: {
    flex: 1,
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '700',
    color: '#344B44',
    marginLeft: 12,
    marginRight: 8,
  },

  detalhe: {
    flexShrink: 0,
    fontSize: 11,
    color: '#71847E',
    textAlign: 'right',
  },

  aviso: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFF4D6',
    borderRadius: 10,
    padding: 12,
    marginTop: 14,
  },

  textoAviso: {
    flex: 1,
    fontSize: 13,
    color: '#6B3B00',
  },
});
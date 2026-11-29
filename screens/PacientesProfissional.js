
import React, { useState, useEffect, useCallback } from 'react';

import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  StyleSheet,
  Image,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../supabase';
import DetalhesClinicosProfissional from './DetalhesClinicosProfissional';
import { useUrlFoto } from '../utils/fotos';

// =====================================================
// FUNÇÕES AUXILIARES
// =====================================================

function formatarData(data) {
  if (!data) return 'Nenhum atendimento registrado';

  const dataLimpa = data.split('T')[0];
  const [ano, mes, dia] = dataLimpa.split('-');

  return `${dia}/${mes}/${ano}`;
}

// =====================================================
// TELA
// =====================================================

export default function PacientesProfissional({
  temaEscuro = false,
  tamanhoTexto = 'normal',
  altoContraste = false,
}) {
  const [pacientes, setPacientes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [pacienteSelecionado, setPacienteSelecionado] = useState(null);

  const escalaTexto = tamanhoTexto === 'aumentado' ? 1.2 : 1;

  const cores = {
    fundo: temaEscuro ? '#16211E' : '#EAF6F3',
    card: temaEscuro ? '#2B3B36' : '#FFFFFF',
    interno: temaEscuro ? '#22302C' : '#F4F8F6',
    texto: altoContraste
      ? temaEscuro ? '#FFFFFF' : '#000000'
      : temaEscuro ? '#EDF3F1' : '#244B43',
    secundario: altoContraste
      ? temaEscuro ? '#E0ECE7' : '#222222'
      : temaEscuro ? '#A9B6B2' : '#64748B',
    borda: altoContraste
      ? temaEscuro ? '#C5DED4' : '#222222'
      : temaEscuro ? '#40534C' : '#E3ECE8',
    principal: altoContraste ? '#00574F' : '#27836F',
    erro: temaEscuro ? '#FF8D8D' : '#B83232',
  };

  // ===================================================
  // CARREGAR PACIENTES
  // ===================================================

  const carregarPacientes = useCallback(async () => {
        try {
      setCarregando(true);


      setErro('');

      const { data: sessaoData, error: erroSessao } =
        await supabase.auth.getSession();

      if (erroSessao) throw erroSessao;

      if (!sessaoData?.session?.user) {
        setPacientes([]);
        return;
      }

      const { data, error } = await supabase.rpc(
        'listar_meus_pacientes_profissional'
      );

if (error) throw error;

setPacientes(data || []);

    } catch (error) {
      console.error('Erro ao carregar pacientes do profissional:', error);

      setErro(
        error?.message ||
        'Não foi possível carregar seus pacientes.'
      );
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarPacientes();
  }, [carregarPacientes]);

  // ===================================================
  // DETALHES CLÍNICOS
  // ===================================================

  if (pacienteSelecionado) {
    return (
      <DetalhesClinicosProfissional
        paciente={pacienteSelecionado}
        onVoltar={() => setPacienteSelecionado(null)}
        temaEscuro={temaEscuro}
        tamanhoTexto={tamanhoTexto}
        altoContraste={altoContraste}
      />
    );
  }

  // ===================================================
  // CARD DO PACIENTE
  // ===================================================

  function renderizarPaciente(paciente) {

    return (
      <Pressable
        key={paciente.paciente_id}
        onPress={() =>
          setPacienteSelecionado({
            ...paciente,
            id: paciente.paciente_id,
            nome: paciente.paciente_nome,
          })
        }
        style={[
          estilos.card,
          {
            backgroundColor: cores.card,
            borderColor: cores.borda,
          },
        ]}
      >
        <View style={estilos.cabecalhoCard}>
          <View
  style={[
    estilos.iconePaciente,
    { backgroundColor: cores.interno },
  ]}
>
  
  <FotoPacienteProfissional
  caminho={paciente.foto_perfil}
  cor={cores.principal}
/>
</View>

          <View style={estilos.areaNome}>
            <Text
              style={[
                estilos.nomePaciente,
                {
                  color: cores.texto,
                  fontSize: 16 * escalaTexto,
                },
              ]}
            >
              {paciente.paciente_nome || 'Paciente sem nome'}
            </Text>

            <Text
              style={[
                estilos.ultimoAtendimento,
                {
                  color: cores.secundario,
                  fontSize: 12 * escalaTexto,
                },
              ]}
            >
              Último atendimento: {formatarData(paciente.ultimo_agendamento)}
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={22}
            color={cores.secundario}
          />
        </View>

        <View
          style={[
            estilos.linha,
            { borderTopColor: cores.borda },
          ]}
        />

        <View style={estilos.informacoes}>
          <Text
            style={[
              estilos.textoInformacao,
              { color: cores.secundario },
            ]}
          >
            <Text style={{ fontWeight: '700', color: cores.texto }}>
              Diagnósticos:
            </Text>{' '}
            {paciente.diagnosticos_condicoes_saude || 'Não informado'}
          </Text>

          <Text
            style={[
              estilos.textoInformacao,
              { color: cores.secundario },
            ]}
          >
            <Text style={{ fontWeight: '700', color: cores.texto }}>
              Alergias:
            </Text>{' '}
            {paciente.alergias || 'Não informado'}
          </Text>
        </View>

        <Text
          style={[
            estilos.abrirDetalhes,
            {
              color: cores.principal,
              fontSize: 13 * escalaTexto,
            },
          ]}
        >
          Ver dados clínicos e histórico
        </Text>
      </Pressable>
    );
  }

  // ===================================================
  // RENDERIZAÇÃO
  // ===================================================

  return (
    <View
      style={[
        estilos.container,
        { backgroundColor: cores.fundo },
      ]}
    >
      <View style={estilos.cabecalho}>
        <View style={{ flex: 1 }}>
          <Text
            style={[
              estilos.titulo,
              {
                color: cores.texto,
                fontSize: 24 * escalaTexto,
              },
            ]}
          >
            Meus pacientes
          </Text>

          <Text
            style={[
              estilos.subtitulo,
              {
                color: cores.secundario,
                fontSize: 14 * escalaTexto,
              },
            ]}
          >
            Consulte os pacientes vinculados a você.
          </Text>
        </View>

      </View>

      {carregando ? (
        <View style={estilos.estado}>
          <ActivityIndicator
            size="large"
            color={cores.principal}
          />

          <Text style={{ color: cores.secundario }}>
            Carregando seus pacientes...
          </Text>
        </View>
      ) : erro ? (
        <View
          style={[
            estilos.mensagem,
            {
              backgroundColor: cores.card,
              borderColor: cores.borda,
            },
          ]}
        >
          <Ionicons
            name="alert-circle-outline"
            size={34}
            color={cores.erro}
          />

          <Text
            style={[
              estilos.textoCentralizado,
              { color: cores.erro },
            ]}
          >
            {erro}
          </Text>

          <Pressable
            onPress={() => carregarPacientes()}
            style={[
              estilos.botaoTentar,
              { backgroundColor: cores.principal },
            ]}
          >
            <Text style={estilos.textoBotao}>
              Tentar novamente
            </Text>
          </Pressable>
        </View>
      ) : pacientes.length === 0 ? (
        <View
          style={[
            estilos.mensagem,
            {
              backgroundColor: cores.card,
              borderColor: cores.borda,
            },
          ]}
        >
          <Ionicons
            name="people-outline"
            size={42}
            color={cores.secundario}
          />

          <Text
            style={[
              estilos.textoVazio,
              {
                color: cores.texto,
                fontSize: 16 * escalaTexto,
              },
            ]}
          >
            Nenhum paciente encontrado.
          </Text>

          <Text
            style={[
              estilos.textoCentralizado,
              { color: cores.secundario },
            ]}
          >
            Os pacientes aparecerão aqui quando houver
            atendimentos vinculados a você.
          </Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
        >
          <Text
            style={[
              estilos.contador,
              {
                color: cores.secundario,
                fontSize: 13 * escalaTexto,
              },
            ]}
          >
            {pacientes.length}{' '}
            {pacientes.length === 1
              ? 'paciente encontrado'
              : 'pacientes encontrados'}
          </Text>

          {pacientes.map(renderizarPaciente)}
        </ScrollView>
      )}
    </View>
  );
}

// =====================================================
// ESTILOS
// =====================================================

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },

  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 22,
    gap: 12,
  },

  titulo: {
    fontWeight: '800',
  },

  subtitulo: {
    marginTop: 5,
    lineHeight: 20,
  },


  contador: {
    fontWeight: '600',
    marginBottom: 12,
  },

  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },

  cabecalhoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  iconePaciente: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  areaNome: {
    flex: 1,
  },

  nomePaciente: {
    fontWeight: '700',
  },

  ultimoAtendimento: {
    marginTop: 5,
  },

  linha: {
    borderTopWidth: 1,
    marginTop: 14,
    marginBottom: 12,
  },

  informacoes: {
    gap: 7,
  },

  textoInformacao: {
    fontSize: 13,
    lineHeight: 19,
  },

  abrirDetalhes: {
    fontWeight: '700',
    marginTop: 13,
  },

  estado: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },

  mensagem: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },

  textoVazio: {
    fontWeight: '700',
    textAlign: 'center',
  },

  textoCentralizado: {
    textAlign: 'center',
    lineHeight: 21,
  },

  botaoTentar: {
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 10,
    marginTop: 5,
  },

  textoBotao: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  fotoPaciente: {
  width: 48,
  height: 48,
  borderRadius: 14,
},
});

function FotoPacienteProfissional({ caminho, cor }) {
  const url = useUrlFoto(caminho);

  if (!url) {
    return (
      <Ionicons
        name="person-outline"
        size={27}
        color={cor}
      />
    );
  }

  return (
    <Image
      source={{ uri: url }}
      style={estilos.fotoPaciente}
      resizeMode="cover"
    />
  );
}

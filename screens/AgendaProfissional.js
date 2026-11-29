
import React, { useState, useEffect, useCallback } from 'react';

import {
  View,
  Text,
  Pressable,
  Alert,
  ActivityIndicator,
  StyleSheet,
  Image,
  ScrollView,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../supabase';
import DetalhesClinicosProfissional from './DetalhesClinicosProfissional';
import { useUrlFoto } from '../utils/fotos';

// =====================================================
// FUNÇÕES AUXILIARES
// =====================================================

function formatarData(data) {
  if (!data) return '';

  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}

function formatarHora(hora) {
  return hora ? hora.slice(0, 5) : '';
}

function obterNomeStatus(status) {
  const nomes = {
    aguardando_confirmacao: 'Aguardando confirmação',
    confirmado: 'Confirmado',
    recusado: 'Recusado',
    cancelado: 'Cancelado',
    realizado: 'Realizado',
    faltou: 'Faltou',
  };

  return nomes[status] || status;
}

function obterCorStatus(status) {
  const cores = {
    aguardando_confirmacao: '#B7791F',
    confirmado: '#27836F',
    recusado: '#B83232',
    cancelado: '#64748B',
    realizado: '#237A4B',
    faltou: '#B83232',
  };

  return cores[status] || '#64748B';
}

// =====================================================
// TELA
// =====================================================

export default function AgendaProfissional({
  temaEscuro = false,
  tamanhoTexto = 'normal',
  altoContraste = false,
}) {
  const [agendamentos, setAgendamentos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState('');
  const [pacienteSelecionado, setPacienteSelecionado] = useState(null);
const [telaInterna, setTelaInterna] = useState(null);
const [atualizacaoStatus, setAtualizacaoStatus] = useState(null);
const [erroStatus, setErroStatus] = useState(null);
const atualizacaoStatusRef = React.useRef(false);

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
  // CARREGAR AGENDAMENTOS
  // ===================================================

  const carregarAgendamentos = useCallback(async (manual = false) => {
    try {
      if (manual) {
        setAtualizando(true);
      } else {
        setCarregando(true);
      }

      setErro('');

const { data: sessaoData, error: erroSessao } =
  await supabase.auth.getSession();

if (erroSessao) throw erroSessao;

if (!sessaoData?.session?.user) {
  setAgendamentos([]);
  return;
}

const { data, error } = await supabase.rpc(
  'listar_meus_agendamentos_profissional',
        {
          p_status: null,
        }
      );

      if (error) throw error;

     setAgendamentos(data || []);

    } catch (error) {
      console.error('Erro ao carregar agenda profissional:', error);

      setErro(
        error?.message ||
        'Não foi possível carregar os agendamentos.'
      );
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, []);

  useEffect(() => {
    carregarAgendamentos();
  }, [carregarAgendamentos]);

const abrirDetalhesPaciente = (paciente) => {
  setPacienteSelecionado(paciente);
};

const fecharDetalhesPaciente = () => {
  setPacienteSelecionado(null);
};

const confirmarStatusProfissional = (agendamentoId, novoStatus) => {
  const descricao =
    novoStatus === 'realizado'
      ? 'marcar este atendimento como realizado'
      : 'registrar que o paciente faltou';

  Alert.alert(
    'Confirmar resultado',
    `Tem certeza de que deseja ${descricao}?`,
    [
      {
        text: 'Cancelar',
        style: 'cancel',
      },
      {
        text: 'Confirmar',
        onPress: () =>
          atualizarStatusProfissional(agendamentoId, novoStatus),
      },
    ]
  );
};

const atualizarStatusProfissional = async (agendamentoId, novoStatus) => {
  if (!agendamentoId || atualizacaoStatusRef.current) return;

  atualizacaoStatusRef.current = true;

  try {
    setAtualizacaoStatus({
      id: agendamentoId,
      status: novoStatus,
    });
    setErroStatus(null);

    const { error } = await supabase.rpc(
      'atualizar_status_agendamento_profissional',
      {
        p_agendamento_id: agendamentoId,
        p_novo_status: novoStatus,
      }
    );

    if (error) throw error;

    setAgendamentos((atuais) =>
      atuais.map((item) =>
        item.id === agendamentoId
          ? { ...item, status: novoStatus }
          : item
      )
    );

  } catch (error) {
    console.error('Erro ao atualizar status:', error);

    setErroStatus({
  id: agendamentoId,
  mensagem: error?.message || 'Não foi possível atualizar o atendimento.',
});
  } finally {
  atualizacaoStatusRef.current = false;
  setAtualizacaoStatus(null);
}
};

// ===================================================
// DETALHES DO PACIENTE
// ===================================================

if (pacienteSelecionado) {
  return (
    <DetalhesClinicosProfissional
      paciente={pacienteSelecionado}
      onVoltar={fecharDetalhesPaciente}
      temaEscuro={temaEscuro}
      tamanhoTexto={tamanhoTexto}
      altoContraste={altoContraste}
    />
  );
}
  // ===================================================
  // CARD DE AGENDAMENTO
  // ===================================================

  const STATUS_CONFIRMADAS = ['aguardando_confirmacao', 'confirmado'];

  const atendimentosConfirmadas = agendamentos.filter((item) =>
    STATUS_CONFIRMADAS.includes(item.status)
  );

  const atendimentosRealizadas = agendamentos.filter(
    (item) => item.status === 'realizado'
  );

  const atendimentosFaltas = agendamentos.filter(
    (item) => item.status === 'faltou'
  );

  // Lista da tela interna aberta.
  const atendimentosDaTela =
    telaInterna === 'confirmadas'
      ? atendimentosConfirmadas
      : telaInterna === 'realizadas'
        ? atendimentosRealizadas
        : telaInterna === 'faltas'
          ? atendimentosFaltas
          : [];

  function renderizarAgendamento(item) {
    const pacientes = Array.isArray(item.pacientes)
      ? item.pacientes
      : [];

      const [ano, mes, dia] = String(item.data).split('-').map(Number);

const [hora, minuto, segundo = 0] =
  String(item.hora_fim).split(':').map(Number);

const horarioFinal = new Date(
  ano,
  mes - 1,
  dia,
  hora,
  minuto,
  segundo
);

const atendimentoPodeSerFinalizado =
  Number.isFinite(horarioFinal.getTime()) &&
  new Date() >= horarioFinal;

    return (
      <View
        key={item.id}
        style={[
          estilos.card,
          {
            backgroundColor: cores.card,
            borderColor: cores.borda,
          },
        ]}
      >
        <View style={estilos.cabecalhoCard}>
          <View style={estilos.areaServico}>
            <Text
              style={[
                estilos.servico,
                {
                  color: cores.texto,
                  fontSize: 16 * escalaTexto,
                },
              ]}
            >
              {item.servico_nome || 'Serviço não informado'}
            </Text>

            <Text
              style={[
                estilos.dataHora,
                {
                  color: cores.secundario,
                  fontSize: 13 * escalaTexto,
                },
              ]}
            >
              {formatarData(item.data)} •{' '}
              {formatarHora(item.hora_inicio)} às{' '}
              {formatarHora(item.hora_fim)}
            </Text>
          </View>

          <View
            style={[
              estilos.status,
              {
                backgroundColor: cores.interno,
                borderColor: cores.borda,
              },
            ]}
          >
            <View
              style={[
                estilos.pontoStatus,
                {
                  backgroundColor: obterCorStatus(item.status),
                },
              ]}
            />

            <Text
              style={[
                estilos.textoStatus,
                {
                  color: cores.texto,
                  fontSize: 11 * escalaTexto,
                },
              ]}
            >
              {obterNomeStatus(item.status)}
            </Text>
          </View>
        </View>

        <View
          style={[
            estilos.linhaInformacao,
            {
              borderTopColor: cores.borda,
            },
          ]}
        >
          <Ionicons
            name={
              item.local_atendimento === 'domicilio'
                ? 'home-outline'
                : 'business-outline'
            }
            size={17}
            color={cores.secundario}
          />

          <Text
            style={[
              estilos.textoInformacao,
              {
                color: cores.secundario,
                fontSize: 13 * escalaTexto,
              },
            ]}
          >
            {item.local_atendimento === 'domicilio'
              ? 'Atendimento domiciliar'
              : 'Atendimento na clínica'}
          </Text>
        </View>

        {item.local_atendimento === 'domicilio' &&
        item.endereco ? (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'flex-start',
              gap: 8,
              marginTop: 10,
              padding: 12,
              borderRadius: 10,
              backgroundColor: cores.interno,
            }}
          >
            <Ionicons
              name="location-outline"
              size={19}
              color={cores.principal}
            />

            <View style={{ flex: 1 }}>
              <Text
                style={{
                  color: cores.texto,
                  fontWeight: '700',
                  fontSize: 12 * escalaTexto,
                  marginBottom: 3,
                }}
              >
                Endereço do atendimento
              </Text>

              <Text
                style={{
                  color: cores.secundario,
                  fontSize: 13 * escalaTexto,
                  lineHeight: 20,
                }}
              >
                {item.endereco}
              </Text>
            </View>
          </View>
        ) : null}

        <View style={estilos.areaPacientes}>
          <Text
            style={[
              estilos.tituloPacientes,
              {
                color: cores.texto,
                fontSize: 14 * escalaTexto,
              },
            ]}
          >
            Pacientes
          </Text>

          {pacientes.length === 0 ? (
            <Text
              style={[
                estilos.textoInformacao,
                { color: cores.secundario },
              ]}
            >
              Nenhum paciente vinculado.
            </Text>
          ) : (
            pacientes.map((paciente) => (
              <Pressable
  key={paciente.id}
  onPress={() => abrirDetalhesPaciente(paciente)}
  style={[
    estilos.paciente,
    { backgroundColor: cores.interno },
  ]}
>
              <FotoPacienteAgenda
  caminho={paciente.foto_perfil}
  estilo={estilos.fotoPaciente}
  cor={cores.principal}
/>

                <Text
                  style={[
                    estilos.nomePaciente,
                    {
                      color: cores.texto,
                      fontSize: 14 * escalaTexto,
                    },
                  ]}
                >
                  {paciente.nome}
                </Text>
              </Pressable>
            ))
          )}
        </View>

        {item.status === 'confirmado' &&
atendimentoPodeSerFinalizado ? (
          <View
            style={{
              marginTop: 16,
              paddingTop: 14,
              borderTopWidth: 1,
              borderTopColor: cores.borda,
            }}
          >
            <Text
              style={{
                color: cores.texto,
                fontWeight: '700',
                marginBottom: 10,
              }}
            >
              Resultado do atendimento
            </Text>

            {erroStatus?.id === item.id ? (
  <Text style={{ color: cores.erro, marginBottom: 10 }}>
    {erroStatus.mensagem}
  </Text>
) : null}

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Pressable
                onPress={() =>
  confirmarStatusProfissional(item.id, 'realizado')
}
                disabled={atualizacaoStatus !== null}
                style={{
                  flex: 1,
                  backgroundColor: cores.principal,
                  padding: 12,
                  borderRadius: 10,
                  alignItems: 'center',
                  opacity: atualizacaoStatus !== null ? 0.6 : 1,
                }}
              >
                {atualizacaoStatus?.id === item.id &&
atualizacaoStatus?.status === 'realizado' ? (
  <ActivityIndicator color="#FFFFFF" />
) : (
  <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>
    Realizado
  </Text>
)}
              </Pressable>

              <Pressable
               onPress={() =>
  confirmarStatusProfissional(item.id, 'faltou')
}
                disabled={atualizacaoStatus !== null}
                style={{
                  flex: 1,
                  backgroundColor: cores.interno,
                  padding: 12,
                  borderRadius: 10,
                  alignItems: 'center',
                  opacity: atualizacaoStatus !== null ? 0.6 : 1,
                }}
              >
                {atualizacaoStatus?.id === item.id &&
atualizacaoStatus?.status === 'faltou' ? (
  <ActivityIndicator color={cores.texto} />
) : (
  <Text style={{ color: cores.texto, fontWeight: '700' }}>
    Faltou
  </Text>
)}
              </Pressable>
            </View>
          </View>
        ) : null}

      </View>
    );
  }

  // ===================================================
  // RENDERIZAÇÃO
  // ===================================================

  // ===================================================
  // TELA INTERNA: LISTA DE UMA DAS OPÇÕES
  // ===================================================

  if (telaInterna) {
    const tituloTela =
      telaInterna === 'confirmadas'
        ? 'Confirmadas'
        : telaInterna === 'realizadas'
          ? 'Realizadas'
          : 'Faltas';

    return (
      <View
        style={[
          estilos.container,
          { backgroundColor: cores.fundo },
        ]}
      >
        <View style={estilos.cabecalho}>
          <Pressable
            onPress={() => setTelaInterna(null)}
            accessibilityRole="button"
            accessibilityLabel="Voltar para minha agenda"
            style={[
              estilos.botaoVoltar,
              {
                backgroundColor: cores.card,
                borderColor: cores.borda,
              },
            ]}
          >
            <Ionicons
              name="arrow-back"
              size={22}
              color={cores.texto}
            />
          </Pressable>

          <View style={estilos.areaTitulo}>
            <Text
              style={[
                estilos.titulo,
                {
                  color: cores.texto,
                  fontSize: 22 * escalaTexto,
                },
              ]}
            >
              {tituloTela}
            </Text>

            <Text
              style={[
                estilos.subtitulo,
                {
                  color: cores.secundario,
                  fontSize: 13 * escalaTexto,
                },
              ]}
            >
              {atendimentosDaTela.length}{' '}
              {atendimentosDaTela.length === 1
                ? 'atendimento'
                : 'atendimentos'}
            </Text>
          </View>
        </View>

        {atendimentosDaTela.length === 0 ? (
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
              name="calendar-outline"
              size={38}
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
              Nenhum atendimento aqui.
            </Text>
          </View>
        ) : (
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ paddingBottom: 30 }}
            showsVerticalScrollIndicator={false}
          >
            {atendimentosDaTela.map(renderizarAgendamento)}
          </ScrollView>
        )}
      </View>
    );
  }

  // ===================================================
  // TELA PRINCIPAL: AS DUAS OPÇÕES
  // ===================================================

  return (
    <View
      style={[
        estilos.container,
        { backgroundColor: cores.fundo },
      ]}
    >
      <View style={estilos.cabecalho}>
        <View style={estilos.areaTitulo}>
          <Text
            style={[
              estilos.titulo,
              {
                color: cores.texto,
                fontSize: 24 * escalaTexto,
              },
            ]}
          >
            Minha agenda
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
            Consulte seus atendimentos atribuídos.
          </Text>
        </View>
        </View>
      
      {carregando ? (
        <View style={estilos.estado}>
          <ActivityIndicator
            size="large"
            color={cores.principal}
          />

          <Text
            style={[
              estilos.textoEstado,
              { color: cores.secundario },
            ]}
          >
            Carregando seus atendimentos...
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
            size={30}
            color={cores.erro}
          />

          <Text
            style={[
              estilos.textoErro,
              { color: cores.erro },
            ]}
          >
            {erro}
          </Text>

          <Pressable
            onPress={() => carregarAgendamentos()}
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
      ) : (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 30 }}
          showsVerticalScrollIndicator={false}
        >
          {[
            {
              valor: 'confirmadas',
              titulo: 'Confirmadas',
              descricao: 'Atendimentos que ainda vão acontecer.',
              quantidade: atendimentosConfirmadas.length,
              icone: 'calendar-outline',
            },
            {
              valor: 'realizadas',
              titulo: 'Realizadas',
              descricao: 'Atendimentos já concluídos.',
              quantidade: atendimentosRealizadas.length,
              icone: 'checkmark-done-outline',
            },
            {
              valor: 'faltas',
              titulo: 'Faltas',
              descricao: 'Atendimentos em que o paciente não compareceu.',
              quantidade: atendimentosFaltas.length,
              icone: 'close-circle-outline',
            },
          ].map((opcao) => (
            <Pressable
              key={opcao.valor}
              onPress={() => setTelaInterna(opcao.valor)}
              accessibilityRole="button"
              accessibilityLabel={`${opcao.titulo}, ${opcao.quantidade} atendimento(s)`}
              style={[
                estilos.cardOpcao,
                {
                  backgroundColor: cores.card,
                  borderColor: cores.borda,
                },
              ]}
            >
              <View
                style={[
                  estilos.iconeOpcao,
                  { backgroundColor: cores.interno },
                ]}
              >
                <Ionicons
                  name={opcao.icone}
                  size={26}
                  color={cores.principal}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    estilos.tituloOpcao,
                    {
                      color: cores.texto,
                      fontSize: 16 * escalaTexto,
                    },
                  ]}
                >
                  {opcao.titulo}
                </Text>

                <Text
                  style={[
                    estilos.descricaoOpcao,
                    {
                      color: cores.secundario,
                      fontSize: 12 * escalaTexto,
                    },
                  ]}
                >
                  {opcao.descricao}
                </Text>
              </View>

              <View
                style={[
                  estilos.contadorOpcao,
                  { backgroundColor: cores.interno },
                ]}
              >
                <Text
                  style={[
                    estilos.textoContadorOpcao,
                    { color: cores.principal },
                  ]}
                >
                  {opcao.quantidade}
                </Text>
              </View>

              <Ionicons
                name="chevron-forward"
                size={20}
                color={cores.secundario}
              />
            </Pressable>
          ))}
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

  areaTitulo: {
    flex: 1,
  },

  titulo: {
    fontWeight: '800',
  },

  subtitulo: {
    marginTop: 5,
    lineHeight: 20,
  },

  cardOpcao: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 13,
    borderWidth: 1,
    marginBottom: 12,
    gap: 13,
  },

  iconeOpcao: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  tituloOpcao: {
    fontWeight: '700',
  },

  descricaoOpcao: {
    marginTop: 4,
    lineHeight: 17,
  },

  contadorOpcao: {
    minWidth: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 7,
  },

  textoContadorOpcao: {
    fontSize: 13,
    fontWeight: 'bold',
  },

  botaoVoltar: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  botaoAtualizar: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
linhaContador: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginBottom: 12,
},
  contador: {
   fontWeight: '600',
  },

  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
  },

  cabecalhoCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },

  areaServico: {
    flex: 1,
  },

  servico: {
    fontWeight: '700',
    lineHeight: 22,
  },

  dataHora: {
    marginTop: 6,
  },

  status: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 6,
    gap: 5,
  },

  pontoStatus: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  textoStatus: {
    fontWeight: '700',
  },

  linhaInformacao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderTopWidth: 1,
    marginTop: 15,
    paddingTop: 13,
  },

  textoInformacao: {
    fontSize: 13,
    lineHeight: 20,
  },

  areaPacientes: {
    marginTop: 17,
    gap: 9,
  },

  tituloPacientes: {
    fontWeight: '700',
  },

  paciente: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    padding: 10,
    gap: 9,
  },

  nomePaciente: {
    flex: 1,
    fontWeight: '600',
  },

  estado: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 35,
    gap: 14,
  },

  textoEstado: {
    fontSize: 14,
  },

  mensagem: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },

  textoErro: {
    textAlign: 'center',
    lineHeight: 21,
  },

  textoVazio: {
    fontWeight: '700',
    textAlign: 'center',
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
  width: 40,
  height: 40,
  borderRadius: 20,
},
});

function FotoPacienteAgenda({ caminho, estilo, cor }) {
  const url = useUrlFoto(caminho);

  if (!url) {
    return (
      <Ionicons
        name="person-circle-outline"
        size={40}
        color={cor}
      />
    );
  }

  return (
    <Image
      source={{ uri: url }}
      style={estilo}
      resizeMode="cover"
    />
  );
}

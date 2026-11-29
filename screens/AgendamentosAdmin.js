import React, { useState, useEffect, useCallback } from 'react';

import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
  StyleSheet,
  TextInput,
  ScrollView,
  Alert,
  Modal,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../supabase';

// --------------------------------------------------
// FUNÇÕES AUXILIARES
// --------------------------------------------------

function hojeFormatado() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const dia = String(hoje.getDate()).padStart(2, '0');

  return `${ano}-${mes}-${dia}`;
}

function amanhaFormatado() {
  const amanha = new Date();
  amanha.setDate(amanha.getDate() + 1);

  const ano = amanha.getFullYear();
  const mes = String(amanha.getMonth() + 1).padStart(2, '0');
  const dia = String(amanha.getDate()).padStart(2, '0');

  return `${ano}-${mes}-${dia}`;
}

function formatarDataBR(data) {
  if (!data) return '';

  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}

function formatarHora(hora) {
  return hora?.slice(0, 5) || '';
}

// Normaliza o texto para facilitar a pesquisa,
// ignorando acentos e diferenças entre maiúsculas e minúsculas.
function normalizarTexto(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

// Verifica se o horário previsto para o atendimento já terminou.
function atendimentoEncerrado(agendamento) {
  if (!agendamento?.data || !agendamento?.hora_fim) {
    return false;
  }

  const [ano, mes, dia] = agendamento.data.split('-').map(Number);
  const [hora, minuto] = agendamento.hora_fim.split(':').map(Number);

  const fimAtendimento = new Date(
    ano,
    mes - 1,
    dia,
    hora,
    minuto,
    0
  );

  return new Date() >= fimAtendimento;
}

function obterStatus(status) {
  const statusInfo = {
    aguardando_confirmacao: {
      nome: 'Aguardando confirmação',
      cor: '#B7791F',
      fundo: '#FFF4D6',
      icone: 'time-outline',
    },
    confirmado: {
      nome: 'Confirmado',
      cor: '#237A4B',
      fundo: '#E4F4E9',
      icone: 'checkmark-circle-outline',
    },
    realizado: {
      nome: 'Realizado',
      cor: '#176B87',
      fundo: '#E0F2F7',
      icone: 'checkmark-done-circle-outline',
    },
        faltou: {
      nome: 'Faltou',
      cor: '#B83232',
      fundo: '#FCE8E8',
      icone: 'close-circle-outline',
    },
    recusado: {
      nome: 'Recusado',
      cor: '#B83232',
      fundo: '#FCE8E8',
      icone: 'close-circle-outline',
    },
    cancelado: {
      nome: 'Cancelado',
      cor: '#64748B',
      fundo: '#EEF1F3',
      icone: 'ban-outline',
    },
  };

  return statusInfo[status] || {
    nome: status || 'Não informado',
    cor: '#64748B',
    fundo: '#EEF1F3',
    icone: 'help-circle-outline',
  };
}

// --------------------------------------------------
// COMPONENTE PRINCIPAL
// --------------------------------------------------

export default function AgendamentosAdmin({ onVoltar }) {
  const [agendamentos, setAgendamentos] = useState([]);
  const [profissionais, setProfissionais] = useState([]);
  const [agendamentosSemPaciente, setAgendamentosSemPaciente] = useState([]);
  const [carregandoProfissionais, setCarregandoProfissionais] = useState(false);
  const [agendamentoSelecionado, setAgendamentoSelecionado] = useState(null);
  const [profissionalSelecionado, setProfissionalSelecionado] = useState('');
  const [agendamentoParaAtribuir, setAgendamentoParaAtribuir] = useState(null);
  const [salvandoAtribuicao, setSalvandoAtribuicao] = useState(false);
  const [filtroStatus, setFiltroStatus] = useState(
    'aguardando_confirmacao'
  );

  const [busca, setBusca] = useState('');

  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [processando, setProcessando] = useState(false);

  const [motivoRecusa, setMotivoRecusa] = useState('');
  const [modalRecusaVisivel, setModalRecusaVisivel] = useState(false);

  // --------------------------------------------------
  // CARREGAR AGENDAMENTOS
  // --------------------------------------------------

  const carregarAgendamentos = useCallback(async (mostrarCarregamento = true) => {
    try {
      if (mostrarCarregamento) {
        setCarregando(true);
      } else {
        setAtualizando(true);
      }

      const { data, error } = await supabase.rpc('listar_agendamentos_admin_com_profissional', {
  p_data_inicio: hojeFormatado(),
  p_status: null,
});

if (error) throw error;

const { data: semPaciente, error: erroSemPaciente } = await supabase.rpc(
  'listar_agendamentos_sem_paciente_admin'
);

if (erroSemPaciente) throw erroSemPaciente;

setAgendamentos(data || []);
setAgendamentosSemPaciente((semPaciente || []).map(item => item.id));
    } catch (error) {
      console.error('Erro ao carregar agendamentos:', error);

      Alert.alert(
        'Erro',
        error?.message || 'Não foi possível carregar os agendamentos.'
      );
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, [filtroStatus]);

  // --------------------------------------------------
// CARREGAR PROFISSIONAIS DISPONÍVEIS
// --------------------------------------------------

const carregarProfissionais = async () => {
  try {
    setCarregandoProfissionais(true);

    const { data, error } = await supabase.rpc(
      'listar_profissionais_admin'
    );

    if (error) throw error;

    setProfissionais(data || []);
  } catch (error) {
    console.error('Erro ao carregar profissionais:', error);

    Alert.alert(
      'Erro',
      'Não foi possível carregar a lista de profissionais.'
    );
  } finally {
    setCarregandoProfissionais(false);
  }
};

  useEffect(() => {
  carregarAgendamentos();
  carregarProfissionais();
}, [carregarAgendamentos]);

// --------------------------------------------------
// SELEÇÃO E ATRIBUIÇÃO DE PROFISSIONAL
// --------------------------------------------------

const abrirSelecaoProfissional = (agendamento) => {
  setAgendamentoParaAtribuir(agendamento);
  setProfissionalSelecionado(
    agendamento.profissional_id || ''
  );
};

const fecharSelecaoProfissional = () => {
  setAgendamentoParaAtribuir(null);
  setProfissionalSelecionado('');
};
const salvarAtribuicaoProfissional = async () => {
  if (!agendamentoParaAtribuir) return;

  try {
    setSalvandoAtribuicao(true);

    const { error } = await supabase.rpc(
      'atribuir_profissional_agendamento',
      {
        p_agendamento_id: agendamentoParaAtribuir.id,
        p_profissional_id: profissionalSelecionado || null,
      }
    );

    if (error) throw error;

    const removeuAtribuicao = !profissionalSelecionado;

    fecharSelecaoProfissional();

    await carregarAgendamentos(false);

    Alert.alert(
      'Sucesso',
      removeuAtribuicao
        ? 'Atribuição de profissional removida.'
        : 'Profissional atribuída ao agendamento.'
    );
  } catch (error) {
    console.error('Erro ao atribuir profissional:', error);

    Alert.alert(
      'Erro',
      error.message || 'Não foi possível atribuir a profissional.'
    );
  } finally {
    setSalvandoAtribuicao(false);
  }
};
  // --------------------------------------------------
// ATUALIZAÇÃO AUTOMÁTICA - SUPABASE REALTIME
// --------------------------------------------------

useEffect(() => {
  const canal = supabase
    .channel('agendamentos-admin-realtime')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'agendamentos',
      },
      () => {
        carregarAgendamentos(false);
      }
    )
    .subscribe();

  // Encerra a inscrição quando a tela é desmontada.
  return () => {
    supabase.removeChannel(canal);
  };
}, [carregarAgendamentos]);

// --------------------------------------------------
// CONTADORES DE AGENDAMENTOS
// --------------------------------------------------

const contadores = {
  pendentes: agendamentos.filter(
    (item) => item.status === 'aguardando_confirmacao'
  ).length,

  confirmados: agendamentos.filter(
    (item) => item.status === 'confirmado'
  ).length,

  realizados: agendamentos.filter(
    (item) => item.status === 'realizado'
  ).length,

  recusados: agendamentos.filter(
    (item) => item.status === 'recusado'
  ).length,

  faltas: agendamentos.filter(
    (item) => item.status === 'faltou'
  ).length,

  cancelados: agendamentos.filter(
    (item) => item.status === 'cancelado'
  ).length,

};

  // --------------------------------------------------
  // BUSCAR RESPONSÁVEL OU PACIENTE
  // --------------------------------------------------

  // --------------------------------------------------
// FILTRAR POR STATUS E PESQUISA
// --------------------------------------------------

const agendamentosFiltrados = agendamentos.filter((agendamento) => {
    const semPresenca =
    agendamento.status === 'confirmado' &&
    agendamento.local_atendimento === 'clinica' &&
    !agendamento.presenca_confirmada_em &&
    (() => {
      if (!agendamento.data) return false;

      const [ano, mes, dia] = agendamento.data.split('-').map(Number);
      const limite = new Date(ano, mes - 1, dia, 16, 0, 0);

      limite.setDate(limite.getDate() - 1);

      return new Date() > limite;
    })();

  const correspondeStatus =
    filtroStatus === 'todos' ||
    (filtroStatus === 'sem_presenca'
      ? semPresenca
      : agendamento.status === filtroStatus);


  if (!correspondeStatus) return false;

  const termo = normalizarTexto(busca);

  if (!termo) return true;

  const responsavel = normalizarTexto(
    agendamento.responsavel_nome
  );

  const dependentes = (agendamento.nomes_dependentes || [])
    .map((nome) => normalizarTexto(nome));

  return (
    responsavel.includes(termo) ||
    dependentes.some((nome) => nome.includes(termo))
  );
});

  // --------------------------------------------------
  // ORDENAR AGENDAMENTOS POR DATA E HORÁRIO
  // --------------------------------------------------

  const agendamentosOrdenados = [...agendamentosFiltrados].sort((a, b) => {
    const dataHoraA = `${a.data || ''}T${a.hora_inicio || '00:00'}`;
    const dataHoraB = `${b.data || ''}T${b.hora_inicio || '00:00'}`;

    return dataHoraA.localeCompare(dataHoraB);
  });

// --------------------------------------------------
// PROFISSIONAIS HABILITADAS PARA O SERVIÇO SELECIONADO
// --------------------------------------------------

const profissionaisDoServico = profissionais.filter(
  (profissional) =>
    agendamentoParaAtribuir &&
    profissional.servico_ids?.includes(
      agendamentoParaAtribuir.servico_id
    )
);

  // --------------------------------------------------
  // ALTERAR STATUS
  // --------------------------------------------------

  const alterarStatus = async (agendamento, novoStatus, motivo = null) => {
    try {
      setProcessando(true);

      const { error } = await supabase.rpc(
        'atualizar_status_agendamento',
        {
          p_agendamento_id: agendamento.id,
          p_novo_status: novoStatus,
          p_motivo_recusa: motivo,
        }
      );

      if (error) throw error;

      const mensagens = {
        confirmado: 'O agendamento foi confirmado.',
        recusado: 'O agendamento foi recusado.',
        realizado: 'O atendimento foi marcado como realizado.',
        faltou: 'A falta foi registrada.',

      };

      Alert.alert(
        'Sucesso',
        mensagens[novoStatus] || 'O status foi atualizado.'
      );

      setModalRecusaVisivel(false);
      setAgendamentoSelecionado(null);
      setMotivoRecusa('');

      await carregarAgendamentos(false);
    } catch (error) {
      console.error('Erro ao alterar agendamento:', error);

      Alert.alert(
        'Não foi possível realizar a alteração',
        error?.message || 'Ocorreu um erro ao atualizar o agendamento.'
      );
    } finally {
      setProcessando(false);
    }
  };

  // --------------------------------------------------
  // CONFIRMAR AGENDAMENTO
  // --------------------------------------------------

  const confirmarAgendamento = (agendamento) => {
    Alert.alert(
      'Confirmar agendamento',
      `Deseja confirmar o atendimento de ${agendamento.responsavel_nome || 'este responsável'} em ${formatarDataBR(agendamento.data)} às ${formatarHora(agendamento.hora_inicio)}?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Confirmar',
          onPress: () => alterarStatus(agendamento, 'confirmado'),
        },
      ]
    );
  };

  // --------------------------------------------------
  // RECUSAR AGENDAMENTO
  // --------------------------------------------------

  const abrirModalRecusa = (agendamento) => {
    setAgendamentoSelecionado(agendamento);
    setMotivoRecusa('');
    setModalRecusaVisivel(true);
  };

  const confirmarRecusa = () => {
    const motivo = motivoRecusa.trim();

    if (!motivo) {
      Alert.alert(
        'Motivo obrigatório',
        'Informe o motivo da recusa antes de continuar.'
      );

      return;
    }

    Alert.alert(
      'Confirmar recusa',
      'Deseja realmente recusar esta solicitação?',
      [
        {
          text: 'Voltar',
          style: 'cancel',
        },
        {
          text: 'Recusar solicitação',
          style: 'destructive',
          onPress: () => alterarStatus(
            agendamentoSelecionado,
            'recusado',
            motivo
          ),
        },
      ]
    );
  };

  // --------------------------------------------------
  // MARCAR ATENDIMENTO COMO REALIZADO
  // --------------------------------------------------

  const marcarComoRealizado = (agendamento) => {
    Alert.alert(
      'Concluir atendimento',
      `Confirma que o atendimento de ${agendamento.responsavel_nome || 'este responsável'} foi realizado em ${formatarDataBR(agendamento.data)}?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Sim, foi realizado',
          onPress: () => alterarStatus(agendamento, 'realizado'),
        },
      ]
    );
  };

  // --------------------------------------------------
  // MARCAR ATENDIMENTO COMO FALTA
  // --------------------------------------------------

  const marcarComoFalta = (agendamento) => {
    Alert.alert(
      'Registrar falta',
      `Confirma que ${agendamento.responsavel_nome || 'este responsável'} não compareceu ao atendimento de ${formatarDataBR(agendamento.data)}?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Sim, faltou',
          style: 'destructive',
          onPress: () => alterarStatus(agendamento, 'faltou'),
        },
      ]
    );
  };

  // --------------------------------------------------
  // LIBERAR HORÁRIO SEM CONFIRMAÇÃO DE PRESENÇA
  // --------------------------------------------------

  const liberarHorario = (agendamento) => {
    Alert.alert(
      'Liberar horário',
      `Confirma o cancelamento do atendimento de ${agendamento.responsavel_nome || 'este responsável'} em ${formatarDataBR(agendamento.data)}? O horário voltará a ficar disponível.`,
      [
        {
          text: 'Voltar',
          style: 'cancel',
        },
        {
          text: 'Sim, liberar',
          style: 'destructive',
          onPress: () => alterarStatus(agendamento, 'cancelado'),
        },
      ]
    );
  };


  // --------------------------------------------------
  // CARD DE AGENDAMENTO
  // --------------------------------------------------

const cancelarAgendamentoSemPaciente = (agendamento) => {
  Alert.alert(
    'Cancelar agendamento',
    `Deseja cancelar este agendamento sem paciente vinculado?\n\nData: ${agendamento.data}\nHorário: ${agendamento.hora_inicio}`,
    [
      {
        text: 'Voltar',
        style: 'cancel',
      },
      {
        text: 'Cancelar agendamento',
        style: 'destructive',
        onPress: async () => {
          try {
            setProcessando(true);

            const { error } = await supabase.rpc(
              'cancelar_agendamento_admin',
              {
                p_agendamento_id: agendamento.id,
              }
            );

            if (error) throw error;

            Alert.alert('Sucesso', 'Agendamento cancelado.');
            await carregarAgendamentos(false);
          } catch (error) {
            console.error('Erro ao cancelar agendamento órfão:', error);
            Alert.alert(
              'Erro',
              error?.message || 'Não foi possível cancelar o agendamento.'
            );
          } finally {
            setProcessando(false);
          }
        },
      },
    ]
  );
};

  const renderizarAgendamento = (agendamento) => {
    const status = obterStatus(agendamento.status);

    const atendimentoHoje = agendamento.data === hojeFormatado();
    const atendimentoAmanha = agendamento.data === amanhaFormatado();

    const aguardando =
      agendamento.status === 'aguardando_confirmacao';

    const confirmado =
      agendamento.status === 'confirmado';

        const podeMarcarRealizado =
      confirmado && atendimentoEncerrado(agendamento);

    const podeMarcarFalta =
      confirmado && atendimentoEncerrado(agendamento);


    // Sem confirmação de presença: prazo vencido e ninguém confirmou.
    const atendimentoNaClinica =
      agendamento.local_atendimento === 'clinica';

    const prazoDePresencaVenceu = (() => {
      if (!agendamento.data) return false;

      const [ano, mes, dia] = agendamento.data.split('-').map(Number);
      const limite = new Date(ano, mes - 1, dia, 16, 0, 0);

      limite.setDate(limite.getDate() - 1);

      return new Date() > limite;
    })();

    const semConfirmacaoDePresenca =
      agendamento.status === 'confirmado' &&
      atendimentoNaClinica &&
      !agendamento.presenca_confirmada_em &&
      prazoDePresencaVenceu;

    const podeLiberarHorario = semConfirmacaoDePresenca;


    const dependentes = agendamento.nomes_dependentes || [];

    return (
      <View
        key={agendamento.id}
        style={styles.card}
      >
        {/* CABEÇALHO DO CARD */}

        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.marca}>
              PLANETA
            </Text>

            <Text style={styles.subMarca}>
              REABILITAR SAÚDE
            </Text>
          </View>

          <Ionicons
            name="calendar"
            size={29}
            color="#D1EAE3"
          />
        </View>

        {/* IDENTIFICAÇÃO DO ATENDIMENTO */}

        <View style={styles.identidade}>
          <View style={styles.iconeAtendimento}>
            <Ionicons
              name="medical-outline"
              size={29}
              color="#397F78"
            />
          </View>

          <View style={styles.identidadeTexto}>
            <Text style={styles.rotuloIdentidade}>
              SERVIÇO SOLICITADO
            </Text>

            <Text style={styles.nomeServico}>
              {agendamento.servico_nome || 'Serviço não informado'}
            </Text>
          </View>
        </View>

        {/* STATUS E DESTAQUE DA DATA */}

        <View style={styles.areaStatus}>
          <View
            style={[
              styles.status,
              { backgroundColor: status.fundo },
            ]}
          >
            <Ionicons
              name={status.icone}
              size={16}
              color={status.cor}
            />

            <Text
              style={[
                styles.textoStatus,
                { color: status.cor },
              ]}
            >
              {status.nome}
            </Text>
          </View>

          {atendimentoHoje || atendimentoAmanha ? (
            <View
              style={[
                styles.destaqueData,
                atendimentoHoje
                  ? styles.destaqueHoje
                  : styles.destaqueAmanha,
              ]}
            >
              <Ionicons
                name="calendar-outline"
                size={14}
                color={atendimentoHoje ? '#237A4B' : '#176B87'}
              />

              <Text
                style={[
                  styles.textoDestaqueData,
                  { color: atendimentoHoje ? '#237A4B' : '#176B87' },
                ]}
              >
                {atendimentoHoje ? 'Hoje' : 'Amanhã'}
              </Text>
            </View>
          ) : null}
        </View>

                {/* PROFISSIONAL RESPONSÁVEL */}

        <View style={styles.areaProfissional}>
          <Ionicons
            name="medical-outline"
            size={19}
            color="#397F78"
          />

          <View style={styles.textoProfissionalContainer}>
            <Text style={styles.rotuloProfissional}>
              PROFISSIONAL RESPONSÁVEL
            </Text>

            <Text style={styles.nomeProfissional}>
              {agendamento.profissional_nome || 'Ainda não atribuída'}
            </Text>
          </View>
        </View>

{['aguardando_confirmacao', 'confirmado'].includes(agendamento.status) && (
  <Pressable
    style={styles.botaoAtribuirProfissional}
    onPress={() => abrirSelecaoProfissional(agendamento)}
  >
    <Ionicons name="people-outline" size={18} color="#27836F" />

    <Text style={styles.textoBotaoAtribuirProfissional}>
      {agendamento.profissional_id
        ? 'Alterar profissional'
        : 'Atribuir profissional'}
    </Text>
  </Pressable>
)}

        <View style={styles.divisor} />

        {/* DADOS DO RESPONSÁVEL */}

        <View style={styles.secaoInfo}>
          <Text style={styles.tituloInfo}>
            RESPONSÁVEL
          </Text>

          <View style={styles.linhaInfo}>
            <Ionicons
              name="person-outline"
              size={17}
              color="#D1EAE3"
            />

            <Text style={styles.valorInfo}>
              {agendamento.responsavel_nome || 'Não informado'}
            </Text>
          </View>

          <View style={styles.linhaInfo}>
            <Ionicons
              name="mail-outline"
              size={17}
              color="#D1EAE3"
            />

            <Text style={styles.valorInfo}>
              {agendamento.responsavel_email || 'Não informado'}
            </Text>
          </View>

          <View style={styles.linhaInfo}>
            <Ionicons
              name="call-outline"
              size={17}
              color="#D1EAE3"
            />

            <Text style={styles.valorInfo}>
              {agendamento.responsavel_telefone || 'Não informado'}
            </Text>
          </View>
        </View>

        <View style={styles.divisor} />

        {/* DADOS DO ATENDIMENTO */}

        <View style={styles.secaoInfo}>
          <Text style={styles.tituloInfo}>
            DADOS DO ATENDIMENTO
          </Text>

          <View style={styles.linhaInfo}>
            <Ionicons
              name="calendar-outline"
              size={17}
              color="#D1EAE3"
            />

            <Text style={styles.valorInfo}>
              {formatarDataBR(agendamento.data)}
            </Text>
          </View>

          <View style={styles.linhaInfo}>
            <Ionicons
              name="time-outline"
              size={17}
              color="#D1EAE3"
            />

            <Text style={styles.valorInfo}>
              {formatarHora(agendamento.hora_inicio)}
              {' às '}
              {formatarHora(agendamento.hora_fim)}
            </Text>
          </View>

          <View style={styles.linhaInfo}>
            <Ionicons
              name="location-outline"
              size={17}
              color="#D1EAE3"
            />

            <Text style={styles.valorInfo}>
              {agendamento.local_atendimento || 'Não informado'}
            </Text>
          </View>

          {agendamento.endereco ? (
            <View style={styles.linhaInfo}>
              <Ionicons
                name="navigate-outline"
                size={17}
                color="#D1EAE3"
              />

              <Text style={styles.valorInfo}>
                {agendamento.endereco}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.divisor} />

        {/* DEPENDENTES */}

        <View style={styles.secaoInfo}>
          <Text style={styles.tituloInfo}>
            DEPENDENTES / PACIENTES
          </Text>

          {dependentes.length > 0 ? (
            dependentes.map((nome, indice) => (
              <View
                key={`${nome}-${indice}`}
                style={styles.linhaInfo}
              >
                <Ionicons
                  name="person-outline"
                  size={17}
                  color="#D1EAE3"
                />

                <Text style={styles.valorInfo}>
                  {nome}
                </Text>
              </View>
            ))
          ) : (
            <Text style={styles.valorInfo}>
              Nenhum dependente informado.
            </Text>
          )}
        </View>

        {/* MOTIVO DA RECUSA */}

        {agendamento.status === 'recusado' &&
        agendamento.motivo_recusa ? (
          <>
            <View style={styles.divisor} />

            <View style={styles.secaoInfo}>
              <Text style={styles.tituloInfo}>
                MOTIVO DA RECUSA
              </Text>

              <Text style={styles.valorInfo}>
                {agendamento.motivo_recusa}
              </Text>
            </View>
          </>
        ) : null}

        {/* RODAPÉ */}

        <View style={styles.cardFooter}>
          <Text style={styles.textoRodape}>
            SOLICITAÇÃO DE ATENDIMENTO
          </Text>

          <Ionicons
            name="checkmark-circle"
            size={20}
            color="#D1EAE3"
          />
        </View>

        {/* AÇÕES ADMINISTRATIVAS */}

{agendamentosSemPaciente.includes(agendamento.id) && (
  <Pressable
    onPress={() => cancelarAgendamentoSemPaciente(agendamento)}
    disabled={processando}
    style={{
      backgroundColor: '#B91C1C',
      padding: 12,
      borderRadius: 8,
      alignItems: 'center',
      marginTop: 10,
      opacity: processando ? 0.5 : 1,
    }}
  >
    <Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>
      Cancelar agendamento sem paciente
    </Text>
  </Pressable>
)}

        {aguardando ? (
          <View style={styles.acoes}>
            <Pressable
              style={[
                styles.botaoConfirmar,
                processando && styles.botaoDesabilitado,
              ]}
              onPress={() => confirmarAgendamento(agendamento)}
              disabled={processando}
            >
              <Ionicons
                name="checkmark-circle-outline"
                size={19}
                color="#FFFFFF"
              />

              <Text style={styles.textoBotaoAcao}>
                Confirmar
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.botaoRecusar,
                processando && styles.botaoDesabilitado,
              ]}
              onPress={() => abrirModalRecusa(agendamento)}
              disabled={processando}
            >
              <Ionicons
                name="close-circle-outline"
                size={19}
                color="#FFFFFF"
              />

              <Text style={styles.textoBotaoAcao}>
                Recusar
              </Text>
            </Pressable>
          </View>
        ) : null}

                {podeMarcarRealizado ? (
          <View style={styles.acoes}>
            <Pressable
              style={[
                styles.botaoRealizado,
                processando && styles.botaoDesabilitado,
              ]}
              onPress={() => marcarComoRealizado(agendamento)}
              disabled={processando}
            >
              <Ionicons
                name="checkmark-done-circle-outline"
                size={19}
                color="#FFFFFF"
              />

              <Text style={styles.textoBotaoAcao}>
                Marcar como realizado
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.botaoRecusar,
                processando && styles.botaoDesabilitado,
              ]}
              onPress={() => marcarComoFalta(agendamento)}
              disabled={processando}
            >
              <Ionicons
                name="close-circle-outline"
                size={19}
                color="#FFFFFF"
              />

              <Text style={styles.textoBotaoAcao}>
                Marcar falta
              </Text>
            </Pressable>
          </View>
        ) : null}


        {confirmado && !podeMarcarRealizado ? (
          <View style={styles.avisoAguardando}>
            <Ionicons
              name="time-outline"
              size={17}
              color="#64748B"
            />

            <Text style={styles.textoAvisoAguardando}>
              A opção de conclusão ficará disponível após o horário previsto do atendimento.
            </Text>
          </View>
        ) : null}

        {podeLiberarHorario ? (
          <View style={styles.acoes}>
            <Pressable
              style={[
                styles.botaoRecusar,
                processando && styles.botaoDesabilitado,
              ]}
              onPress={() => liberarHorario(agendamento)}
              disabled={processando}
              accessibilityRole="button"
              accessibilityLabel={`Liberar horário de ${agendamento.servico_nome}`}
            >
              <Ionicons
                name="refresh-outline"
                size={19}
                color="#FFFFFF"
              />

              <Text style={styles.textoBotaoAcao}>
                Liberar horário
              </Text>
            </Pressable>
          </View>
        ) : null}

      </View>
    );
  };

  // --------------------------------------------------
  // TELA PRINCIPAL
  // --------------------------------------------------

  return (
    <View style={styles.container}>
      <Pressable
        style={styles.botaoVoltar}
        onPress={onVoltar}
      >
        <Ionicons
          name="arrow-back"
          size={20}
          color="#27836F"
        />

        <Text style={styles.textoVoltar}>
          Voltar ao painel
        </Text>
      </Pressable>

      <Text style={styles.titulo}>
        Agendamentos
      </Text>

      <Text style={styles.subtitulo}>
        Consulte e gerencie as solicitações de atendimento da clínica.
      </Text>

{/* RESUMO DOS AGENDAMENTOS */}

<ScrollView
  horizontal
  showsHorizontalScrollIndicator={false}
  contentContainerStyle={styles.resumoContainer}
>
  <View style={styles.cardResumo}>
    <Text style={styles.numeroResumo}>
      {contadores.pendentes}
    </Text>
    <Text style={styles.rotuloResumo}>
      Pendentes
    </Text>
  </View>

  <View style={styles.cardResumo}>
    <Text style={styles.numeroResumo}>
      {contadores.confirmados}
    </Text>
    <Text style={styles.rotuloResumo}>
      Confirmados
    </Text>
  </View>

  <View style={styles.cardResumo}>
    <Text style={styles.numeroResumo}>
      {contadores.realizados}
    </Text>
    <Text style={styles.rotuloResumo}>
      Realizados
    </Text>
  </View>

  <View style={styles.cardResumo}>
    <Text style={styles.numeroResumo}>
      {contadores.recusados}
    </Text>
    <Text style={styles.rotuloResumo}>
      Recusados
    </Text>
  </View>

  <View style={styles.cardResumo}>
    <Text style={styles.numeroResumo}>
      {contadores.cancelados}
    </Text>
    <Text style={styles.rotuloResumo}>
      Cancelados
    </Text>
  </View>

  <View style={styles.cardResumo}>
    <Text style={styles.numeroResumo}>
      {contadores.faltas}
    </Text>
    <Text style={styles.rotuloResumo}>
      Faltas
    </Text>
  </View>


</ScrollView>

      {/* FILTROS */}

      <Text style={styles.tituloFiltro}>
        FILTRAR SOLICITAÇÕES
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listaFiltros}
      >
        {[
          { valor: 'todos', nome: 'Todos' },
          { valor: 'aguardando_confirmacao', nome: 'Pendentes' },
          { valor: 'confirmado', nome: 'Confirmados' },
          { valor: 'realizado', nome: 'Realizados' },
          { valor: 'recusado', nome: 'Recusados' },
          { valor: 'faltou', nome: 'Faltas' },
          { valor: 'sem_presenca', nome: 'Sem confirmação' },
          { valor: 'cancelado', nome: 'Cancelados' },
        ].map((filtro) => (
          <Pressable
            key={filtro.valor}
            style={[
              styles.botaoFiltro,
              filtroStatus === filtro.valor && styles.botaoFiltroAtivo,
            ]}
            onPress={() => setFiltroStatus(filtro.valor)}
          >
            <Text
              style={[
                styles.textoFiltro,
                filtroStatus === filtro.valor && styles.textoFiltroAtivo,
              ]}
            >
              {filtro.nome}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* CAMPO DE PESQUISA */}

      <View style={styles.campoBuscaContainer}>
        <Ionicons
          name="search-outline"
          size={20}
          color="#64748B"
        />

        <TextInput
          style={styles.campoBusca}
          value={busca}
          onChangeText={setBusca}
          placeholder="Buscar responsável ou paciente..."
          placeholderTextColor="#94A3A0"
          autoCapitalize="none"
        />

        {busca.length > 0 ? (
          <Pressable onPress={() => setBusca('')}>
            <Ionicons
              name="close-circle"
              size={19}
              color="#94A3A0"
            />
          </Pressable>
        ) : null}
      </View>

      {/* LISTA */}

      {carregando ? (
        <ActivityIndicator
          color="#27836F"
          size="large"
          style={styles.carregamento}
        />
      ) : agendamentosFiltrados.length === 0 ? (
        <View style={styles.avisoVazio}>
          <Ionicons
            name="calendar-outline"
            size={36}
            color="#397F78"
          />

          <Text style={styles.textoVazio}>
  {busca.trim()
    ? 'Nenhum resultado para sua pesquisa.'
    : 'Nenhum agendamento encontrado.'}
</Text>

<Text style={styles.ajudaVazio}>
  {busca.trim()
    ? 'Tente pesquisar por outro nome ou limpar a busca.'
    : 'Não existem solicitações para o filtro selecionado.'}
</Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listaCards}
        >
          {agendamentosOrdenados.map(renderizarAgendamento)}
        </ScrollView>
      )}

      {/* ATUALIZAR */}

      <Pressable
        style={styles.botaoAtualizar}
        onPress={() => carregarAgendamentos(false)}
        disabled={carregando || atualizando || processando}
      >
        {atualizando ? (
          <ActivityIndicator
            color="#27836F"
            size="small"
          />
        ) : (
          <Ionicons
            name="refresh-outline"
            size={19}
            color="#27836F"
          />
        )}

        <Text style={styles.textoAtualizar}>
          {atualizando ? 'Atualizando...' : 'Atualizar agendamentos'}
        </Text>
      </Pressable>

      {/* MODAL DE RECUSA */}

      <Modal
        visible={modalRecusaVisivel}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!processando) {
            setModalRecusaVisivel(false);
          }
        }}
      >
        <View style={styles.fundoModal}>
          <View style={styles.conteudoModal}>
            <View style={styles.cabecalhoModal}>
              <Ionicons
                name="alert-circle-outline"
                size={27}
                color="#B83232"
              />

              <Text style={styles.tituloModal}>
                Recusar agendamento
              </Text>
            </View>

            <Text style={styles.textoModal}>
              Informe o motivo da recusa. Essa informação ficará registrada na solicitação.
            </Text>

            <TextInput
              style={styles.campoMotivo}
              value={motivoRecusa}
              onChangeText={setMotivoRecusa}
              placeholder="Digite o motivo da recusa..."
              placeholderTextColor="#94A3A0"
              multiline
              textAlignVertical="top"
              editable={!processando}
              maxLength={500}
            />

            <Text style={styles.contadorCaracteres}>
              {motivoRecusa.length}/500
            </Text>

            <View style={styles.acoesModal}>
              <Pressable
                style={styles.botaoCancelarModal}
                onPress={() => {
                  setModalRecusaVisivel(false);
                  setMotivoRecusa('');
                  setAgendamentoSelecionado(null);
                }}
                disabled={processando}
              >
                <Text style={styles.textoCancelarModal}>
                  Cancelar
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.botaoConfirmarRecusa,
                  processando && styles.botaoDesabilitado,
                ]}
                onPress={confirmarRecusa}
                disabled={processando}
              >
                {processando ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.textoBotaoAcao}>
                    Confirmar recusa
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL DE ATRIBUIÇÃO DE PROFISSIONAL */}

      <Modal
        visible={!!agendamentoParaAtribuir}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!salvandoAtribuicao) {
            fecharSelecaoProfissional();
          }
        }}
      >
        <View style={styles.fundoModal}>
          <View style={styles.conteudoModal}>
            <View style={styles.cabecalhoModal}>
              <Ionicons
                name="people-outline"
                size={27}
                color="#27836F"
              />

              <Text style={styles.tituloModal}>
                Atribuir profissional
              </Text>
            </View>

            <Text style={styles.textoModal}>
              Selecione uma profissional habilitada para o serviço:
            </Text>

            <Text style={styles.servicoModal}>
              {agendamentoParaAtribuir?.servico_nome || 'Serviço não informado'}
            </Text>

            {carregandoProfissionais ? (
              <ActivityIndicator
                color="#27836F"
                size="large"
                style={{ marginVertical: 25 }}
              />
            ) : (
              <ScrollView
                style={styles.listaProfissionais}
                showsVerticalScrollIndicator={false}
              >
                {/* OPÇÃO PARA REMOVER A ATRIBUIÇÃO */}

                <Pressable
                  style={[
                    styles.opcaoProfissional,
                    profissionalSelecionado === '' &&
                      styles.opcaoProfissionalSelecionada,
                  ]}
                  onPress={() => setProfissionalSelecionado('')}
                  disabled={salvandoAtribuicao}
                >
                  <Text
                    style={[
                      styles.textoOpcaoProfissional,
                      profissionalSelecionado === '' &&
                        styles.textoOpcaoProfissionalSelecionada,
                    ]}
                  >
                    Sem profissional atribuída
                  </Text>

                  {profissionalSelecionado === '' ? (
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color="#27836F"
                    />
                  ) : null}
                </Pressable>

                {profissionaisDoServico.length > 0 ? (
                  profissionaisDoServico.map((profissional) => {
                    const selecionada =
                      profissionalSelecionado === profissional.profissional_id;

                    return (
                      <Pressable
                        key={profissional.profissional_id}
                        style={[
                          styles.opcaoProfissional,
                          selecionada &&
                            styles.opcaoProfissionalSelecionada,
                        ]}
                        onPress={() =>
                          setProfissionalSelecionado(
                            profissional.profissional_id
                          )
                        }
                        disabled={salvandoAtribuicao}
                      >
                        <Text
                          style={[
                            styles.textoOpcaoProfissional,
                            selecionada &&
                              styles.textoOpcaoProfissionalSelecionada,
                          ]}
                        >
                          {profissional.profissional_nome}
                        </Text>

                        {selecionada ? (
                          <Ionicons
                            name="checkmark-circle"
                            size={20}
                            color="#27836F"
                          />
                        ) : null}
                      </Pressable>
                    );
                  })
                ) : (
                  <Text style={styles.avisoSemProfissionais}>
                    Não há profissionais habilitadas para este serviço.
                  </Text>
                )}
              </ScrollView>
            )}

            <View style={styles.acoesModal}>
              <Pressable
                style={styles.botaoCancelarModal}
                onPress={fecharSelecaoProfissional}
                disabled={salvandoAtribuicao}
              >
                <Text style={styles.textoCancelarModal}>
                  Cancelar
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.botaoSalvarAtribuicao,
                  (salvandoAtribuicao || carregandoProfissionais) &&
                    styles.botaoDesabilitado,
                ]}
                onPress={salvarAtribuicaoProfissional}
                disabled={salvandoAtribuicao || carregandoProfissionais}
              >
                {salvandoAtribuicao ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.textoBotaoSalvarAtribuicao}>
                    Salvar
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
}

// --------------------------------------------------
// ESTILOS
// --------------------------------------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },

  botaoVoltar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 20,
    alignSelf: 'flex-start',
  },

  textoVoltar: {
    color: '#27836F',
    fontSize: 14,
    fontWeight: '700',
  },

  titulo: {
    fontSize: 24,
    fontWeight: '700',
    color: '#244B43',
  },

  subtitulo: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 6,
    marginBottom: 20,
    lineHeight: 21,
  },

  tituloFiltro: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 10,
    letterSpacing: 0.5,
  },

  listaFiltros: {
    gap: 8,
    paddingBottom: 18,
  },

  botaoFiltro: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE7E2',
  },

  botaoFiltroAtivo: {
    backgroundColor: '#397F78',
    borderColor: '#397F78',
  },

  textoFiltro: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },

  textoFiltroAtivo: {
    color: '#FFFFFF',
  },

  campoBuscaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE7E2',
    borderRadius: 12,
    paddingHorizontal: 13,
    marginBottom: 16,
    height: 48,
    gap: 10,
  },

  campoBusca: {
    flex: 1,
    color: '#244B43',
    fontSize: 13,
    paddingVertical: 0,
  },

  listaCards: {
    paddingBottom: 15,
    gap: 18,
  },

  card: {
    backgroundColor: '#397F78',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#2F706A',
  },

  cardHeader: {
    paddingHorizontal: 18,
    paddingVertical: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  marca: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 2,
  },

  subMarca: {
    color: '#D1EAE3',
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1.5,
    marginTop: 2,
  },

  identidade: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },

  iconeAtendimento: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#EAF5F0',
    alignItems: 'center',
    justifyContent: 'center',
  },

  identidadeTexto: {
    flex: 1,
  },

  rotuloIdentidade: {
    color: '#397F78',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },

  nomeServico: {
    color: '#244B43',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 4,
  },

  areaStatus: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  status: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
  },

  textoStatus: {
    fontSize: 11,
    fontWeight: '700',
  },

  destaqueData: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },

  destaqueHoje: {
    backgroundColor: '#E4F4E9',
  },

  destaqueAmanha: {
    backgroundColor: '#E0F2F7',
  },

  textoDestaqueData: {
    fontSize: 11,
    fontWeight: '700',
  },

  divisor: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.25)',
    marginHorizontal: 17,
  },

  secaoInfo: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    gap: 9,
  },

  tituloInfo: {
    color: '#D1EAE3',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 2,
  },

  linhaInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },

  valorInfo: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 13,
    lineHeight: 19,
  },

  cardFooter: {
    backgroundColor: 'rgba(0,0,0,0.10)',
    paddingHorizontal: 18,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  textoRodape: {
    color: '#D1EAE3',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
  },

  acoes: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    flexDirection: 'row',
    gap: 10,
  },

  botaoConfirmar: {
    flex: 1,
    backgroundColor: '#27836F',
    borderRadius: 9,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 7,
  },

  botaoRecusar: {
    flex: 1,
    backgroundColor: '#B83232',
    borderRadius: 9,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 7,
  },

  botaoRealizado: {
    flex: 1,
    backgroundColor: '#176B87',
    borderRadius: 9,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 7,
  },

  textoBotaoAcao: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },

  botaoDesabilitado: {
    opacity: 0.5,
  },

  avisoAguardando: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 15,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  textoAvisoAguardando: {
    flex: 1,
    color: '#64748B',
    fontSize: 11,
    lineHeight: 17,
  },

  carregamento: {
    marginTop: 45,
  },

  avisoVazio: {
    alignItems: 'center',
    backgroundColor: '#F4F8F6',
    borderRadius: 14,
    padding: 25,
    marginTop: 10,
  },

  textoVazio: {
    fontSize: 15,
    fontWeight: '700',
    color: '#244B43',
    marginTop: 12,
    textAlign: 'center',
  },

  ajudaVazio: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 6,
    textAlign: 'center',
    lineHeight: 19,
  },

  botaoAtualizar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 13,
    marginTop: 4,
  },

  textoAtualizar: {
    color: '#27836F',
    fontSize: 13,
    fontWeight: '700',
  },

  fundoModal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.50)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 22,
  },

  conteudoModal: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
  },

  cabecalhoModal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },

  tituloModal: {
    fontSize: 18,
    fontWeight: '700',
    color: '#244B43',
  },

  textoModal: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 20,
    marginBottom: 15,
  },

  campoMotivo: {
    minHeight: 110,
    borderWidth: 1,
    borderColor: '#DCE7E2',
    borderRadius: 10,
    padding: 12,
    color: '#263B36',
    fontSize: 13,
  },

  contadorCaracteres: {
    fontSize: 11,
    color: '#94A3A0',
    textAlign: 'right',
    marginTop: 6,
  },

  acoesModal: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },

  botaoCancelarModal: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 13,
    borderRadius: 9,
    backgroundColor: '#EEF2F0',
  },

  textoCancelarModal: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '700',
  },

  botaoConfirmarRecusa: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 13,
    borderRadius: 9,
    backgroundColor: '#B83232',
  },
 resumoContainer: {
  flexDirection: 'row',
  gap: 10,
  paddingBottom: 18,
},

cardResumo: {
  width: 135,
  backgroundColor: '#FFFFFF',
  borderWidth: 1,
  borderColor: '#DCE7E2',
  borderRadius: 12,
  padding: 14,
},

numeroResumo: {
  color: '#27836F',
  fontSize: 23,
  fontWeight: '800',
},

rotuloResumo: {
  color: '#64748B',
  fontSize: 12,
  fontWeight: '600',
  marginTop: 4,
},
  areaProfissional: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },

  textoProfissionalContainer: {
    flex: 1,
  },

  rotuloProfissional: {
    color: '#397F78',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
  },

  nomeProfissional: {
    color: '#244B43',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 4,
  },
botaoAtribuirProfissional: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  alignSelf: 'center',
  paddingHorizontal: 18,
  paddingVertical: 10,
  marginTop: 10,
  marginBottom: 10,
  borderWidth: 1,
  borderColor: '#27836F',
  borderRadius: 8,
  backgroundColor: '#F0F8F5',
  gap: 8,
},

textoBotaoAtribuirProfissional: {
  color: '#27836F',
  fontSize: 14,
  fontWeight: '600',
},
  servicoModal: {
    color: '#244B43',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 12,
  },

  listaProfissionais: {
    maxHeight: 260,
  },

  opcaoProfissional: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 13,
    borderWidth: 1,
    borderColor: '#DCE7E2',
    borderRadius: 9,
    marginBottom: 8,
    backgroundColor: '#FFFFFF',
  },

  opcaoProfissionalSelecionada: {
    backgroundColor: '#EAF5F0',
    borderColor: '#27836F',
  },

  textoOpcaoProfissional: {
    color: '#475569',
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },

  textoOpcaoProfissionalSelecionada: {
    color: '#27836F',
  },

  avisoSemProfissionais: {
    color: '#64748B',
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
    padding: 15,
  },

  botaoSalvarAtribuicao: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 13,
    borderRadius: 9,
    backgroundColor: '#27836F',
  },

  textoBotaoSalvarAtribuicao: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
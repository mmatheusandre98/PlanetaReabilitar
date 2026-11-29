
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
  StyleSheet,
  TextInput,
  Alert,
  ScrollView,
  TouchableOpacity,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../supabase';

const nomesMeses = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril',
  'Maio', 'Junho', 'Julho', 'Agosto',
  'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

const diasSemana = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

// --------------------------------------------------
// FUNÇÕES AUXILIARES
// --------------------------------------------------

function formatarData(data) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');

  return `${ano}-${mes}-${dia}`;
}

function formatarDataBR(data) {
  if (!data) return '';

  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}

function hojeFormatado() {
  return formatarData(new Date());
}

function converterDataBR(valor) {
  const correspondencia = valor.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

  if (!correspondencia) return null;

  const dia = Number(correspondencia[1]);
  const mes = Number(correspondencia[2]);
  const ano = Number(correspondencia[3]);

  const data = new Date(ano, mes - 1, dia);

  if (
    data.getFullYear() !== ano ||
    data.getMonth() !== mes - 1 ||
    data.getDate() !== dia
  ) {
    return null;
  }

  return formatarData(data);
}

function mascararDataBR(valor) {
  const numeros = valor.replace(/\D/g, '').slice(0, 8);

  if (numeros.length <= 2) {
    return numeros;
  }

  if (numeros.length <= 4) {
    return `${numeros.slice(0, 2)}/${numeros.slice(2)}`;
  }

  return `${numeros.slice(0, 2)}/${numeros.slice(2, 4)}/${numeros.slice(4)}`;
}

function formatarHora(hora) {
  return hora?.slice(0, 5) || '';
}

function ehDiaUtil(data) {
  const dia = new Date(`${data}T12:00:00`).getDay();
  return dia !== 0 && dia !== 6;
}

// --------------------------------------------------
// COMPONENTE PRINCIPAL
// --------------------------------------------------

export default function AgendaAdmin({ onVoltar }) {
  const hoje = hojeFormatado();

  const [mesAtual, setMesAtual] = useState(() => {
    const agora = new Date();

    return new Date(
      agora.getFullYear(),
      agora.getMonth(),
      1
    );
  });

  const [dataSelecionada, setDataSelecionada] = useState(null);

  const [horarios, setHorarios] = useState([]);
  const [bloqueios, setBloqueios] = useState([]);
  const [agendamentosConfirmados, setAgendamentosConfirmados] = useState([]);

  const [profissionais, setProfissionais] = useState([]);
  const [servicosProfissional, setServicosProfissional] = useState([]);
  const [servicoSelecionado, setServicoSelecionado] = useState(null);
  const [localAtendimento, setLocalAtendimento] = useState(null);
  const [carregandoServicos, setCarregandoServicos] = useState(false);
  const [diasDisponiveis, setDiasDisponiveis] = useState([]);
  const [carregandoDias, setCarregandoDias] = useState(false);
  const [escopoBloqueio, setEscopoBloqueio] = useState('clinica');
  const [profissionalSelecionado, setProfissionalSelecionado] = useState(null);
  const [diasSemanaSelecionados, setDiasSemanaSelecionados] = useState([]);

  const [carregandoHorarios, setCarregandoHorarios] = useState(false);
  const [carregandoBloqueios, setCarregandoBloqueios] = useState(false);
  const [carregandoAgendamentos, setCarregandoAgendamentos] = useState(false);
  const [processando, setProcessando] = useState(false);

  const [motivoDia, setMotivoDia] = useState('');
  const [motivoPeriodo, setMotivoPeriodo] = useState('');

  const [telaBloqueios, setTelaBloqueios] = useState(false);
  const [modoBloqueio, setModoBloqueio] = useState(null);

  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');

  // Identifica a consulta de horários mais recente.
  // Consultas anteriores não poderão sobrescrever os dados atuais.
  const requisicaoHorariosRef = useRef(0);

  const dataInicioMes = formatarData(
    new Date(
      mesAtual.getFullYear(),
      mesAtual.getMonth(),
      1
    )
  );

  // --------------------------------------------------
  // CARREGAR BLOQUEIOS
  // --------------------------------------------------

  const carregarBloqueios = useCallback(async () => {
    try {
      setCarregandoBloqueios(true);

      const { data, error } = await supabase.rpc(
        'listar_bloqueios_horarios_v2',
        {
          p_data_inicio: hoje,
        }
      );

      if (error) throw error;

      setBloqueios(data || []);
    } catch (error) {
      console.error('Erro ao carregar bloqueios:', error);

      Alert.alert(
        'Erro',
        'Não foi possível carregar os bloqueios.'
      );
    } finally {
      setCarregandoBloqueios(false);
    }
  }, [hoje]);

  const carregarProfissionais = useCallback(async () => {
    try {
      const { data: registros, error: erroProfissionais } =
        await supabase
          .from('profissionais')
          .select('usuario_id')
          .eq('ativo', true);

      if (erroProfissionais) throw erroProfissionais;

      const ids = (registros || []).map(
        (item) => item.usuario_id
      );

      if (ids.length === 0) {
        setProfissionais([]);
        return;
      }

      const { data: usuarios, error: erroUsuarios } =
        await supabase
          .from('usuarios')
          .select('id, nome')
          .in('id', ids)
          .order('nome');

      if (erroUsuarios) throw erroUsuarios;

      setProfissionais(
        (usuarios || []).map((usuario) => ({
          id: usuario.id,
          nome: usuario.nome,
        }))
      );
    } catch (error) {
      console.error('Erro ao carregar profissionais:', error);

      Alert.alert(
        'Erro',
        'Não foi possível carregar os profissionais ativos.'
      );
    }
  }, []);

  // --------------------------------------------------
  // CARREGAR DIAS DISPONÍVEIS DO PROFISSIONAL
  // --------------------------------------------------

  const carregarDiasDisponiveis = useCallback(async () => {
    if (!profissionalSelecionado || !servicoSelecionado || !localAtendimento) {
      setDiasDisponiveis([]);
      return;
    }

    try {
      setCarregandoDias(true);

      const { data, error } = await supabase.rpc(
        'consultar_dias_disponiveis_profissional',
        {
          p_ano: mesAtual.getFullYear(),
          p_mes: mesAtual.getMonth() + 1,
          p_profissional_id: profissionalSelecionado,
          p_servico_id: servicoSelecionado.id,
          p_local_atendimento: localAtendimento,
        }
      );

      if (error) throw error;

      setDiasDisponiveis(
        (data || []).map((item) => item.data)
      );
    } catch (error) {
      console.error('Erro ao carregar dias disponíveis:', error);

      setDiasDisponiveis([]);

      Alert.alert(
        'Erro',
        'Não foi possível consultar os dias disponíveis.'
      );
    } finally {
      setCarregandoDias(false);
    }
  }, [
    profissionalSelecionado,
    servicoSelecionado,
    localAtendimento,
    mesAtual,
  ]);

  // --------------------------------------------------
  // CARREGAR HORÁRIOS
  // --------------------------------------------------

  const carregarHorarios = useCallback(async (data) => {
    if (!data) return;

    const requisicaoAtual = ++requisicaoHorariosRef.current;

    try {
      setCarregandoHorarios(true);
      setHorarios([]);

      let resultado;
      let error;

      if (modoBloqueio === 'profissional') {
        const resposta = await supabase.rpc(
          'consultar_horarios_disponiveis_profissional',
          {
            p_data: data,
            p_profissional_id: profissionalSelecionado,
            p_servico_id: servicoSelecionado?.id,
            p_local_atendimento: localAtendimento,
          }
        );

        resultado = resposta.data;
        error = resposta.error;
      } else {
        const resposta = await supabase.rpc(
          'consultar_horarios_disponiveis',
          {
            p_data: data,
          }
        );

        resultado = resposta.data;
        error = resposta.error;
      }

      if (requisicaoAtual !== requisicaoHorariosRef.current) return;

      if (error) throw error;

      setHorarios(resultado || []);
    } catch (error) {
      if (requisicaoAtual !== requisicaoHorariosRef.current) return;

      console.error('Erro ao consultar horários:', error);

      Alert.alert(
        'Erro',
        'Não foi possível consultar os horários.'
      );
    } finally {
      if (requisicaoAtual === requisicaoHorariosRef.current) {
        setCarregandoHorarios(false);
      }
    }
  }, [
    modoBloqueio,
    profissionalSelecionado,
    servicoSelecionado,
    localAtendimento,
  ]);

  // --------------------------------------------------
  // CARREGAR AGENDAMENTOS CONFIRMADOS
  // --------------------------------------------------

  const requisicaoAgendamentosRef = useRef(0);

  const carregarAgendamentosConfirmados = useCallback(async () => {
    const requisicaoAtual = ++requisicaoAgendamentosRef.current;

    try {
      setCarregandoAgendamentos(true);

      const { data, error } = await supabase.rpc(
        'listar_agendamentos_admin_v2',
        {
          p_data_inicio: dataInicioMes,
          p_status: 'confirmado',
        }
      );

      if (requisicaoAtual !== requisicaoAgendamentosRef.current) {
        return;
      }

      if (error) throw error;

      setAgendamentosConfirmados(data || []);
    } catch (error) {
      if (requisicaoAtual !== requisicaoAgendamentosRef.current) {
        return;
      }

      console.error('Erro ao carregar agendamentos confirmados:', error);

      Alert.alert(
        'Erro',
        'Não foi possível carregar os agendamentos confirmados.'
      );
    } finally {
      if (requisicaoAtual === requisicaoAgendamentosRef.current) {
        setCarregandoAgendamentos(false);
      }
    }
  }, [dataInicioMes]);

  // --------------------------------------------------
  // ATUALIZAÇÃO AUTOMÁTICA - SUPABASE REALTIME
  // --------------------------------------------------

  useEffect(() => {
    const canal = supabase
      .channel('agenda-admin-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'agendamentos',
        },
        () => {
          carregarAgendamentosConfirmados();

          if (dataSelecionada) {
            carregarHorarios(dataSelecionada);
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bloqueios_horarios',
        },
        () => {
          carregarBloqueios();

          if (dataSelecionada) {
            carregarHorarios(dataSelecionada);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(canal);
    };
  }, [
    carregarAgendamentosConfirmados,
    carregarBloqueios,
    carregarHorarios,
    dataSelecionada,
  ]);

  // --------------------------------------------------
  // CARREGAR SERVIÇOS DO PROFISSIONAL
  // --------------------------------------------------

  const carregarServicosProfissional = useCallback(async () => {
    if (!profissionalSelecionado) {
      setServicosProfissional([]);
      return;
    }

    try {
      setCarregandoServicos(true);

      const { data, error } = await supabase.rpc(
        'listar_servicos_profissional',
        {
          p_profissional_id: profissionalSelecionado,
        }
      );

      if (error) throw error;

      setServicosProfissional(data || []);

      setServicoSelecionado(null);
      setLocalAtendimento(null);
    } catch (error) {
      console.error('Erro ao carregar serviços do profissional:', error);

      Alert.alert(
        'Erro',
        'Não foi possível carregar os serviços deste profissional.'
      );
    } finally {
      setCarregandoServicos(false);
    }
  }, [profissionalSelecionado]);

  // --------------------------------------------------
  // CARREGAMENTO INICIAL
  // --------------------------------------------------

  useEffect(() => {
    carregarBloqueios();
  }, [carregarBloqueios]);

  useEffect(() => {
    carregarProfissionais();
  }, [carregarProfissionais]);

  useEffect(() => {
    if (profissionalSelecionado) {
      carregarServicosProfissional();
    }
  }, [profissionalSelecionado, carregarServicosProfissional]);

  useEffect(() => {
    if (dataSelecionada) {
      carregarHorarios(dataSelecionada);
    }
  }, [dataSelecionada, carregarHorarios]);

  useEffect(() => {
    if (
      modoBloqueio === 'profissional' &&
      profissionalSelecionado &&
      servicoSelecionado &&
      localAtendimento
    ) {
      carregarDiasDisponiveis();
    }
  }, [
    modoBloqueio,
    profissionalSelecionado,
    servicoSelecionado,
    localAtendimento,
    mesAtual,
    carregarDiasDisponiveis,
  ]);

  useEffect(() => {
    carregarAgendamentosConfirmados();
  }, [carregarAgendamentosConfirmados]);

  // --------------------------------------------------
  // CALENDÁRIO
  // --------------------------------------------------

  const primeiroDia = new Date(
    mesAtual.getFullYear(),
    mesAtual.getMonth(),
    1
  );

  const deslocamento = (primeiroDia.getDay() + 6) % 7;

  const quantidadeDias = new Date(
    mesAtual.getFullYear(),
    mesAtual.getMonth() + 1,
    0
  ).getDate();

  const diasCalendario = [
    ...Array(deslocamento).fill(null),
    ...Array.from(
      { length: quantidadeDias },
      (_, i) => i + 1
    ),
  ];

  while (diasCalendario.length % 7 !== 0) {
    diasCalendario.push(null);
  }

  const mudarMes = (quantidade) => {
    // Invalida qualquer consulta de horários ainda em andamento.
    requisicaoHorariosRef.current += 1;

    setMesAtual((atual) => {
      return new Date(
        atual.getFullYear(),
        atual.getMonth() + quantidade,
        1
      );
    });

    setDataSelecionada(null);
    setHorarios([]);
    setCarregandoHorarios(false);
    setMotivoDia('');
  };

  const selecionarDia = (dia) => {
    if (!dia) return;

    const data = formatarData(
      new Date(
        mesAtual.getFullYear(),
        mesAtual.getMonth(),
        dia
      )
    );

    if (
      data < hoje ||
      (
        modoBloqueio === 'profissional'
          ? !diasDisponiveis.includes(data)
          : !ehDiaUtil(data)
      )
    ) {
      return;
    }

    setDataSelecionada(data);
    setMotivoDia('');
  };

  const diaEstaSelecionado = (dia) => {
    if (!dia || !dataSelecionada) return false;

    return formatarData(
      new Date(
        mesAtual.getFullYear(),
        mesAtual.getMonth(),
        dia
      )
    ) === dataSelecionada;
  };

  const diaEstaNoPassado = (dia) => {
    if (!dia) return false;

    return formatarData(
      new Date(
        mesAtual.getFullYear(),
        mesAtual.getMonth(),
        dia
      )
    ) < hoje;
  };

  const diaEhFimDeSemana = (dia) => {
    if (!dia) return false;

    const data = formatarData(
      new Date(
        mesAtual.getFullYear(),
        mesAtual.getMonth(),
        dia
      )
    );

    if (modoBloqueio === 'profissional') {
      return !diasDisponiveis.includes(data);
    }

    const diaSemana = new Date(`${data}T12:00:00`).getDay();
    return diaSemana === 0 || diaSemana === 6;
  };

  const existeBloqueioNaData = (data) => {
    return bloqueios.some((item) => {
      if (item.data !== data) return false;

      if (modoBloqueio === 'profissional') {
        return (
          item.profissional_id === profissionalSelecionado ||
          item.profissional_id === null
        );
      }

      return item.profissional_id === null;
    });
  };

  const existeAgendamentoNaData = (data) => {
    return agendamentosConfirmados.some((item) => {
      if (item.data !== data) return false;

      if (modoBloqueio === 'profissional') {
        return item.profissional_id === profissionalSelecionado;
      }

      return true;
    });
  };

  const buscarAgendamentoDoHorario = (horario) => {
    return agendamentosConfirmados.find((item) => {
      if (item.data !== dataSelecionada) return false;

      if (
        modoBloqueio === 'profissional' &&
        item.profissional_id !== profissionalSelecionado
      ) {
        return false;
      }

      return (
        item.hora_inicio < horario.hora_fim &&
        item.hora_fim > horario.hora_inicio
      );
    });
  };

  // --------------------------------------------------
  // FUNÇÃO GERAL DE BLOQUEIO
  // --------------------------------------------------

  const bloquear = async (dados) => {
    const { error } = await supabase.rpc(
      'bloquear_horario',
      {
        p_data: dados.data,
        p_hora_inicio: dados.horaInicio ?? null,
        p_hora_fim: dados.horaFim ?? null,
        p_motivo: dados.motivo || null,
        p_profissional_id:
          modoBloqueio === 'profissional'
            ? profissionalSelecionado
            : null,
      }
    );

    if (error) throw error;
  };

  // --------------------------------------------------
  // BLOQUEAR DIA INTEIRO
  // --------------------------------------------------

  const bloquearDiaInteiro = () => {
    if (!dataSelecionada) return;

    if (existeBloqueioNaData(dataSelecionada)) {
      Alert.alert(
        'Bloqueio existente',
        'Esta data já possui um bloqueio cadastrado. Consulte a lista de bloqueios antes de realizar outra alteração.'
      );

      return;
    }

    Alert.alert(
      'Bloquear dia inteiro',
      `Deseja bloquear todos os horários de ${formatarDataBR(dataSelecionada)}?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Bloquear dia',
          style: 'destructive',

          onPress: async () => {
            try {
              setProcessando(true);

              await bloquear({
                data: dataSelecionada,
                motivo: motivoDia.trim(),
              });

              Alert.alert(
                'Sucesso',
                'O dia foi bloqueado.'
              );

              await carregarBloqueios();
              await carregarHorarios(dataSelecionada);
            } catch (error) {
              console.error('Erro ao bloquear dia:', error);

              Alert.alert(
                'Não foi possível bloquear',
                error?.message ||
                  'Verifique se já existem agendamentos nesse dia.'
              );
            } finally {
              setProcessando(false);
            }
          },
        },
      ]
    );
  };

  // --------------------------------------------------
  // BLOQUEAR HORÁRIO INDIVIDUAL
  // --------------------------------------------------

  const bloquearHorario = (horario) => {
    Alert.alert(
      'Bloquear horário',
      `Deseja bloquear ${formatarHora(horario.hora_inicio)} às ${formatarHora(horario.hora_fim)}?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Bloquear',
          style: 'destructive',

          onPress: async () => {
            try {
              setProcessando(true);

              await bloquear({
                data: dataSelecionada,
                horaInicio: horario.hora_inicio,
                horaFim: horario.hora_fim,
                motivo: motivoDia.trim(),
              });

              Alert.alert(
                'Sucesso',
                'O horário foi bloqueado.'
              );

              await carregarBloqueios();
              await carregarHorarios(dataSelecionada);
            } catch (error) {
              console.error('Erro ao bloquear horário:', error);

              Alert.alert(
                'Não foi possível bloquear',
                error?.message ||
                  'Esse horário pode possuir um agendamento ativo.'
              );
            } finally {
              setProcessando(false);
            }
          },
        },
      ]
    );
  };

  // --------------------------------------------------
  // BLOQUEAR PERÍODO
  // --------------------------------------------------

  const bloquearPeriodo = () => {
    const inicio = converterDataBR(dataInicio.trim());
    const fim = converterDataBR(dataFim.trim());

    if (!inicio || !fim) {
      Alert.alert(
        'Datas inválidas',
        'Informe as datas no formato DD/MM/AAAA.'
      );

      return;
    }

    if (inicio < hoje || fim < hoje) {
      Alert.alert(
        'Atenção',
        'Não é possível bloquear datas passadas.'
      );

      return;
    }

    if (fim < inicio) {
      Alert.alert(
        'Período inválido',
        'A data final deve ser igual ou posterior à data inicial.'
      );

      return;
    }

    const datas = [];

    const dataInicial = new Date(`${inicio}T12:00:00`);
    const dataFinal = new Date(`${fim}T12:00:00`);

    for (
      let atual = new Date(dataInicial);
      atual <= dataFinal;
      atual.setDate(atual.getDate() + 1)
    ) {
      const data = formatarData(atual);

      if (ehDiaUtil(data)) {
        datas.push(data);
      }
    }

    if (datas.length === 0) {
      Alert.alert(
        'Período sem dias úteis',
        'O intervalo informado não contém dias de atendimento.'
      );

      return;
    }

    const datasJaBloqueadas = datas.filter((data) =>
      existeBloqueioNaData(data)
    );

    if (datasJaBloqueadas.length > 0) {
      Alert.alert(
        'Período com bloqueios existentes',
        `Já existem bloqueios em: ${datasJaBloqueadas.map(formatarDataBR).join(', ')}. Remova esses bloqueios antes de continuar.`
      );

      return;
    }

    Alert.alert(
      'Confirmar bloqueio do período',
      `Serão bloqueados ${datas.length} dias úteis, de ${formatarDataBR(inicio)} até ${formatarDataBR(fim)}.\n\nDeseja continuar?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Confirmar',
          style: 'destructive',

          onPress: async () => {
            try {
              setProcessando(true);

              const { data: quantidadeCriada, error } =
                await supabase.rpc('bloquear_periodo', {
                  p_data_inicio: inicio,
                  p_data_fim: fim,
                  p_motivo: motivoPeriodo.trim(),
                });

              if (error) throw error;

              Alert.alert(
                'Período bloqueado',
                `${quantidadeCriada} dias úteis foram bloqueados com sucesso.`
              );

              setDataInicio('');
              setDataFim('');
              setMotivoPeriodo('');

              await carregarBloqueios();

              if (dataSelecionada) {
                await carregarHorarios(dataSelecionada);
              }
            } catch (error) {
              console.error('Erro ao bloquear período:', error);

              Alert.alert(
                'Bloqueio não realizado',
                error?.message ||
                  'Não foi possível concluir o bloqueio do período. Nenhum bloqueio parcial foi mantido.'
              );

              await carregarBloqueios();

              if (dataSelecionada) {
                await carregarHorarios(dataSelecionada);
              }
            } finally {
              setProcessando(false);
            }
          },
        },
      ]
    );
  };

  // --------------------------------------------------
  // SELECIONAR DIAS DA SEMANA
  // --------------------------------------------------

  const alternarDiaSemana = (dia) => {
    setDiasSemanaSelecionados((atuais) =>
      atuais.includes(dia)
        ? atuais.filter((item) => item !== dia)
        : [...atuais, dia].sort((a, b) => a - b)
    );
  };

  const formatarDataDigitada = (texto) => {
    const numeros = texto.replace(/\D/g, '').slice(0, 8);

    if (numeros.length <= 2) return numeros;
    if (numeros.length <= 4) {
      return `${numeros.slice(0, 2)}/${numeros.slice(2)}`;
    }

    return `${numeros.slice(0, 2)}/${numeros.slice(2, 4)}/${numeros.slice(4)}`;
  };

  // --------------------------------------------------
  // BLOQUEAR DIAS DA SEMANA
  // --------------------------------------------------

  const bloquearDiasSemana = () => {
    const inicio = converterDataBR(dataInicio.trim());
    const fim = converterDataBR(dataFim.trim());

    if (!inicio || !fim) {
      Alert.alert(
        'Datas inválidas',
        'Informe as datas no formato DD/MM/AAAA.'
      );
      return;
    }

    if (inicio < hoje || fim < hoje) {
      Alert.alert(
        'Atenção',
        'Não é possível bloquear datas passadas.'
      );
      return;
    }

    if (fim < inicio) {
      Alert.alert(
        'Período inválido',
        'A data final deve ser igual ou posterior à inicial.'
      );
      return;
    }

    if (diasSemanaSelecionados.length === 0) {
      Alert.alert(
        'Dias não selecionados',
        'Selecione pelo menos um dia da semana.'
      );
      return;
    }

    const datas = [];
    const atual = new Date(`${inicio}T12:00:00`);
    const dataFinal = new Date(`${fim}T12:00:00`);

    while (atual <= dataFinal) {
      const diaSemana = atual.getDay();
      const diaISO = diaSemana === 0 ? 7 : diaSemana;

      if (diasSemanaSelecionados.includes(diaISO)) {
        datas.push(formatarData(atual));
      }

      atual.setDate(atual.getDate() + 1);
    }

    if (datas.length === 0) {
      Alert.alert(
        'Nenhuma data encontrada',
        'Não existem datas correspondentes aos dias selecionados nesse período.'
      );
      return;
    }

    const datasJaBloqueadas = datas.filter((data) =>
      bloqueios.some(
        (item) => item.data === data && item.profissional_id === null
      )
    );

    if (datasJaBloqueadas.length > 0) {
      Alert.alert(
        'Bloqueios existentes',
        `Já existem bloqueios globais em: ${datasJaBloqueadas.map(formatarDataBR).join(', ')}. Remova-os antes de continuar.`
      );
      return;
    }

    Alert.alert(
      'Confirmar bloqueio',
      `Será bloqueada ${datas.length} ${datas.length === 1 ? 'data' : 'datas'} em toda a clínica. Deseja continuar?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          style: 'destructive',
          onPress: async () => {
            try {
              setProcessando(true);

              const { data: quantidadeCriada, error } = await supabase.rpc(
                'bloquear_dias_semana',
                {
                  p_data_inicio: inicio,
                  p_data_fim: fim,
                  p_dias_semana: diasSemanaSelecionados,
                  p_motivo: motivoPeriodo.trim() || null,
                }
              );

              if (error) throw error;

              Alert.alert(
                'Sucesso',
                `${quantidadeCriada} ${quantidadeCriada === 1 ? 'data foi bloqueada' : 'datas foram bloqueadas'} em toda a clínica.`
              );

              setDataInicio('');
              setDataFim('');
              setMotivoPeriodo('');
              setDiasSemanaSelecionados([]);

              await carregarBloqueios();
            } catch (error) {
              console.error('Erro ao bloquear dias da semana:', error);

              Alert.alert(
                'Erro',
                error?.message || 'Não foi possível concluir os bloqueios.'
              );

              await carregarBloqueios();
            } finally {
              setProcessando(false);
            }
          },
        },
      ]
    );
  };

  // --------------------------------------------------
  // REMOVER BLOQUEIO
  // --------------------------------------------------

  const removerBloqueio = (bloqueio) => {
    Alert.alert(
      'Remover bloqueio',
      `Deseja liberar ${formatarDataBR(bloqueio.data)}${
        bloqueio.hora_inicio
          ? `, das ${formatarHora(bloqueio.hora_inicio)} às ${formatarHora(bloqueio.hora_fim)}`
          : ' (dia inteiro)'
      }?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Remover bloqueio',
          style: 'destructive',

          onPress: async () => {
            try {
              setProcessando(true);

              const { error } = await supabase.rpc(
                'desbloquear_horario',
                {
                  p_bloqueio_id: bloqueio.id,
                }
              );

              if (error) throw error;

              Alert.alert(
                'Sucesso',
                'O bloqueio foi removido.'
              );

              await carregarBloqueios();

              if (dataSelecionada === bloqueio.data) {
                await carregarHorarios(bloqueio.data);
              }
            } catch (error) {
              console.error('Erro ao remover bloqueio:', error);

              Alert.alert(
                'Erro',
                error?.message ||
                  'Não foi possível remover o bloqueio.'
              );
            } finally {
              setProcessando(false);
            }
          },
        },
      ]
    );
  };

  // --------------------------------------------------
  // TELA DE BLOQUEIOS CADASTRADOS
  // --------------------------------------------------

  if (telaBloqueios) {
    return (
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          style={styles.botaoVoltar}
          onPress={() => setTelaBloqueios(false)}
        >
          <Ionicons
            name="arrow-back"
            size={20}
            color="#27836F"
          />

          <Text style={styles.textoVoltar}>
            Voltar para agenda
          </Text>
        </Pressable>

        <Text style={styles.titulo}>
          Dias e horários bloqueados
        </Text>

        <Text style={styles.subtitulo}>
          Consulte os bloqueios cadastrados e libere horários quando necessário.
        </Text>

        {carregandoBloqueios ? (
          <ActivityIndicator
            color="#27836F"
            size="large"
          />
        ) : bloqueios.length === 0 ? (
          <View style={styles.avisoVazio}>
            <Ionicons
              name="calendar-outline"
              size={30}
              color="#27836F"
            />

            <Text style={styles.textoVazio}>
              Não existem bloqueios futuros cadastrados.
            </Text>
          </View>
        ) : (
          <View style={styles.listaBloqueios}>
            {bloqueios.map((bloqueio) => (
              <View
                key={bloqueio.id}
                style={styles.cardBloqueio}
              >
                <View style={styles.cardBloqueioTexto}>
                  <Text style={styles.dataBloqueio}>
                    {formatarDataBR(bloqueio.data)}
                  </Text>

                  <Text style={styles.horaBloqueio}>
                    {bloqueio.hora_inicio
                      ? `${formatarHora(bloqueio.hora_inicio)} às ${formatarHora(bloqueio.hora_fim)}`
                      : 'Dia inteiro'}
                  </Text>

                  <Text style={styles.motivoBloqueio}>
                    {bloqueio.profissional_nome
                      ? `Profissional: ${bloqueio.profissional_nome}`
                      : 'Abrangência: Toda a clínica'}
                  </Text>

                  {bloqueio.motivo ? (
                    <Text style={styles.motivoBloqueio}>
                      Motivo: {bloqueio.motivo}
                    </Text>
                  ) : null}
                </View>

                <Pressable
                  style={styles.botaoRemover}
                  onPress={() => removerBloqueio(bloqueio)}
                  disabled={processando}
                >
                  <Ionicons
                    name="trash-outline"
                    size={19}
                    color="#B83232"
                  />
                </Pressable>
              </View>
            ))}
          </View>
        )}

        <Pressable
          style={styles.botaoAtualizar}
          onPress={carregarBloqueios}
          disabled={carregandoBloqueios || processando}
        >
          <Ionicons
            name="refresh-outline"
            size={18}
            color="#27836F"
          />

          <Text style={styles.textoBotaoAtualizar}>
            Atualizar lista
          </Text>
        </Pressable>
      </ScrollView>
    );
  }

  // --------------------------------------------------
  // MENU DE ESCOLHA DO TIPO DE BLOQUEIO
  // --------------------------------------------------

  if (!modoBloqueio) {
    return (
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          style={styles.botaoVoltar}
          onPress={onVoltar}
        >
          <Ionicons name="arrow-back" size={20} color="#27836F" />
          <Text style={styles.textoVoltar}>Voltar ao painel</Text>
        </Pressable>

        <Text style={styles.titulo}>Agenda administrativa</Text>

        <Text style={styles.subtitulo}>
          Escolha como deseja realizar os bloqueios da agenda.
        </Text>

        <Pressable
          style={styles.opcaoMenuBloqueio}
          onPress={() => setModoBloqueio('profissional')}
        >
          <Ionicons name="person-outline" size={25} color="#27836F" />

          <View style={styles.conteudoOpcaoMenu}>
            <Text style={styles.tituloOpcaoMenu}>
              Profissional específico
            </Text>
            <Text style={styles.descricaoOpcaoMenu}>
              Consulte a agenda individual e bloqueie dias ou horários de um profissional.
            </Text>
          </View>

          <Ionicons name="chevron-forward" size={20} color="#27836F" />
        </Pressable>

        <Pressable
  style={[styles.opcaoMenuBloqueio, { marginBottom: 12 }]}
  onPress={() => setModoBloqueio('semana')}
>
          <Ionicons name="calendar-outline" size={25} color="#27836F" />

          <View style={styles.conteudoOpcaoMenu}>
            <Text style={styles.tituloOpcaoMenu}>
              Bloquear dias da semana
            </Text>
            <Text style={styles.descricaoOpcaoMenu}>
              Escolha um período e os dias da semana em que toda a clínica ficará bloqueada.
            </Text>
          </View>

          <Ionicons name="chevron-forward" size={20} color="#27836F" />
        </Pressable>

        <Pressable
          style={styles.botaoVerBloqueios}
          onPress={() => setTelaBloqueios(true)}
        >
          <Ionicons name="lock-closed-outline" size={20} color="#27836F" />
          <Text style={styles.textoBotaoVerBloqueios}>
            Ver dias e horários bloqueados
          </Text>
          <Ionicons name="chevron-forward" size={19} color="#27836F" />
        </Pressable>
      </ScrollView>
    );
  }

  // --------------------------------------------------
  // SELEÇÃO DO PROFISSIONAL
  // --------------------------------------------------

  if (modoBloqueio === 'profissional' && !profissionalSelecionado) {
    return (
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          style={styles.botaoVoltar}
          onPress={() => setModoBloqueio(null)}
        >
          <Ionicons name="arrow-back" size={20} color="#27836F" />
          <Text style={styles.textoVoltar}>Voltar</Text>
        </Pressable>

        <Text style={styles.titulo}>Escolher profissional</Text>
        <Text style={styles.subtitulo}>
          Selecione o profissional cuja agenda deseja bloquear.
        </Text>

        {profissionais.map((profissional) => (
          <Pressable
            key={profissional.id}
            style={styles.opcaoMenuBloqueio}
            onPress={() => setProfissionalSelecionado(profissional.id)}
          >
            <Ionicons name="person-outline" size={23} color="#27836F" />

            <View style={styles.conteudoOpcaoMenu}>
              <Text style={styles.tituloOpcaoMenu}>
                {profissional.nome}
              </Text>
            </View>

            <Ionicons name="chevron-forward" size={20} color="#27836F" />
          </Pressable>
        ))}

        {profissionais.length === 0 && (
          <Text style={styles.subtitulo}>
            Nenhum profissional encontrado.
          </Text>
        )}
      </ScrollView>
    );
  }

  if (
    modoBloqueio === 'profissional' &&
    profissionalSelecionado &&
    !servicoSelecionado
  ) {
    return (
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Pressable
          style={styles.botaoVoltar}
          onPress={() => {
            setProfissionalSelecionado(null);
            setServicoSelecionado(null);
            setLocalAtendimento(null);
            setServicosProfissional([]);
            setDiasDisponiveis([]);
            setDataSelecionada(null);
            setHorarios([]);
          }}
        >
          <Ionicons name="arrow-back" size={20} color="#27836F" />
          <Text style={styles.textoVoltar}>Trocar profissional</Text>
        </Pressable>

        <Text style={{ fontSize: 22, fontWeight: 'bold', marginBottom: 8 }}>
          Escolher serviço
        </Text>

        <Text style={{ marginBottom: 20 }}>
          Selecione o serviço que deseja bloquear na agenda.
        </Text>

        {carregandoServicos ? (
          <ActivityIndicator size="large" />
        ) : servicosProfissional.length === 0 ? (
          <Text>Este profissional não possui serviços disponíveis.</Text>
        ) : (
          servicosProfissional.map((servico) => (
            <TouchableOpacity
              key={servico.id}
              onPress={() => {
                setServicoSelecionado(servico);

                const locais = servico.locais_atendimento || [];

                if (locais.length === 1) {
                  setLocalAtendimento(locais[0]);
                }
              }}
              style={{
                padding: 18,
                marginBottom: 12,
                backgroundColor: '#fff',
                borderRadius: 10,
                borderWidth: 1,
                borderColor: '#ddd',
              }}
            >
              <Text style={{ fontSize: 16, fontWeight: '600' }}>
                {servico.nome}
              </Text>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    );
  }

  if (
    modoBloqueio === 'profissional' &&
    servicoSelecionado &&
    !localAtendimento
  ) {
    const locais = servicoSelecionado.locais_atendimento || [];

    return (
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Pressable
          style={styles.botaoVoltar}
          onPress={() => {
            setLocalAtendimento(null);
            setServicoSelecionado(null);
            setDataSelecionada(null);
            setHorarios([]);
            setDiasDisponiveis([]);
          }}
        >
          <Ionicons name="arrow-back" size={20} color="#27836F" />
          <Text style={styles.textoVoltar}>Trocar serviço</Text>
        </Pressable>

        <Text style={{ fontSize: 22, fontWeight: 'bold', marginBottom: 8 }}>
          Local de atendimento
        </Text>

        <Text style={{ marginBottom: 20 }}>
          Escolha onde deseja bloquear os horários de {servicoSelecionado.nome}.
        </Text>

        {locais.map((local) => (
          <TouchableOpacity
            key={local}
            onPress={() => setLocalAtendimento(local)}
            style={{
              padding: 18,
              marginBottom: 12,
              backgroundColor: '#fff',
              borderRadius: 10,
              borderWidth: 1,
              borderColor: '#ddd',
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: '600' }}>
              {local === 'clinica' ? 'Clínica' : 'Domicílio'}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  }

  // --------------------------------------------------
  // TELA DE BLOQUEIO DOS DIAS DA SEMANA
  // --------------------------------------------------

  if (modoBloqueio === 'semana') {
    return (
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          style={styles.botaoVoltar}
          onPress={() => {
            setModoBloqueio(null);
            setDiasSemanaSelecionados([]);
          }}
        >
          <Ionicons name="arrow-back" size={20} color="#27836F" />
          <Text style={styles.textoVoltar}>Voltar</Text>
        </Pressable>

        <Text style={styles.titulo}>
          Bloquear dias da semana
        </Text>

        <Text style={styles.subtitulo}>
          Escolha o período e os dias em que toda a clínica ficará bloqueada.
        </Text>

        <Text style={styles.rotuloCampo}>Data inicial</Text>
        <TextInput
          style={styles.campoData}
          placeholder="DD/MM/AAAA"
          value={dataInicio}
          onChangeText={(texto) => setDataInicio(formatarDataDigitada(texto))}
          keyboardType="numeric"
        />

        <Text style={styles.rotuloCampo}>Data final</Text>
        <TextInput
          style={styles.campoData}
          placeholder="DD/MM/AAAA"
          value={dataFim}
          onChangeText={(texto) => setDataFim(formatarDataDigitada(texto))}
          keyboardType="numeric"
        />

        <Text style={styles.rotuloCampo}>
          Selecione os dias da semana
        </Text>

        {[
          { id: 1, nome: 'Segunda-feira' },
          { id: 2, nome: 'Terça-feira' },
          { id: 3, nome: 'Quarta-feira' },
          { id: 4, nome: 'Quinta-feira' },
          { id: 5, nome: 'Sexta-feira' },
          { id: 6, nome: 'Sábado' },
        ].map((dia) => (
          <Pressable
            key={dia.id}
            onPress={() => alternarDiaSemana(dia.id)}
            style={styles.opcaoMenuBloqueio}
          >
            <Ionicons
              name={
                diasSemanaSelecionados.includes(dia.id)
                  ? 'checkbox'
                  : 'square-outline'
              }
              size={23}
              color="#27836F"
            />

            <Text style={styles.tituloOpcaoMenu}>
              {dia.nome}
            </Text>
          </Pressable>
        ))}

        <Text style={styles.rotuloCampo}>
          Motivo do bloqueio (opcional)
        </Text>

        <TextInput
          style={styles.campoMotivo}
          placeholder="Informe o motivo"
          value={motivoPeriodo}
          onChangeText={setMotivoPeriodo}
        />

        <Pressable
          style={styles.botaoAtualizar}
          onPress={bloquearDiasSemana}
          disabled={processando}
        >
          {processando ? (
            <ActivityIndicator color="#27836F" />
          ) : (
            <Text style={styles.textoBotaoAtualizar}>
              Bloquear dias selecionados
            </Text>
          )}
        </Pressable>
      </ScrollView>
    );
  }

  // --------------------------------------------------
  // TELA PRINCIPAL DA AGENDA
  // --------------------------------------------------

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <Pressable
        style={styles.botaoVoltar}
        onPress={() => {
          if (modoBloqueio === 'profissional') {
            setLocalAtendimento(null);
            setDataSelecionada(null);
            setHorarios([]);
            setDiasDisponiveis([]);
          } else {
            setModoBloqueio(null);
            setDataSelecionada(null);
            setHorarios([]);
          }
        }}
      >
        <Ionicons
          name="arrow-back"
          size={20}
          color="#27836F"
        />

        <Text style={styles.textoVoltar}>
          {modoBloqueio === 'profissional'
            ? 'Voltar ao local de atendimento'
            : 'Voltar ao painel'}
        </Text>
      </Pressable>

      <Text style={styles.titulo}>
        Agenda administrativa
      </Text>

      <Text style={styles.subtitulo}>
        Consulte a disponibilidade e gerencie os bloqueios da clínica.
      </Text>

      <Pressable
        style={styles.botaoVerBloqueios}
        onPress={() => setTelaBloqueios(true)}
      >
        <Ionicons
          name="lock-closed-outline"
          size={20}
          color="#27836F"
        />

        <Text style={styles.textoBotaoVerBloqueios}>
          Ver dias e horários bloqueados
        </Text>

        <Ionicons
          name="chevron-forward"
          size={19}
          color="#27836F"
        />
      </Pressable>

      {/* CALENDÁRIO */}

      <View style={styles.calendario}>
        <View style={styles.cabecalhoMes}>
          <Pressable
            onPress={() => mudarMes(-1)}
            disabled={
              mesAtual.getFullYear() === new Date().getFullYear() &&
              mesAtual.getMonth() === new Date().getMonth()
            }
            style={styles.botaoMes}
          >
            <Ionicons
              name="chevron-back"
              size={22}
              color="#27836F"
            />
          </Pressable>

          <Text style={styles.nomeMes}>
            {nomesMeses[mesAtual.getMonth()]} {mesAtual.getFullYear()}
          </Text>

          <Pressable
            onPress={() => mudarMes(1)}
            style={styles.botaoMes}
          >
            <Ionicons
              name="chevron-forward"
              size={22}
              color="#27836F"
            />
          </Pressable>
        </View>

        <View style={styles.grade}>
          {diasSemana.map((dia) => (
            <View
              key={dia}
              style={styles.celulaSemana}
            >
              <Text style={styles.textoSemana}>
                {dia}
              </Text>
            </View>
          ))}

          {diasCalendario.map((dia, indice) => {
            const data = dia
              ? formatarData(
                  new Date(
                    mesAtual.getFullYear(),
                    mesAtual.getMonth(),
                    dia
                  )
                )
              : null;

            const selecionado = diaEstaSelecionado(dia);
            const passado = diaEstaNoPassado(dia);
            const fimDeSemana = diaEhFimDeSemana(dia);

            const bloqueado = data
              ? existeBloqueioNaData(data)
              : false;

            const possuiAgendamento = data
              ? existeAgendamentoNaData(data)
              : false;

            const desabilitado =
              !dia ||
              passado ||
              fimDeSemana ||
              carregandoDias;

            return (
              <View
                key={indice}
                style={styles.celulaDia}
              >
                <Pressable
                  disabled={desabilitado}
                  onPress={() => selecionarDia(dia)}
                  style={[
                    styles.botaoDia,
                    bloqueado && styles.diaBloqueado,
                    possuiAgendamento && styles.diaComAgendamento,
                    selecionado && styles.diaSelecionado,
                    desabilitado && styles.diaDesabilitado,
                  ]}
                >
                  {dia ? (
                    <Text
                      style={[
                        styles.textoDia,
                        bloqueado && styles.textoDiaBloqueado,
                        possuiAgendamento && styles.textoDiaComAgendamento,
                        selecionado && styles.textoDiaSelecionado,
                        desabilitado && styles.textoDiaDesabilitado,
                      ]}
                    >
                      {dia}
                    </Text>
                  ) : null}
                </Pressable>
              </View>
            );
          })}
        </View>

        <View style={styles.legenda}>
          <View style={styles.itemLegenda}>
            <View style={styles.indicadorSelecionado} />

            <Text style={styles.textoLegenda}>
              Selecionado
            </Text>
          </View>

          <View style={styles.itemLegenda}>
            <View style={styles.indicadorBloqueado} />

            <Text style={styles.textoLegenda}>
              Possui bloqueio
            </Text>
          </View>

          <View style={styles.itemLegenda}>
            <View style={styles.indicadorAgendamento} />

            <Text style={styles.textoLegenda}>
              Agendamento confirmado
            </Text>
          </View>
        </View>

        {carregandoAgendamentos ? (
          <ActivityIndicator
            color="#27836F"
            size="small"
            style={{ marginTop: 12 }}
          />
        ) : null}
      </View>

      {/* HORÁRIOS DO DIA SELECIONADO */}

      {dataSelecionada ? (
        <View style={styles.areaHorarios}>
          <Text style={styles.tituloSecao}>
            Horários de {formatarDataBR(dataSelecionada)}
          </Text>

          <Text style={styles.ajuda}>
            Consulte os agendamentos e a disponibilidade dos horários desta data.
          </Text>

          <View style={{ marginBottom: 16 }}>
            <Text style={styles.rotuloCampo}>
              Abrangência do bloqueio
            </Text>

            {modoBloqueio === 'profissional' ? (
              <>
                <Text style={styles.textoOpcaoEscopoSelecionada}>
                  Profissional: {
                    profissionais.find(
                      (item) => item.id === profissionalSelecionado
                    )?.nome || 'Não selecionado'
                  }
                </Text>

                <Text style={styles.textoOpcaoEscopo}>
                  Serviço: {servicoSelecionado?.nome || 'Não selecionado'}
                </Text>

                <Text style={styles.textoOpcaoEscopo}>
                  Local: {localAtendimento === 'clinica' ? 'Clínica' : 'Domicílio'}
                </Text>
              </>
            ) : (
              <Text style={styles.textoOpcaoEscopoSelecionada}>
                Toda a clínica
              </Text>
            )}
          </View>

          <Text style={styles.rotuloCampo}>
            Motivo do bloqueio (opcional)
          </Text>

          <TextInput
            style={styles.campoMotivo}
            value={motivoDia}
            onChangeText={setMotivoDia}
            placeholder="Ex.: Indisponibilidade do profissional"
            placeholderTextColor="#94A3A0"
          />

          <Pressable
            style={[
              styles.botaoDiaInteiro,
              processando && styles.botaoDesabilitado,
            ]}
            onPress={bloquearDiaInteiro}
            disabled={processando}
          >
            <Ionicons
              name="lock-closed-outline"
              size={19}
              color="#FFFFFF"
            />

            <Text style={styles.textoBotaoPeriodo}>
              Bloquear dia inteiro
            </Text>
          </Pressable>

          {carregandoHorarios ? (
            <ActivityIndicator
              color="#27836F"
              size="large"
              style={{ marginTop: 20 }}
            />
          ) : horarios.length === 0 ? (
            <Text style={styles.textoVazio}>
              Não há horários para esta data.
            </Text>
          ) : (
            <View style={styles.listaHorarios}>
              {horarios.map((horario, indice) => {
                const agendamento = buscarAgendamentoDoHorario(horario);

                return (
                  <View
                    key={`${horario.hora_inicio}-${indice}`}
                    style={[
                      styles.itemHorario,
                      !horario.disponivel && styles.horarioIndisponivel,
                      agendamento && styles.horarioConfirmado,
                    ]}
                  >
                    <View style={styles.textoHorarioArea}>
                      <Text style={styles.textoHorario}>
                        {formatarHora(horario.hora_inicio)}
                        {' às '}
                        {formatarHora(horario.hora_fim)}
                      </Text>

                      <Text
                        style={[
                          styles.statusHorario,
                          !horario.disponivel && styles.statusIndisponivel,
                          agendamento && styles.statusConfirmado,
                        ]}
                      >
                        {agendamento
                          ? 'Agendamento confirmado'
                          : horario.disponivel
                            ? 'Disponível'
                            : 'Ocupado ou bloqueado'}
                      </Text>

                      {agendamento ? (
                        <View style={styles.detalhesAgendamento}>
                          <Text style={styles.textoDetalheAgendamento}>
                            Serviço: {agendamento.servico_nome}
                          </Text>

                          <Text style={styles.textoDetalheAgendamento}>
                            Responsável: {agendamento.responsavel_nome}
                          </Text>
                        </View>
                      ) : null}
                    </View>

                    {horario.disponivel && !agendamento ? (
                      <Pressable
                        style={styles.botaoBloquearHorario}
                        onPress={() => bloquearHorario(horario)}
                        disabled={processando}
                      >
                        <Ionicons
                          name="lock-closed-outline"
                          size={17}
                          color="#B83232"
                        />

                        <Text style={styles.textoBloquearHorario}>
                          Bloquear
                        </Text>
                      </Pressable>
                    ) : null}
                  </View>
                );
              })}
            </View>
          )}
        </View>
      ) : (
        <View style={styles.avisoSelecao}>
          <Ionicons
            name="calendar-outline"
            size={25}
            color="#27836F"
          />

          <Text style={styles.textoAviso}>
            {modoBloqueio === 'profissional'
              ? 'Selecione um dia disponível no calendário.'
              : 'Selecione um dia útil no calendário.'}
          </Text>
        </View>
      )}

      {/* BLOQUEIO DE PERÍODO */}

      {modoBloqueio !== 'profissional' ? (
        <View style={styles.cardPeriodo}>
          <Text style={styles.tituloSecao}>
            Bloquear período
          </Text>

          <Text style={styles.ajuda}>
            Informe o intervalo de datas. Serão considerados apenas os dias úteis.
          </Text>

          <View style={styles.linhaDatas}>
            <View style={styles.campoDataArea}>
              <Text style={styles.rotuloCampo}>
                Data inicial
              </Text>

              <TextInput
                style={styles.campoData}
                value={dataInicio}
                onChangeText={(valor) =>
                  setDataInicio(mascararDataBR(valor))
                }
                placeholder="DD/MM/AAAA"
                keyboardType="numeric"
                maxLength={10}
              />
            </View>

            <View style={styles.campoDataArea}>
              <Text style={styles.rotuloCampo}>
                Data final
              </Text>

              <TextInput
                style={styles.campoData}
                value={dataFim}
                onChangeText={(valor) =>
                  setDataFim(mascararDataBR(valor))
                }
                placeholder="DD/MM/AAAA"
                keyboardType="numeric"
                maxLength={10}
              />
            </View>
          </View>

          <Text style={styles.rotuloCampo}>
            Motivo (opcional)
          </Text>

          <TextInput
            style={styles.campoMotivo}
            value={motivoPeriodo}
            onChangeText={setMotivoPeriodo}
            placeholder="Ex.: Recesso da clínica"
            placeholderTextColor="#94A3A0"
          />

          <Pressable
            style={[
              styles.botaoPeriodo,
              processando && styles.botaoDesabilitado,
            ]}
            onPress={bloquearPeriodo}
            disabled={processando}
          >
            <Ionicons
              name="calendar-outline"
              size={19}
              color="#FFFFFF"
            />

            <Text style={styles.textoBotaoPeriodo}>
              Bloquear período
            </Text>
          </Pressable>
        </View>
      ) : null}

      {processando ? (
        <View style={styles.avisoProcessando}>
          <ActivityIndicator color="#27836F" />

          <Text style={styles.textoProcessando}>
            Processando alteração...
          </Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

// --------------------------------------------------
// ESTILOS
// --------------------------------------------------

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },

  container: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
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
    marginBottom: 18,
    lineHeight: 21,
  },

  botaoVerBloqueios: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 10,
  padding: 15,
  backgroundColor: '#EAF5F0',
  borderRadius: 11,
  marginBottom: 28,
},

  textoBotaoVerBloqueios: {
    flex: 1,
    color: '#244B43',
    fontSize: 13,
    fontWeight: '700',
  },

  calendario: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E3ECE8',
  },

  cabecalhoMes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },

  botaoMes: {
    padding: 8,
  },

  nomeMes: {
    fontSize: 17,
    fontWeight: '700',
    color: '#244B43',
  },

  grade: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },

  celulaSemana: {
    width: '14.2857%',
    alignItems: 'center',
    paddingBottom: 12,
  },

  textoSemana: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },

  celulaDia: {
    width: '14.2857%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  botaoDia: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  diaSelecionado: {
    backgroundColor: '#27836F',
  },

  diaBloqueado: {
    backgroundColor: '#FCE8E8',
  },

  diaComAgendamento: {
    backgroundColor: '#DCEFEB',
    borderWidth: 1,
    borderColor: '#8FC8BD',
  },

  diaDesabilitado: {
    backgroundColor: '#F5F7F6',
  },

  textoDia: {
    fontSize: 14,
    color: '#263B36',
    fontWeight: '500',
  },

  textoDiaSelecionado: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  textoDiaBloqueado: {
    color: '#B83232',
    fontWeight: '700',
  },

  textoDiaComAgendamento: {
    color: '#286C70',
    fontWeight: '700',
  },

  textoDiaDesabilitado: {
    color: '#C2CBC7',
  },

  legenda: {
    flexDirection: 'row',
    gap: 18,
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#F0F3F2',
    flexWrap: 'wrap',
  },

  itemLegenda: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  indicadorSelecionado: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#27836F',
  },

  indicadorBloqueado: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#B83232',
  },

  indicadorAgendamento: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#8FC8BD',
  },

  textoLegenda: {
    fontSize: 11,
    color: '#64748B',
  },

  areaHorarios: {
    marginTop: 24,
  },

  listaHorarios: {
    gap: 9,
    marginTop: 14,
  },

  itemHorario: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#EAF5F0',
    borderRadius: 10,
    padding: 13,
    borderWidth: 1,
    borderColor: '#D5EAE0',
  },

  horarioIndisponivel: {
    backgroundColor: '#F4F5F5',
    borderColor: '#E5E9E7',
  },

  horarioConfirmado: {
    backgroundColor: '#E0F0F1',
    borderColor: '#A5D1D0',
  },

  textoHorarioArea: {
    flex: 1,
  },

  textoHorario: {
    fontSize: 14,
    fontWeight: '700',
    color: '#244B43',
  },

  statusHorario: {
    fontSize: 11,
    color: '#237A4B',
    marginTop: 4,
  },

  statusIndisponivel: {
    color: '#94A3A0',
  },

  statusConfirmado: {
    color: '#286C70',
    fontWeight: '700',
  },

  detalhesAgendamento: {
    marginTop: 7,
    gap: 3,
  },

  textoDetalheAgendamento: {
    fontSize: 11,
    color: '#426B6A',
  },

  botaoBloquearHorario: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    padding: 8,
  },

  textoBloquearHorario: {
    color: '#B83232',
    fontSize: 12,
    fontWeight: '700',
  },

  cardPeriodo: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E3ECE8',
    padding: 16,
    marginTop: 22,
  },

  tituloSecao: {
    fontSize: 18,
    fontWeight: '700',
    color: '#244B43',
    marginBottom: 8,
  },

  ajuda: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 19,
    marginBottom: 12,
  },

  linhaDatas: {
    flexDirection: 'row',
    gap: 10,
  },

  campoDataArea: {
    flex: 1,
  },

  rotuloCampo: {
    fontSize: 13,
    fontWeight: '700',
    color: '#244B43',
    marginBottom: 7,
    marginTop: 12,
  },

  campoData: {
    borderWidth: 1,
    borderColor: '#DCE7E2',
    borderRadius: 9,
    padding: 11,
    color: '#263B36',
    fontSize: 13,
  },

  campoMotivo: {
    borderWidth: 1,
    borderColor: '#DCE7E2',
    borderRadius: 9,
    padding: 12,
    color: '#263B36',
    fontSize: 13,
  },

  botaoPeriodo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#B83232',
    borderRadius: 10,
    padding: 14,
    marginTop: 16,
  },

  opcoesEscopo: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },

  opcaoEscopo: {
    flex: 1,
    padding: 12,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#DCE7E2',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },

  opcaoEscopoSelecionada: {
    backgroundColor: '#EAF5F0',
    borderColor: '#27836F',
  },

  textoOpcaoEscopo: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
    textAlign: 'center',
  },

  textoOpcaoEscopoSelecionada: {
    color: '#27836F',
    fontWeight: '700',
  },

  listaProfissionais: {
    gap: 8,
    marginTop: 10,
  },

  opcaoProfissional: {
    padding: 12,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#DCE7E2',
    backgroundColor: '#FFFFFF',
  },

  opcaoProfissionalSelecionada: {
    backgroundColor: '#EAF5F0',
    borderColor: '#27836F',
  },

  textoOpcaoProfissional: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '600',
  },

  textoOpcaoProfissionalSelecionada: {
    color: '#27836F',
    fontWeight: '700',
  },

  botaoDiaInteiro: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#B83232',
    borderRadius: 10,
    padding: 14,
    marginTop: 15,
  },

  textoBotaoPeriodo: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },

  botaoDesabilitado: {
    opacity: 0.5,
  },

  avisoSelecao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#F4F8F6',
    borderRadius: 12,
    padding: 16,
    marginTop: 22,
  },

  textoAviso: {
    flex: 1,
    fontSize: 13,
    color: '#64748B',
    lineHeight: 20,
  },

  avisoProcessando: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 18,
  },

  textoProcessando: {
    fontSize: 12,
    color: '#64748B',
  },

  listaBloqueios: {
    gap: 10,
    marginTop: 8,
  },

  cardBloqueio: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3ECE8',
    borderRadius: 11,
    padding: 14,
  },

  cardBloqueioTexto: {
    flex: 1,
  },

  dataBloqueio: {
    fontSize: 15,
    fontWeight: '700',
    color: '#244B43',
  },

  horaBloqueio: {
    fontSize: 13,
    color: '#B83232',
    fontWeight: '600',
    marginTop: 4,
  },

  motivoBloqueio: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 5,
  },

  botaoRemover: {
    padding: 10,
    backgroundColor: '#FCE8E8',
    borderRadius: 9,
    marginLeft: 10,
  },

  avisoVazio: {
    alignItems: 'center',
    gap: 10,
    padding: 25,
    backgroundColor: '#F4F8F6',
    borderRadius: 12,
    marginTop: 10,
  },

  textoVazio: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 12,
  },

  botaoAtualizar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 14,
    marginTop: 18,
  },

  textoBotaoAtualizar: {
    color: '#27836F',
    fontSize: 13,
    fontWeight: '700',
  },

  opcaoMenuBloqueio: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3ECE8',
    borderRadius: 14,
    padding: 16,
    marginTop: 14,
  },

  conteudoOpcaoMenu: {
    flex: 1,
  },

  tituloOpcaoMenu: {
    fontSize: 15,
    fontWeight: '700',
    color: '#244B43',
  },

  descricaoOpcaoMenu: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 18,
    marginTop: 5,
  },
});

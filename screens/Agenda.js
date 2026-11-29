import React, { useState, useEffect, useContext } from 'react';

import {
  View as ViewNativo,
  Text as TextoNativo,
  Pressable as PressableNativo,
  ActivityIndicator as ActivityIndicatorNativo,
  StyleSheet,
  TextInput as TextInputNativo,
  Alert,
} from 'react-native';

import { Ionicons as IoniconsNativo } from '@expo/vector-icons';
import { supabase } from '../supabase';

// =====================================================
// CONTEXTO DE ACESSIBILIDADE E TEMA
// =====================================================

const ContextoAcessibilidade = React.createContext({
  tamanhoTexto: 'normal',
  altoContraste: false,
  temaEscuro: false,
});

// =====================================================
// CORES DO TEMA ESCURO
// =====================================================

const CORES_FUNDO_ESCURO = {
  '#FFFFFF': '#2B3B36',
  '#F7FAF9': '#243330',
  '#F5F7F6': '#243330',
  '#F4F5F5': '#243330',
  '#F4F8F6': '#243330',
  '#EAF5F0': '#22302C',
  '#EAF6F3': '#22302C',
  '#E3ECE8': '#31403C',
  '#E5E9E7': '#31403C',
  '#D5EAE0': '#31403C',
  '#E0F0F1': '#263B3A',
  '#DCEFEB': '#263B3A',
  '#F0F3F2': '#243330',
  '#DCE7E2': '#31403C',
  '#FEE2E2': '#49302F',
  '#DCEBE6': '#31403C',
  '#E7EFEC': '#31403C',
  '#DCEFE9': '#22302C',
};

const CORES_TEXTO_ESCURO = {
  '#244B43': '#EDF3F1',
  '#263B36': '#EDF3F1',
  '#475569': '#D0DCD7',
  '#64748B': '#A9B6B2',
  '#52736A': '#C8E6DF',
  '#286C70': '#A5D1D0',
  '#718C87': '#A9B6B2',
  '#397F78': '#7FC1B4',
  '#27836F': '#7FC1B4',
  '#237A4B': '#7FC1A0',
  '#94A3A0': '#A9B6B2',
  '#C2CBC7': '#687B74',
  '#CBD5D1': '#687B74',
  '#B83232': '#FF8D8D',
  '#DC2626': '#FF8D8D',
  '#003F3A': '#C8E6DF',
};

// =====================================================
// ALTO CONTRASTE — TEMA CLARO
// =====================================================

const CORES_ALTO_CONTRASTE_CLARO = {
  '#FFFFFF': '#FFFFFF',
  '#F7FAF9': '#FFFFFF',
  '#F5F7F6': '#FFFFFF',
  '#F4F5F5': '#FFFFFF',
  '#F4F8F6': '#FFFFFF',
  '#EAF5F0': '#FFFFFF',
  '#EAF6F3': '#FFFFFF',
  '#E3ECE8': '#FFFFFF',
  '#E5E9E7': '#FFFFFF',
  '#D5EAE0': '#FFFFFF',
  '#E0F0F1': '#FFFFFF',
  '#DCEFEB': '#FFFFFF',
  '#F0F3F2': '#FFFFFF',
  '#DCE7E2': '#FFFFFF',
  '#FEE2E2': '#FFFFFF',
  '#DCEBE6': '#FFFFFF',
  '#E7EFEC': '#FFFFFF',
  '#DCEFE9': '#FFFFFF',
  '#244B43': '#000000',
  '#263B36': '#000000',
  '#475569': '#222222',
  '#64748B': '#222222',
  '#52736A': '#003F3A',
  '#286C70': '#003F3A',
  '#718C87': '#222222',
  '#397F78': '#003F3A',
  '#27836F': '#003F3A',
  '#237A4B': '#004000',
  '#94A3A0': '#222222',
  '#C2CBC7': '#222222',
  '#CBD5D1': '#222222',
  '#B83232': '#8B0000',
  '#DC2626': '#8B0000',
  '#003F3A': '#002B27',
};


const FUNDOS_ALTO_CONTRASTE_CLARO = {
  '#FFFFFF': '#FFFFFF',
  '#F7FAF9': '#F3F4F6',
  '#F5F7F6': '#E5E7EB',
  '#F4F5F5': '#E5E7EB',
  '#F4F8F6': '#E8F5E9',
  '#EAF5F0': '#E8F5E9',
  '#EAF6F3': '#E8F5E9',
  '#E3ECE8': '#E5E7EB',
  '#E5E9E7': '#E5E7EB',
  '#D5EAE0': '#D1FAE5',
  '#E0F0F1': '#DBEAFE',
  '#DCEFEB': '#D1FAE5',
  '#F0F3F2': '#E5E7EB',
  '#DCE7E2': '#E5E7EB',
  '#FEE2E2': '#FEE2E2',
  '#DCEBE6': '#D1FAE5',
  '#E7EFEC': '#E5E7EB',
  '#DCEFE9': '#D1FAE5',
  '#27836F': '#006B45',
};

const TEXTOS_ALTO_CONTRASTE_CLARO = {
  '#FFFFFF': '#FFFFFF',
  '#244B43': '#111827',
  '#263B36': '#111827',
  '#475569': '#1F2937',
  '#64748B': '#374151',
  '#52736A': '#1F2937',
  '#286C70': '#005B70',
  '#718C87': '#374151',
  '#397F78': '#005B45',
  '#27836F': '#005B45',
  '#237A4B': '#005B2D',
  '#94A3A0': '#4B5563',
  '#C2CBC7': '#4B5563',
  '#CBD5D1': '#4B5563',
  '#B83232': '#8B0000',
  '#DC2626': '#8B0000',
  '#003F3A': '#002B27',
};

const BORDAS_ALTO_CONTRASTE_CLARO = {
  '#E3ECE8': '#374151',
  '#E5E9E7': '#6B7280',
  '#D5EAE0': '#374151',
  '#DCE7E2': '#374151',
  '#F0F3F2': '#6B7280',
  '#EAF5F0': '#374151',
  '#EAF6F3': '#374151',
  '#27836F': '#005B45',
  '#8FC8BD': '#005B45',
  '#A5D1D0': '#005B70',
  '#FCA5A5': '#8B0000',
  '#DC2626': '#8B0000',
};


// =====================================================
// ALTO CONTRASTE — TEMA ESCURO
// =====================================================

const CORES_FUNDO_ALTO_CONTRASTE_ESCURO = {
  '#2B3B36': '#111F1A',
  '#243330': '#14231E',
  '#22302C': '#111F1A',
  '#31403C': '#192A24',
  '#263B3A': '#142B29',
  '#49302F': '#3A1717',
  '#27836F': '#00574F',
  '#EAF5F0': '#111F1A',
  '#EAF6F3': '#111F1A',
  '#FFFFFF': '#111F1A',
  '#F5F7F6': '#14231E',
  '#F4F5F5': '#14231E',
  '#F4F8F6': '#14231E',
  '#F0F3F2': '#14231E',
  '#E3ECE8': '#192A24',
  '#E5E9E7': '#192A24',
  '#D5EAE0': '#192A24',
  '#E0F0F1': '#142B29',
  '#DCEFEB': '#142B29',
  '#DCE7E2': '#192A24',
  '#DCEBE6': '#192A24',
  '#E7EFEC': '#192A24',
  '#DCEFE9': '#111F1A',
  '#FEE2E2': '#3A1717',
};

const CORES_TEXTO_ALTO_CONTRASTE_ESCURO = {
  '#000000': '#FFFFFF',
  '#244B43': '#FFFFFF',
  '#263B36': '#FFFFFF',
  '#475569': '#FFFFFF',
  '#64748B': '#E0ECE7',
  '#52736A': '#D6EAE2',
  '#286C70': '#A8FFE8',
  '#718C87': '#E0ECE7',
  '#397F78': '#A8FFE8',
  '#27836F': '#A8FFE8',
  '#237A4B': '#A8FFE8',
  '#94A3A0': '#E0ECE7',
  '#C2CBC7': '#E0ECE7',
  '#CBD5D1': '#E0ECE7',
  '#B83232': '#FFB3B3',
  '#DC2626': '#FFB3B3',
  '#003F3A': '#A8FFE8',
  '#EDF3F1': '#FFFFFF',
  '#A9B6B2': '#E0ECE7',
  '#C8E6DF': '#FFFFFF',
  '#A5D1D0': '#A8FFE8',
  '#FF8D8D': '#FFB3B3',
};

const CORES_BORDA_ALTO_CONTRASTE_ESCURO = {
  '#E3ECE8': '#C5DED4',
  '#E5E9E7': '#C5DED4',
  '#D5EAE0': '#C5DED4',
  '#DCE7E2': '#C5DED4',
  '#F0F3F2': '#C5DED4',
  '#EAF5F0': '#C5DED4',
  '#EAF6F3': '#C5DED4',
  '#27836F': '#A8FFE8',
  '#8FC8BD': '#A8FFE8',
  '#A5D1D0': '#A8FFE8',
  '#FCA5A5': '#FFB3B3',
  '#DC2626': '#FFB3B3',
};

// =====================================================
// APLICAÇÃO DO TEMA
// =====================================================

function aplicarTemaEscuro(estilo, temaEscuro) {
  const estiloBase = StyleSheet.flatten(estilo) || {};

  if (!temaEscuro) return estiloBase;

  const resultado = { ...estiloBase };

  const propriedadesFundo = ['backgroundColor'];
  const propriedadesTexto = ['color'];

  const propriedadesBorda = [
    'borderColor',
    'borderTopColor',
    'borderBottomColor',
    'borderLeftColor',
    'borderRightColor',
  ];

  propriedadesFundo.forEach((propriedade) => {
    const valor = resultado[propriedade];

    if (typeof valor === 'string') {
      resultado[propriedade] =
        CORES_FUNDO_ESCURO[valor.toUpperCase()] || valor;
    }
  });

  propriedadesTexto.forEach((propriedade) => {
    const valor = resultado[propriedade];

    if (typeof valor === 'string') {
      resultado[propriedade] =
        CORES_TEXTO_ESCURO[valor.toUpperCase()] || valor;
    }
  });

  propriedadesBorda.forEach((propriedade) => {
    const valor = resultado[propriedade];

    if (typeof valor === 'string') {
      resultado[propriedade] =
        CORES_FUNDO_ESCURO[valor.toUpperCase()] ||
        CORES_TEXTO_ESCURO[valor.toUpperCase()] ||
        valor;
    }
  });

  return resultado;
}

// =====================================================
// APLICAÇÃO DO ALTO CONTRASTE
// =====================================================


function aplicarAltoContraste(estilo, altoContraste, temaEscuro) {
  const estiloBase = StyleSheet.flatten(estilo) || {};

  if (!altoContraste) return estiloBase;

  const resultado = { ...estiloBase };

  const propriedadesFundo = ['backgroundColor'];

  const propriedadesTexto = ['color'];

  const propriedadesBorda = [
    'borderColor',
    'borderTopColor',
    'borderBottomColor',
    'borderLeftColor',
    'borderRightColor',
  ];

  if (temaEscuro) {
    propriedadesFundo.forEach((propriedade) => {
      const valor = resultado[propriedade];

      if (typeof valor === 'string') {
        resultado[propriedade] =
          CORES_FUNDO_ALTO_CONTRASTE_ESCURO[valor.toUpperCase()] ||
          valor;
      }
    });

    propriedadesTexto.forEach((propriedade) => {
      const valor = resultado[propriedade];

      if (typeof valor === 'string') {
        resultado[propriedade] =
          CORES_TEXTO_ALTO_CONTRASTE_ESCURO[valor.toUpperCase()] ||
          valor;
      }
    });

    propriedadesBorda.forEach((propriedade) => {
      const valor = resultado[propriedade];

      if (typeof valor === 'string') {
        resultado[propriedade] =
          CORES_BORDA_ALTO_CONTRASTE_ESCURO[valor.toUpperCase()] ||
          '#C5DED4';
      }
    });
  } else {
    propriedadesFundo.forEach((propriedade) => {
      const valor = resultado[propriedade];

      if (typeof valor === 'string') {
        resultado[propriedade] =
          FUNDOS_ALTO_CONTRASTE_CLARO[valor.toUpperCase()] ||
          valor;
      }
    });

    propriedadesTexto.forEach((propriedade) => {
      const valor = resultado[propriedade];

      if (typeof valor === 'string') {
        resultado[propriedade] =
          TEXTOS_ALTO_CONTRASTE_CLARO[valor.toUpperCase()] ||
          valor;
      }
    });

    propriedadesBorda.forEach((propriedade) => {
      const valor = resultado[propriedade];

      if (typeof valor === 'string') {
        resultado[propriedade] =
          BORDAS_ALTO_CONTRASTE_CLARO[valor.toUpperCase()] ||
          '#374151';
      }
    });
  }

  const possuiFundo =
    typeof resultado.backgroundColor === 'string';

  const possuiArredondamento =
    typeof resultado.borderRadius === 'number';

  const elementoCircular =
    resultado.borderRadius >= 18;

  if (possuiFundo && possuiArredondamento && !elementoCircular) {
    resultado.borderWidth = Math.max(
      resultado.borderWidth || 0,
      2
    );

    if (!resultado.borderColor) {
      resultado.borderColor = temaEscuro
        ? '#C5DED4'
        : '#374151';
    }

    resultado.elevation = 0;
  }

  return resultado;
}


// =====================================================
// COMPONENTES COM AJUSTE AUTOMÁTICO DE ACESSIBILIDADE
// =====================================================

function View({ style, ...props }) {
  const { altoContraste, temaEscuro } =
    useContext(ContextoAcessibilidade);

  const estiloTema = aplicarTemaEscuro(style, temaEscuro);

  const estiloFinal = aplicarAltoContraste(
    estiloTema,
    altoContraste,
    temaEscuro
  );

  return <ViewNativo {...props} style={estiloFinal} />;
}

function Text({ style, ...props }) {
  const {
    tamanhoTexto,
    altoContraste,
    temaEscuro,
  } = useContext(ContextoAcessibilidade);

  const estiloBase = StyleSheet.flatten(style) || {};

  let estiloAjustado = { ...estiloBase };

  if (
    tamanhoTexto === 'aumentado' &&
    typeof estiloBase.fontSize === 'number'
  ) {
    estiloAjustado.fontSize = Math.round(
      estiloBase.fontSize * 1.2
    );

    if (typeof estiloBase.lineHeight === 'number') {
      estiloAjustado.lineHeight = Math.round(
        estiloBase.lineHeight * 1.2
      );
    }
  }

  estiloAjustado = aplicarTemaEscuro(
    estiloAjustado,
    temaEscuro
  );

  estiloAjustado = aplicarAltoContraste(
    estiloAjustado,
    altoContraste,
    temaEscuro
  );

  return (
    <TextoNativo
      {...props}
      style={estiloAjustado}
    />
  );
}

function Pressable({ style, ...props }) {
  const { altoContraste, temaEscuro } =
    useContext(ContextoAcessibilidade);

  const estiloAjustado = (estado) => {
    const estiloOriginal =
      typeof style === 'function'
        ? style(estado)
        : style;

    const estiloTema = aplicarTemaEscuro(
      estiloOriginal,
      temaEscuro
    );

    return aplicarAltoContraste(
      estiloTema,
      altoContraste,
      temaEscuro
    );
  };

  return (
    <PressableNativo
      {...props}
      style={estiloAjustado}
    />
  );
}

function ActivityIndicator({ color, ...props }) {
  const { altoContraste, temaEscuro } =
    useContext(ContextoAcessibilidade);

  let corAjustada = color;

  if (temaEscuro && color) {
    corAjustada =
      CORES_TEXTO_ESCURO[color.toUpperCase()] || color;
  }

  if (altoContraste && color) {
    corAjustada = temaEscuro
      ? CORES_TEXTO_ALTO_CONTRASTE_ESCURO[
          corAjustada.toUpperCase()
        ] || '#A8FFE8'
      : CORES_ALTO_CONTRASTE_CLARO[
          corAjustada.toUpperCase()
        ] || color;
  }

  return (
    <ActivityIndicatorNativo
      {...props}
      color={corAjustada}
    />
  );
}

function TextInput({
  style,
  placeholderTextColor,
  ...props
}) {
  const {
    tamanhoTexto,
    altoContraste,
    temaEscuro,
  } = useContext(ContextoAcessibilidade);

  const estiloBase = StyleSheet.flatten(style) || {};
  const estiloAjustado = { ...estiloBase };

  if (
    tamanhoTexto === 'aumentado' &&
    typeof estiloBase.fontSize === 'number'
  ) {
    estiloAjustado.fontSize = Math.round(
      estiloBase.fontSize * 1.2
    );
  }

  const estiloTema = aplicarTemaEscuro(
    estiloAjustado,
    temaEscuro
  );

  const estiloFinal = aplicarAltoContraste(
    estiloTema,
    altoContraste,
    temaEscuro
  );

  let corPlaceholder = placeholderTextColor;

  if (temaEscuro && corPlaceholder) {
    corPlaceholder =
      CORES_TEXTO_ESCURO[corPlaceholder.toUpperCase()] ||
      '#A9B6B2';
  }

  if (altoContraste) {
    corPlaceholder = temaEscuro
      ? '#E0ECE7'
      : '#333333';
  }

  return (
    <TextInputNativo
      {...props}
      style={estiloFinal}
      placeholderTextColor={corPlaceholder}
    />
  );
}

function Ionicons({ color, ...props }) {
  const { altoContraste, temaEscuro } =
    useContext(ContextoAcessibilidade);

  let corAjustada = color;

  if (temaEscuro && color) {
    corAjustada =
      CORES_TEXTO_ESCURO[color.toUpperCase()] || color;
  }

  if (altoContraste && color) {
    corAjustada = temaEscuro
      ? CORES_TEXTO_ALTO_CONTRASTE_ESCURO[
          corAjustada.toUpperCase()
        ] || '#FFFFFF'
      : CORES_ALTO_CONTRASTE_CLARO[
          corAjustada.toUpperCase()
        ] || color;
  }

  return (
    <IoniconsNativo
      {...props}
      color={corAjustada}
    />
  );
}

// =====================================================
// FUNÇÕES DE DATA
// =====================================================

const nomesMeses = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const diasSemana = [
  'Seg',
  'Ter',
  'Qua',
  'Qui',
  'Sex',
  'Sáb',
  'Dom',
];

function formatarData(data) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');

  return `${ano}-${mes}-${dia}`;
}

function dataAtualSemHorario() {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  return hoje;
}

function formatarDataBrasileira(data) {
  if (!data) return '';

  const [ano, mes, dia] = String(data).split('-');

  return `${dia}/${mes}/${ano}`;
}

// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================

export default function Agenda({
  usuarioLogado,
  ehAdministrador = false,
  agendamentoPendente,
  setAgendamentoPendente,
  onSolicitarLogin,
  onCadastrarDependente,
  atualizacaoDependentes,
  servicoInicial,
  tamanhoTexto = 'normal',
  altoContraste = false,
  temaEscuro = false,
  leituraEmVozAlta = false,
  onLerTexto,
  onPararLeitura,
}) {
  const hoje = dataAtualSemHorario();

  const [mesAtual, setMesAtual] = useState(
    new Date(hoje.getFullYear(), hoje.getMonth(), 1)
  );

  const [dataSelecionada, setDataSelecionada] = useState(null);
  const [diasDisponiveis, setDiasDisponiveis] = useState([]);
  const [carregandoDiasDisponiveis, setCarregandoDiasDisponiveis] = useState(false);
  const [horarios, setHorarios] = useState([]);
  const [carregandoHorarios, setCarregandoHorarios] = useState(false);
  const [erro, setErro] = useState(false);
  const [manhaExpandida, setManhaExpandida] = useState(false);
  const [tardeExpandida, setTardeExpandida] = useState(false);

  const [datasBloqueadas, setDatasBloqueadas] = useState([]);
  const [agendamentosConfirmados, setAgendamentosConfirmados] = useState([]);

  const [listaServicos, setListaServicos] = useState([]);
  const [carregandoServicos, setCarregandoServicos] = useState(false);

  const [dependentes, setDependentes] = useState([]);
  const [carregandoDependentes, setCarregandoDependentes] = useState(false);

  const [horarioSelecionado, setHorarioSelecionado] = useState(null);
  const [servicoSelecionado, setServicoSelecionado] = useState(null);
  const [localAtendimento, setLocalAtendimento] = useState('clinica');
  const [endereco, setEndereco] = useState('');
  const enderecoCadastrado = String(
  usuarioLogado?.user_metadata?.endereco_completo ??
  usuarioLogado?.endereco_completo ??
  ''
).trim();
  const [dependentesSelecionados, setDependentesSelecionados] = useState([]);
  const [enviandoAgendamento, setEnviandoAgendamento] = useState(false);

  const servicoAtual = listaServicos.find(
    (servico) => servico.id === servicoSelecionado
  );

  useEffect(() => {
    let cancelado = false;

    const buscarDiasDisponiveis = async () => {
      setDiasDisponiveis([]);

      if (!servicoSelecionado) {
        setCarregandoDiasDisponiveis(false);
        return;
      }

      setCarregandoDiasDisponiveis(true);

      const { data, error } = await supabase.rpc(
        'consultar_dias_disponiveis_servico',
        {
          p_ano: mesAtual.getFullYear(),
          p_mes: mesAtual.getMonth() + 1,
          p_servico_id: servicoSelecionado,
          p_local_atendimento: localAtendimento,
        }
      );

      if (cancelado) return;

      if (error) {
        console.error('Erro ao consultar dias disponíveis:', error);
        setDiasDisponiveis([]);
      } else {
        const datas = (data || []).map((item) =>
          String(item.data).slice(0, 10)
        );

        setDiasDisponiveis(datas);
      }

      setCarregandoDiasDisponiveis(false);
    };

    buscarDiasDisponiveis();

    return () => {
      cancelado = true;
    };
  }, [servicoSelecionado, localAtendimento, mesAtual]);

  const locaisDisponiveis = servicoAtual
    ? servicoAtual.local_atendimento === 'ambos'
      ? ['clinica', 'domicilio']
      : [servicoAtual.local_atendimento]
    : [];

  const localValido =
    locaisDisponiveis.includes(localAtendimento);

  // =====================================================
  // CARREGA SERVIÇOS
  // =====================================================

  useEffect(() => {
    let ativo = true;

    async function buscarServicos(mostrarCarregamento = false) {
      try {
        if (mostrarCarregamento) {
          setCarregandoServicos(true);
        }

        const { data, error } = await supabase.rpc(
          'listar_servicos_com_profissionais_ativos'
        );

        if (error) throw error;

        if (ativo) {
          setListaServicos(data || []);
        }
      } catch (error) {
        console.error('Erro ao buscar serviços:', error);

        if (ativo && mostrarCarregamento) {
          Alert.alert(
            'Erro',
            'Não foi possível carregar os serviços.'
          );
        }
      } finally {
        if (ativo && mostrarCarregamento) {
          setCarregandoServicos(false);
        }
      }
    }

    const canalServicos = supabase
      .channel('servicos-realtime-agenda')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'servicos',
        },
        () => {
          buscarServicos();
        }
      )
      .subscribe();

    buscarServicos(true);

    return () => {
      ativo = false;
      supabase.removeChannel(canalServicos);
    };
  }, []);

  // =====================================================
  // PRÉ-SELECIONA O SERVIÇO
  // =====================================================

  useEffect(() => {
    if (!servicoInicial || listaServicos.length === 0) return;

    let servicoEncontrado;

    if (typeof servicoInicial === 'object') {
      servicoEncontrado = listaServicos.find(
        (servico) => servico.id === servicoInicial.id
      );
    } else {
      const nomeServicoInicial = servicoInicial.trim().toLowerCase();

      servicoEncontrado = listaServicos.find(
        (servico) =>
          servico.nome.trim().toLowerCase() === nomeServicoInicial
      );
    }

    if (!servicoEncontrado) {
      return;
    }

    setServicoSelecionado(servicoEncontrado.id);
    setDependentesSelecionados([]);
    setEndereco(
  servicoEncontrado?.local_atendimento === 'domicilio'
    ? enderecoCadastrado
    : ''
);

    setLocalAtendimento(
      servicoEncontrado.local_atendimento === 'domicilio'
        ? 'domicilio'
        : 'clinica'
    );

    setDataSelecionada(null);
    setHorarioSelecionado(null);
    setHorarios([]);
  }, [servicoInicial, listaServicos]);

  // =====================================================
  // CARREGA DEPENDENTES
  // =====================================================

  useEffect(() => {
    let ativo = true;

    async function buscarDependentes() {
      if (!usuarioLogado?.id) {
        setDependentes([]);
        return;
      }

      try {
        setCarregandoDependentes(true);

        const { data, error } = await supabase
          .from('pacientes')
          .select('id, nome')
          .eq('usuario_id', usuarioLogado.id)
          .is('excluido_em', null)
          .order('criado_em', { ascending: false });

        if (error) throw error;

        if (ativo) {
          setDependentes(data || []);
        }
      } catch (error) {
        console.error('Erro ao buscar dependentes:', error);

        Alert.alert(
          'Erro',
          'Não foi possível carregar seus dependentes.'
        );
      } finally {
        if (ativo) {
          setCarregandoDependentes(false);
        }
      }
    }

    buscarDependentes();

    return () => {
      ativo = false;
    };
  }, [usuarioLogado?.id, atualizacaoDependentes]);

  // =====================================================
  // CONSULTA AGENDAMENTOS CONFIRMADOS
  // =====================================================

  useEffect(() => {
    let ativo = true;

    async function buscarAgendamentosConfirmados() {
      if (!usuarioLogado?.id) {
        setAgendamentosConfirmados([]);
        return;
      }

      try {
        const primeiroDiaMes = formatarData(
          new Date(
            mesAtual.getFullYear(),
            mesAtual.getMonth(),
            1
          )
        );

        const ultimoDiaMes = formatarData(
          new Date(
            mesAtual.getFullYear(),
            mesAtual.getMonth() + 1,
            0
          )
        );

        const { data, error } = await supabase
          .from('agendamentos')
          .select('data, hora_inicio, hora_fim, status')
          .eq('usuario_id', usuarioLogado.id)
          .in('status', ['confirmado', 'aguardando_confirmacao'])
          .gte('data', primeiroDiaMes)
          .lte('data', ultimoDiaMes);

        if (error) throw error;

        if (ativo) {
          setAgendamentosConfirmados(data || []);
        }
      } catch (error) {
        console.error(
          'Erro ao buscar agendamentos confirmados:',
          error
        );
      }
    }

    buscarAgendamentosConfirmados();

    return () => {
      ativo = false;
    };
  }, [usuarioLogado?.id, mesAtual]);

  // =====================================================
  // RESTAURA HORÁRIO APÓS LOGIN
  // =====================================================

  useEffect(() => {
    if (!usuarioLogado || !agendamentoPendente) return;

    const data = agendamentoPendente.data;

    if (data) {
      setDataSelecionada(data);

      const [ano, mes] = data.split('-').map(Number);

      setMesAtual(new Date(ano, mes - 1, 1));
      setHorarioSelecionado(agendamentoPendente);
    }
  }, [usuarioLogado, agendamentoPendente]);

  // =====================================================
  // CONSULTA HORÁRIOS POR SERVIÇO, DATA E LOCAL
  // =====================================================

  useEffect(() => {
    let ativo = true;

    async function buscarHorarios() {
      if (
        !dataSelecionada ||
        !servicoSelecionado ||
        !localValido
      ) {
        setHorarios([]);
        setCarregandoHorarios(false);
        setErro(false);
        return;
      }

      setCarregandoHorarios(true);
      setErro(false);
      setHorarios([]);

      try {
        const { data, error } = await supabase.rpc(
          'consultar_horarios_disponiveis_v2',
          {
            p_data: dataSelecionada,
            p_servico_id: servicoSelecionado,
            p_local_atendimento: localAtendimento,
          }
        );

        if (error) throw error;

        if (ativo) {
          setHorarios(data || []);
        }
      } catch (error) {
        console.error('Erro ao consultar horários:', error);

        if (ativo) {
          setErro(true);
        }
      } finally {
        if (ativo) {
          setCarregandoHorarios(false);
        }
      }
    }

    buscarHorarios();

    return () => {
      ativo = false;
    };
  }, [
    dataSelecionada,
    servicoSelecionado,
    localAtendimento,
    localValido,
  ]);

  // =====================================================
  // CONSULTA DATAS BLOQUEADAS
  // =====================================================

  useEffect(() => {
    let ativo = true;

    async function buscarDatasBloqueadas() {
      try {
        const primeiroDiaMes = formatarData(
          new Date(
            mesAtual.getFullYear(),
            mesAtual.getMonth(),
            1
          )
        );

        const { data, error } = await supabase.rpc(
          'listar_datas_bloqueadas',
          {
            p_data_inicio: primeiroDiaMes,
          }
        );

        if (error) throw error;

        if (ativo) {
          setDatasBloqueadas(
            (data || []).map((item) => item.data)
          );
        }
      } catch (error) {
        console.error('Erro ao consultar datas bloqueadas:', error);
      }
    }

    buscarDatasBloqueadas();

    const canal = supabase
      .channel('atualizacao-bloqueios-agenda')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bloqueios_horarios',
        },
        () => {
          buscarDatasBloqueadas();
        }
      )
      .subscribe();

    return () => {
      ativo = false;
      supabase.removeChannel(canal);
    };
  }, [mesAtual]);

  // =====================================================
  // VERIFICAÇÕES DO CALENDÁRIO
  // =====================================================

  const diaPossuiAgendamento = (data) => {
    return agendamentosConfirmados.some(
      (item) => item.data === data
    );
  };

  const obterAgendamentoDoUsuario = (horario) => {
    return agendamentosConfirmados.find((item) => {
      if (item.data !== dataSelecionada) return false;

      return (
        item.hora_inicio < horario.hora_fim &&
        item.hora_fim > horario.hora_inicio
      );
    });
  };

  const horarioPossuiAgendamento = (horario) => {
    return !!obterAgendamentoDoUsuario(horario);
  };

  // =====================================================
  // MONTA CALENDÁRIO
  // =====================================================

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
      (_, indice) => indice + 1
    ),
  ];

  while (diasCalendario.length % 7 !== 0) {
    diasCalendario.push(null);
  }

  const mudarMes = (quantidade) => {
    setMesAtual((mes) =>
      new Date(
        mes.getFullYear(),
        mes.getMonth() + quantidade,
        1
      )
    );

    setDataSelecionada(null);
    setHorarios([]);
    setHorarioSelecionado(null);
  };

  const selecionarDia = (dia) => {
    if (!servicoSelecionado || !localValido) {
      Alert.alert(
        'Atenção',
        'Selecione primeiro o serviço e o local de atendimento.'
      );
      return;
    }

    const dataCompleta = formatarData(
      new Date(
        mesAtual.getFullYear(),
        mesAtual.getMonth(),
        dia
      )
    );

    setDataSelecionada(dataCompleta);
    setHorarioSelecionado(null);
  };

  const diaEstaSelecionado = (dia) => {
    if (!dia || !dataSelecionada) return false;

    const data = formatarData(
      new Date(
        mesAtual.getFullYear(),
        mesAtual.getMonth(),
        dia
      )
    );

    return data === dataSelecionada;
  };

  const diaEstaNoPassado = (dia) => {
    if (!dia) return false;

    const data = new Date(
      mesAtual.getFullYear(),
      mesAtual.getMonth(),
      dia
    );

    data.setHours(0, 0, 0, 0);

    return data < hoje;
  };

  const diaEhFimDeSemana = (dia) => {
    if (!dia) return false;

    const diaSemana = new Date(
      mesAtual.getFullYear(),
      mesAtual.getMonth(),
      dia
    ).getDay();

    return diaSemana === 0;
  };

  // =====================================================
  // SELECIONA HORÁRIO
  // =====================================================

  const selecionarHorario = (horario) => {
    if (
      !horario.disponivel ||
      horarioPossuiAgendamento(horario)
    ) {
      return;
    }

    if (!usuarioLogado) {
      const dados = {
        data: dataSelecionada,
        hora_inicio: horario.hora_inicio,
        hora_fim: horario.hora_fim,
      };

      setAgendamentoPendente?.(dados);
      onSolicitarLogin?.(dados);

      return;
    }

    const dados = {
      data: dataSelecionada,
      hora_inicio: horario.hora_inicio,
      hora_fim: horario.hora_fim,
    };

    setHorarioSelecionado(dados);
  };

  // =====================================================
  // DEPENDENTES E SERVIÇOS
  // =====================================================

  const alternarDependente = (id) => {
    setDependentesSelecionados((atuais) =>
      atuais.includes(id)
        ? atuais.filter((item) => item !== id)
        : [...atuais, id]
    );
  };

  const selecionarServico = (id) => {
    const servico = listaServicos.find((item) => item.id === id);

    setServicoSelecionado(id);
setDependentesSelecionados([]);

setLocalAtendimento(
  servico?.local_atendimento === 'domicilio'
    ? 'domicilio'
    : 'clinica'
);

setEndereco(
  servico?.local_atendimento === 'domicilio'
    ? enderecoCadastrado
    : ''
);

    setDataSelecionada(null);
    setHorarioSelecionado(null);
    setHorarios([]);
    setErro(false);
  };

 const voltarParaHorarios = () => {
  setHorarioSelecionado(null);
  setDependentesSelecionados([]);
};
  // =====================================================
  // ATUALIZA HORÁRIOS
  // =====================================================

  const atualizarHorarios = async () => {
    if (
      !dataSelecionada ||
      !servicoSelecionado ||
      !localValido
    ) {
      return;
    }

    setHorarios([]);

    const { data, error } = await supabase.rpc(
      'consultar_horarios_disponiveis_v2',
      {
        p_data: dataSelecionada,
        p_servico_id: servicoSelecionado,
        p_local_atendimento: localAtendimento,
      }
    );

    if (error) throw error;

    setHorarios(data || []);
  };

 
  // =====================================================
  // CONFIRMA AGENDAMENTO
  // =====================================================

  const confirmarAgendamento = () => {
    if (!usuarioLogado) {
      Alert.alert(
        'Atenção',
        'Você precisa entrar na sua conta para realizar um agendamento.'
      );
      return;
    }

    if (!horarioSelecionado || !servicoSelecionado) {
      Alert.alert(
        'Atenção',
        'Selecione um serviço para continuar.'
      );
      return;
    }

    if (dependentesSelecionados.length === 0) {
      Alert.alert(
        'Atenção',
        'Selecione pelo menos um dependente para o atendimento.'
      );
      return;
    }

    if (localAtendimento === 'domicilio' && !endereco.trim()) {
      Alert.alert(
        'Atenção',
        'Informe o endereço para o atendimento domiciliar.'
      );
      return;
    }

    const servico = listaServicos.find(
      (item) => item.id === servicoSelecionado
    );

    const nomesDependentes = dependentesSelecionados
      .map((id) =>
        dependentes.find((item) => item.id === id)?.nome
      )
      .filter(Boolean);

    const localFormatado =
      localAtendimento === 'clinica'
        ? 'Clínica'
        : 'Domicílio';

    const resumo = [
      `Serviço: ${servico?.nome || 'Não identificado'}`,
      `Data: ${formatarDataBrasileira(horarioSelecionado.data)}`,
      `Horário: ${horarioFormatado(horarioSelecionado.hora_inicio)} às ${horarioFormatado(horarioSelecionado.hora_fim)}`,
      `Local: ${localFormatado}`,
      ...(localAtendimento === 'domicilio'
        ? [`Endereço: ${endereco.trim()}`]
        : []),
      `Dependente(s): ${nomesDependentes.join(', ')}`,
      '',
      'Deseja enviar esta solicitação para a clínica?'
    ].join('\n');

    Alert.alert(
      'Confirmar solicitação',
      resumo,
      [
        {
          text: 'Voltar',
          style: 'cancel',
        },
        {
          text: 'Confirmar envio',
          onPress: enviarAgendamento,
        },
      ]
    );
  };

  // =====================================================
  // ENVIA AGENDAMENTO AO BANCO
  // =====================================================

  const enviarAgendamento = async () => {
    try {
      setEnviandoAgendamento(true);

console.log(
  'DEPENDENTES ENVIADOS:',
  JSON.stringify(dependentesSelecionados)
);

      const { error } = await supabase.rpc(
        'solicitar_agendamento_v2',
        {
          p_servico_id: servicoSelecionado,
          p_data: horarioSelecionado.data,
          p_hora_inicio: horarioSelecionado.hora_inicio,
          p_local_atendimento: localAtendimento,
          p_endereco:
            localAtendimento === 'domicilio'
              ? endereco.trim()
              : null,
          p_dependente_ids: dependentesSelecionados,
        }
      );

      if (error) throw error;

      setAgendamentoPendente?.(null);

      Alert.alert(
        'Solicitação enviada!',
        'Seu pedido de agendamento foi enviado e está aguardando a confirmação da clínica.',
        [
          {
            text: 'Entendi',
            onPress: () => {
              voltarParaHorarios();
            },
          },
        ]
      );
    } catch (error) {
      console.error('Erro ao solicitar agendamento:', error);

      Alert.alert(
        'Não foi possível agendar',
        error?.message ||
          'Ocorreu um problema ao enviar sua solicitação. Tente novamente.'
      );

      await atualizarHorarios();
    } finally {
      setEnviandoAgendamento(false);
    }
  };


  const horarioFormatado = (horario) =>
    horario?.slice(0, 5) || '';

  // =====================================================
  // CONTROLES DE LEITURA EM VOZ ALTA
  // =====================================================

  const renderizarControlesLeitura = (conteudo) => {
    if (!leituraEmVozAlta || !onLerTexto || !conteudo) {
      return null;
    }

    return (
      <View style={styles.controlesLeitura}>
        <Pressable
          onPress={(event) => {
            event.stopPropagation();
            onLerTexto(conteudo);
          }}
          style={styles.botaoLeitura}
          accessibilityRole="button"
          accessibilityLabel="Ouvir conteúdo"
        >
          <Ionicons
            name="volume-high-outline"
            size={18}
            color={altoContraste ? '#000000' : '#397F78'}
          />

          <Text style={styles.textoBotaoLeitura}>
            Ouvir
          </Text>
        </Pressable>

        <Pressable
          onPress={(event) => {
            event.stopPropagation();
            onPararLeitura && onPararLeitura();
          }}
          style={styles.botaoLeitura}
          accessibilityRole="button"
          accessibilityLabel="Parar leitura"
        >
          <Ionicons
            name="stop-circle-outline"
            size={18}
            color={altoContraste ? '#000000' : '#397F78'}
          />

          <Text style={styles.textoBotaoLeitura}>
            Parar
          </Text>
        </Pressable>
      </View>
    );
  };

  // =====================================================
  // RENDERIZAÇÃO
  // =====================================================

  return (
    <ContextoAcessibilidade.Provider
      value={{
        tamanhoTexto,
        altoContraste,
        temaEscuro,
      }}
    >
      <View style={styles.container}>
        <Text style={styles.titulo}>Agenda</Text>

        <Text style={styles.subtitulo}>
          Para começar, escolha um serviço.
        </Text>

        {renderizarControlesLeitura(
          'Para começar, escolha um serviço.'
        )}

        {/* SERVIÇO */}

        <Text style={styles.rotuloCampo}>
          Escolha um serviço
        </Text>

        {carregandoServicos ? (
          <ActivityIndicator color="#27836F" />
        ) : listaServicos.length === 0 ? (
          <Text style={styles.mensagemErro}>
            Não foi possível carregar os serviços.
          </Text>
        ) : (
          <View style={styles.listaOpcoes}>
            {listaServicos
              .filter((servico) =>
                servicoSelecionado
                  ? servico.id === servicoSelecionado
                  : true
              )
              .map((servico) => {
                const selecionado =
                  servicoSelecionado === servico.id;

                return (
                  <Pressable
                    key={servico.id}
                    onPress={() => selecionarServico(servico.id)}
                    style={[
                      styles.opcao,
                      selecionado && styles.opcaoSelecionada,
                    ]}
                    accessibilityRole="radio"
                    accessibilityState={{
                      selected: selecionado,
                    }}
                  >
                    <View style={styles.conteudoOpcao}>
                      <Text
                        style={[
                          styles.textoOpcao,
                          selecionado && styles.textoOpcaoSelecionada,
                        ]}
                      >
                        {servico.nome}
                      </Text>
                    </View>

                    <Ionicons
                      name={
                        selecionado
                          ? 'radio-button-on'
                          : 'radio-button-off'
                      }
                      size={21}
                      color={selecionado ? '#27836F' : '#94A3A0'}
                    />

                    {renderizarControlesLeitura(servico.nome)}
                  </Pressable>
                );
              })}

            {servicoSelecionado && (
              <Pressable
                onPress={() => selecionarServico(null)}
                style={{
                  alignSelf: 'flex-start',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  marginTop: 10,
                  paddingVertical: 8,
                  paddingHorizontal: 12,
                  borderWidth: 1,
                  borderColor: '#27836F',
                  borderRadius: 8,
                  backgroundColor: '#F0F8F6',
                }}
              >
                <Ionicons
                  name="create-outline"
                  size={16}
                  color="#27836F"
                />
                <Text
                  style={{
                    color: '#27836F',
                    fontSize: 13,
                    fontWeight: '600',
                  }}
                >
                  Alterar serviço
                </Text>
              </Pressable>
            )}
          </View>
        )}

        {/* LOCAL DO ATENDIMENTO */}

        {servicoSelecionado && (
          <>
            <Text style={styles.rotuloCampo}>
              Local do atendimento
            </Text>

            {locaisDisponiveis.length === 1 ? (
              <View style={styles.avisoEquoterapia}>
                <Ionicons
                  name={
                    locaisDisponiveis[0] === 'clinica'
                      ? 'business-outline'
                      : 'home-outline'
                  }
                  size={20}
                  color="#27836F"
                />

                <Text style={styles.textoAvisoEquoterapia}>
                  {locaisDisponiveis[0] === 'clinica'
                    ? 'Este serviço é realizado exclusivamente na clínica.'
                    : 'Este serviço é realizado exclusivamente em domicílio.'}
                </Text>
              </View>
            ) : (
              <View style={styles.opcoesLocal}>
                <Pressable
                  onPress={() => {
                    setLocalAtendimento('clinica');
                    setDataSelecionada(null);
                    setHorarioSelecionado(null);
                    setHorarios([]);
                    setEndereco('');
                  }}
                  style={[
                    styles.opcaoLocal,
                    localAtendimento === 'clinica' &&
                      styles.opcaoLocalSelecionada,
                  ]}
                  accessibilityRole="radio"
                  accessibilityState={{
                    selected: localAtendimento === 'clinica',
                  }}
                >
                  <Ionicons
                    name="business-outline"
                    size={21}
                    color={localAtendimento === 'clinica' ? '#27836F' : '#64748B'}
                  />
                  <Text
                    style={[
                      styles.textoLocal,
                      localAtendimento === 'clinica' &&
                        styles.textoLocalSelecionado,
                    ]}
                  >
                    Na clínica
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    setLocalAtendimento('domicilio');
setDataSelecionada(null);
setHorarioSelecionado(null);
setHorarios([]);
setEndereco(enderecoCadastrado);
setErro(false);
                  }}
                  style={[
                    styles.opcaoLocal,
                    localAtendimento === 'domicilio' &&
                      styles.opcaoLocalSelecionada,
                  ]}
                  accessibilityRole="radio"
                  accessibilityState={{
                    selected: localAtendimento === 'domicilio',
                  }}
                >
                  <Ionicons
                    name="home-outline"
                    size={21}
                    color={localAtendimento === 'domicilio' ? '#27836F' : '#64748B'}
                  />
                  <Text
                    style={[
                      styles.textoLocal,
                      localAtendimento === 'domicilio' &&
                        styles.textoLocalSelecionado,
                    ]}
                  >
                    Em domicílio
                  </Text>
                </Pressable>
              </View>
            )}
          </>
        )}

        {/* CALENDÁRIO */}

        {servicoSelecionado && localValido && (
          <View style={styles.calendario}>
            <View style={styles.cabecalhoMes}>
              <Pressable
                onPress={() => mudarMes(-1)}
                disabled={
                  mesAtual.getFullYear() === hoje.getFullYear() &&
                  mesAtual.getMonth() === hoje.getMonth()
                }
                style={styles.botaoMes}
                accessibilityRole="button"
                accessibilityLabel="Mês anterior"
              >
                <Ionicons
                  name="chevron-back"
                  size={22}
                  color={
                    mesAtual.getFullYear() === hoje.getFullYear() &&
                    mesAtual.getMonth() === hoje.getMonth()
                      ? '#CBD5D1'
                      : '#27836F'
                  }
                />
              </Pressable>

              <Text style={styles.nomeMes}>
                {nomesMeses[mesAtual.getMonth()]}{' '}
                {mesAtual.getFullYear()}
              </Text>

              <Pressable
                onPress={() => mudarMes(1)}
                style={styles.botaoMes}
                accessibilityRole="button"
                accessibilityLabel="Próximo mês"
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
                const selecionado = diaEstaSelecionado(dia);
                const passado = diaEstaNoPassado(dia);
                const fimDeSemana = diaEhFimDeSemana(dia);

                const dataDoDia = dia
                  ? formatarData(
                      new Date(
                        mesAtual.getFullYear(),
                        mesAtual.getMonth(),
                        dia
                      )
                    )
                  : null;

                const bloqueado =
                  dia && datasBloqueadas.includes(dataDoDia);

                const possuiAgendamento =
                  dia && diaPossuiAgendamento(dataDoDia);

                const possuiDisponibilidade =
                  dia && diasDisponiveis.includes(dataDoDia);

                const desabilitado =
                  !dia ||
                  passado ||
                  fimDeSemana ||
                  bloqueado ||
                  carregandoDiasDisponiveis ||
                  !possuiDisponibilidade;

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
  desabilitado && styles.diaDesabilitado,
  altoContraste &&
    possuiDisponibilidade &&
    !desabilitado &&
    styles.diaDisponivelAltoContraste,
  possuiAgendamento &&
    !desabilitado &&
    styles.diaComAgendamento,
  selecionado && styles.diaSelecionado,
  ehAdministrador &&
    bloqueado &&
    styles.diaBloqueado,
]}

                      accessibilityRole="button"
                      accessibilityLabel={
                        dia
                          ? `Dia ${dia}${
                              possuiAgendamento
                                ? ', você possui agendamento confirmado'
                                : bloqueado
                                  ? ', bloqueado pela clínica'
                                  : desabilitado
                                    ? ', indisponível para seleção'
                                    : ''
                            }`
                          : undefined
                      }
                    >
                      {dia ? (
                        <Text
                          
style={[
  styles.textoDia,
  desabilitado && styles.textoDiaDesabilitado,
  altoContraste &&
    possuiDisponibilidade &&
    !desabilitado &&
    styles.textoDiaDisponivelAltoContraste,
  possuiAgendamento &&
    !desabilitado &&
    styles.textoDiaComAgendamento,
  selecionado && styles.textoDiaSelecionado,
  ehAdministrador &&
    bloqueado &&
    styles.textoDiaBloqueado,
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
                <View style={styles.indicadorDisponivel} />
                <Text style={styles.textoLegenda}>
                  Dia selecionável
                </Text>
              </View>

              <View style={styles.itemLegenda}>
                <View style={styles.indicadorMeuAgendamento} />
                <Text style={styles.textoLegenda}>
                  Meu agendamento
                </Text>
              </View>

              <View style={styles.itemLegenda}>
                <View style={styles.indicadorDesabilitado} />
                <Text style={styles.textoLegenda}>
                  Indisponível
                </Text>
              </View>

              {ehAdministrador && (
                <View style={styles.itemLegenda}>
                  <View style={styles.indicadorBloqueado} />
                  <Text style={styles.textoLegenda}>
                    Bloqueado pela clínica
                  </Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* HORÁRIOS */}

        {dataSelecionada && !horarioSelecionado && (
          <View style={styles.areaHorarios}>
            <Text style={styles.tituloHorarios}>
              Horários para {formatarDataBrasileira(dataSelecionada)}
            </Text>

            {renderizarControlesLeitura(
              `Horários disponíveis para o dia ${formatarDataBrasileira(dataSelecionada)}.`
            )}

            {carregandoHorarios ? (
              <ActivityIndicator
                size="large"
                color="#27836F"
                style={styles.carregando}
              />
            ) : erro ? (
              <Text style={styles.mensagemErro}>
                Não foi possível consultar os horários. Tente novamente.
              </Text>
            ) : horarios.length === 0 ? (
              <Text style={styles.mensagemVazia}>
                Não há horários disponíveis para esta data.
              </Text>
            ) : (
              <View style={styles.listaHorarios}>
                {/* MANHÃ */}

                <View style={{ width: '100%' }}>
                  <Pressable
                    onPress={() =>
                      setManhaExpandida((atual) => !atual)
                    }
                    style={styles.cabecalhoPeriodo}
                    accessibilityRole="button"
                    accessibilityState={{
                      expanded: manhaExpandida,
                    }}
                  >
                    <Text style={styles.tituloPeriodo}>
                      Manhã (08h–12h)
                    </Text>

                    <Ionicons
                      name={manhaExpandida ? 'chevron-up' : 'chevron-down'}
                      size={20}
                      color="#27836F"
                    />
                  </Pressable>

                  {manhaExpandida && (
                    <View style={styles.conteudoPeriodo}>
                      {horarios.filter(
                        (horario) =>
                          horario.hora_inicio < '12:00:00' &&
                          (horario.disponivel === true ||
                            horarioPossuiAgendamento(horario))
                      ).length === 0 ? (
                        <Text style={styles.mensagemSemHorarios}>
                          Não há horários disponíveis para o período da manhã nesta data.
                        </Text>
                      ) : (
                        horarios.filter(
                          (horario) =>
                            horario.hora_inicio < '12:00:00' &&
                            (horario.disponivel === true ||
                              horarioPossuiAgendamento(horario))
                        ).map((horario, indice) => {
                          const disponivel = horario.disponivel;
                          const agendamentoUsuario =
                            obterAgendamentoDoUsuario(horario);

                          const meuAgendamento = !!agendamentoUsuario;

                          return (
                            <Pressable
                              key={`${horario.hora_inicio}-${indice}`}
                              disabled={!disponivel}
                              onPress={() => selecionarHorario(horario)}
                              style={[
                                styles.itemHorario,
                                !disponivel && styles.horarioIndisponivel,
                                meuAgendamento && styles.horarioMeuAgendamento,
                              ]}
                              accessibilityRole="button"
                              accessibilityState={{
                                disabled: !disponivel,
                              }}
                              accessibilityLabel={
                                `${horarioFormatado(horario.hora_inicio)} às ${horarioFormatado(horario.hora_fim)}. ${
                                  agendamentoUsuario
                                    ? agendamentoUsuario.status === 'confirmado'
                                      ? 'Agendamento confirmado'
                                      : 'Aguardando confirmação'
                                    : disponivel
                                      ? 'Disponível'
                                      : 'Indisponível'
                                }`
                              }
                            >
                              <Text
                                style={[
                                  styles.textoHorario,
                                  !disponivel && styles.textoHorarioIndisponivel,
                                  meuAgendamento && styles.textoMeuAgendamento,
                                ]}
                              >
                                {horarioFormatado(horario.hora_inicio)}
                                {' às '}
                                {horarioFormatado(horario.hora_fim)}
                              </Text>

                              <View style={styles.ladoHorario}>
                                <Text
                                  style={[
                                    styles.statusHorario,
                                    !disponivel && styles.statusIndisponivel,
                                    meuAgendamento && styles.statusMeuAgendamento,
                                  ]}
                                >
                                  {agendamentoUsuario
                                    ? agendamentoUsuario.status === 'confirmado'
                                      ? 'Agendado'
                                      : 'Aguardando confirmação'
                                    : disponivel
                                      ? 'Selecionar'
                                      : 'Indisponível'}
                                </Text>

                                {disponivel && (
                                  <Ionicons
                                    name="chevron-forward"
                                    size={18}
                                    color="#27836F"
                                  />
                                )}
                              </View>

                              {renderizarControlesLeitura(
                                `Horário das ${horarioFormatado(horario.hora_inicio)} às ${horarioFormatado(horario.hora_fim)}. ${
                                  agendamentoUsuario
                                    ? agendamentoUsuario.status === 'confirmado'
                                      ? 'Você possui um agendamento confirmado neste horário.'
                                      : 'Seu agendamento está aguardando confirmação.'
                                    : 'Este horário está disponível.'
                                }`
                              )}
                            </Pressable>
                          );
                        })
                      )}
                    </View>
                  )}
                </View>

                {/* TARDE */}

                <View style={{ width: '100%' }}>
                  <Pressable
                    onPress={() =>
                      setTardeExpandida((atual) => !atual)
                    }
                    style={styles.cabecalhoPeriodo}
                    accessibilityRole="button"
                    accessibilityState={{
                      expanded: tardeExpandida,
                    }}
                  >
                    <Text style={styles.tituloPeriodo}>
                      Tarde (12h–17h)
                    </Text>

                    <Ionicons
                      name={tardeExpandida ? 'chevron-up' : 'chevron-down'}
                      size={20}
                      color="#27836F"
                    />
                  </Pressable>

                  {tardeExpandida && (
                    <View style={styles.conteudoPeriodo}>
                      {horarios.filter(
                        (horario) =>
                          horario.hora_inicio >= '12:00:00' &&
                          (horario.disponivel === true ||
                            horarioPossuiAgendamento(horario))
                      ).length === 0 ? (
                        <Text style={styles.mensagemSemHorarios}>
                          Não há horários disponíveis para o período da tarde nesta data.
                        </Text>
                      ) : (
                        horarios.filter(
                          (horario) =>
                            horario.hora_inicio >= '12:00:00' &&
                            (horario.disponivel === true ||
                              horarioPossuiAgendamento(horario))
                        ).map((horario, indice) => {
                          const disponivel = horario.disponivel;
                          const agendamentoUsuario =
                            obterAgendamentoDoUsuario(horario);

                          const meuAgendamento = !!agendamentoUsuario;

                          return (
                            <Pressable
                              key={`${horario.hora_inicio}-${indice}`}
                              disabled={!disponivel}
                              onPress={() => selecionarHorario(horario)}
                              style={[
                                styles.itemHorario,
                                !disponivel && styles.horarioIndisponivel,
                                meuAgendamento && styles.horarioMeuAgendamento,
                              ]}
                              accessibilityRole="button"
                              accessibilityState={{
                                disabled: !disponivel,
                              }}
                              accessibilityLabel={
                                `${horarioFormatado(horario.hora_inicio)} às ${horarioFormatado(horario.hora_fim)}. ${
                                  agendamentoUsuario
                                    ? agendamentoUsuario.status === 'confirmado'
                                      ? 'Agendamento confirmado'
                                      : 'Aguardando confirmação'
                                    : disponivel
                                      ? 'Disponível'
                                      : 'Indisponível'
                                }`
                              }
                            >
                              <Text
                                style={[
                                  styles.textoHorario,
                                  !disponivel && styles.textoHorarioIndisponivel,
                                  meuAgendamento && styles.textoMeuAgendamento,
                                ]}
                              >
                                {horarioFormatado(horario.hora_inicio)}
                                {' às '}
                                {horarioFormatado(horario.hora_fim)}
                              </Text>

                              <View style={styles.ladoHorario}>
                                <Text
                                  style={[
                                    styles.statusHorario,
                                    !disponivel && styles.statusIndisponivel,
                                    meuAgendamento && styles.statusMeuAgendamento,
                                  ]}
                                >
                                  {agendamentoUsuario
                                    ? agendamentoUsuario.status === 'confirmado'
                                      ? 'Agendado'
                                      : 'Aguardando confirmação'
                                    : disponivel
                                      ? 'Selecionar'
                                      : 'Indisponível'}
                                </Text>

                                {disponivel && (
                                  <Ionicons
                                    name="chevron-forward"
                                    size={18}
                                    color="#27836F"
                                  />
                                )}
                              </View>

                              {renderizarControlesLeitura(
                                `Horário das ${horarioFormatado(horario.hora_inicio)} às ${horarioFormatado(horario.hora_fim)}. ${
                                  agendamentoUsuario
                                    ? agendamentoUsuario.status === 'confirmado'
                                      ? 'Você possui um agendamento confirmado neste horário.'
                                      : 'Seu agendamento está aguardando confirmação.'
                                    : 'Este horário está disponível.'
                                }`
                              )}
                            </Pressable>
                          );
                        })
                      )}
                    </View>
                  )}
                </View>
              </View>
            )}
          </View>
        )}

        {/* FORMULÁRIO DE AGENDAMENTO */}

        {horarioSelecionado && (
          <View style={styles.formulario}>
            <View style={styles.cabecalhoFormulario}>
              <View style={styles.tituloFormularioArea}>
                <Text style={styles.tituloFormulario}>
                  Solicitar agendamento
                </Text>

                <Text style={styles.subtituloFormulario}>
                  Confira o horário e informe os dados do atendimento.
                </Text>

                {renderizarControlesLeitura(
                  'Solicitar agendamento. Confira o horário e informe os dados do atendimento.'
                )}
              </View>

              <Pressable
                onPress={voltarParaHorarios}
                style={styles.botaoFechar}
                accessibilityRole="button"
                accessibilityLabel="Voltar aos horários"
              >
                <Ionicons
                  name="close"
                  size={23}
                  color="#244B43"
                />
              </Pressable>
            </View>

            {/* RESUMO DO HORÁRIO */}

            <View style={styles.resumoHorario}>
              <Ionicons
                name="calendar-outline"
                size={22}
                color="#27836F"
              />
              <View style={styles.resumoTexto}>
                <Text style={styles.resumoData}>
                  {formatarDataBrasileira(
                    horarioSelecionado.data
                  )}
                </Text>
                <Text style={styles.resumoHora}>
                  {horarioFormatado(
                    horarioSelecionado.hora_inicio
                  )}
                  {' às '}
                  {horarioFormatado(
                    horarioSelecionado.hora_fim
                  )}
                </Text>
              </View>
              {renderizarControlesLeitura(
                `Data do atendimento: ${formatarDataBrasileira(horarioSelecionado.data)}. Horário: ${horarioFormatado(horarioSelecionado.hora_inicio)} às ${horarioFormatado(horarioSelecionado.hora_fim)}.`
              )}
            </View>

            {/* CONTEÚDO DO FORMULÁRIO */}

            {servicoSelecionado && (
              <>
                {/* ENDEREÇO */}

                {localAtendimento === 'domicilio' && (
                  <>
                    <Text style={styles.rotuloCampo}>
                      Endereço completo
                    </Text>
                    <TextInput
                      style={styles.campoTexto}
                      value={endereco}
                      onChangeText={setEndereco}
                      placeholder="Rua, número, bairro e complemento"
                      placeholderTextColor="#94A3A0"
                      multiline
                      textAlignVertical="top"
                    />
                    {renderizarControlesLeitura(
                      'Informe o endereço completo do atendimento domiciliar, incluindo rua, número, bairro e complemento.'
                    )}
                  </>
                )}

                {/* DEPENDENTES */}

                <Text style={styles.rotuloCampo}>
                  Dependentes do atendimento
                </Text>

                <Text style={styles.ajudaCampo}>
                  Selecione todas as pessoas que receberão este atendimento.
                </Text>

                {renderizarControlesLeitura(
                  'Selecione todas as pessoas que receberão este atendimento.'
                )}

                {carregandoDependentes ? (
                  <ActivityIndicator
                    color="#27836F"
                    style={{ marginVertical: 15 }}
                  />
                ) : dependentes.length > 0 ? (
                  <View style={styles.listaOpcoes}>
                    {dependentes.map((dependente) => {
                      const selecionado =
                        dependentesSelecionados.includes(
                          dependente.id
                        );

                      return (
                        <Pressable
                          key={dependente.id}
                          onPress={() =>
                            alternarDependente(dependente.id)
                          }
                          style={[
                            styles.opcao,
                            selecionado &&
                              styles.opcaoSelecionada,
                          ]}
                          accessibilityRole="checkbox"
                          accessibilityState={{
                            checked: selecionado,
                          }}
                        >
                          <Text
                            style={[
                              styles.textoOpcao,
                              selecionado &&
                                styles.textoOpcaoSelecionada,
                            ]}
                          >
                            {dependente.nome}
                          </Text>

                          <Ionicons
                            name={
                              selecionado
                                ? 'checkbox'
                                : 'square-outline'
                            }
                            size={22}
                            color={
                              selecionado
                                ? '#27836F'
                                : '#94A3A0'
                            }
                          />

                          {renderizarControlesLeitura(
                            `Dependente: ${dependente.nome}. ${
                              selecionado
                                ? 'Selecionado para o atendimento.'
                                : 'Não selecionado para o atendimento.'
                            }`
                          )}
                        </Pressable>
                      );
                    })}
                  </View>
                ) : null}
              </>
            )}

            {/* CADASTRO DE DEPENDENTE */}

            {servicoSelecionado &&
              !carregandoDependentes &&
              dependentes.length === 0 && (
                <>
                  <Pressable
                    onPress={onCadastrarDependente}
                    style={styles.botaoCadastrarDependente}
                    accessibilityRole="button"
                    accessibilityLabel="Cadastrar dependente"
                  >
                    <Ionicons
                      name="person-add-outline"
                      size={20}
                      color="#FFFFFF"
                    />

                    <Text
                      style={styles.textoBotaoCadastrarDependente}
                    >
                      Cadastrar dependente
                    </Text>
                  </Pressable>

                  <View style={styles.avisoSemDependentes}>
                    <Ionicons
                      name="information-circle-outline"
                      size={21}
                      color="#27836F"
                    />

                    <Text style={styles.textoSemDependentes}>
                      Você ainda não possui dependentes cadastrados.
                      Cadastre um dependente para selecioná-lo e
                      continuar com o agendamento.
                    </Text>

                    {renderizarControlesLeitura(
                      'Você ainda não possui dependentes cadastrados. Cadastre um dependente para selecioná-lo e continuar com o agendamento.'
                    )}
                  </View>
                </>
              )}

            {/* BOTÃO DE CONFIRMAÇÃO */}

            <Pressable
              onPress={confirmarAgendamento}
              disabled={
                enviandoAgendamento ||
                carregandoServicos ||
                carregandoDependentes ||
                !servicoSelecionado ||
                dependentes.length === 0
              }
              style={[
                styles.botaoConfirmar,
                (
                  enviandoAgendamento ||
                  carregandoServicos ||
                  carregandoDependentes ||
                  !servicoSelecionado ||
                  dependentes.length === 0
                ) && styles.botaoConfirmarDesabilitado,
              ]}
              accessibilityRole="button"
            >
              {enviandoAgendamento ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Text style={styles.textoBotaoConfirmar}>
                    Enviar solicitação
                  </Text>

                  <Ionicons
                    name="arrow-forward"
                    size={19}
                    color="#FFFFFF"
                  />
                </>
              )}
            </Pressable>

            <Text style={styles.observacaoFormulario}>
              O agendamento ficará aguardando a confirmação da clínica.
            </Text>

            {renderizarControlesLeitura(
              'O agendamento ficará aguardando a confirmação da clínica.'
            )}
          </View>
        )}

        {/* AVISO INICIAL */}

        {servicoSelecionado && localValido && !dataSelecionada && (
          <View style={styles.avisoSelecao}>
            <Ionicons
              name="calendar-outline"
              size={26}
              color="#27836F"
            />

            <Text style={styles.textoAviso}>
              Selecione um dia no calendário para consultar os horários.
            </Text>

            {renderizarControlesLeitura(
              'Selecione um dia no calendário para consultar os horários.'
            )}
          </View>
        )}
      </View>
    </ContextoAcessibilidade.Provider>
  );
}

// =====================================================
// ESTILOS
// =====================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 30,
    backgroundColor: '#EAF6F3',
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
    marginBottom: 22,
    lineHeight: 21,
  },

  controlesLeitura: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
    marginBottom: 8,
  },

  botaoLeitura: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 5,
    paddingHorizontal: 6,
  },

  textoBotaoLeitura: {
    fontSize: 12,
    color: '#397F78',
    fontWeight: '600',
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
  borderWidth: 2,
  borderColor: '#002B27',
},


  diaDesabilitado: {
    backgroundColor: '#F5F7F6',
  },

  diaBloqueado: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },

  diaComAgendamento: {
    backgroundColor: '#DCEFEB',
    borderWidth: 1,
    borderColor: '#8FC8BD',
  },


diaDisponivelAltoContraste: {
  backgroundColor: '#D1FAE5',
  borderWidth: 2,
  borderColor: '#005B45',
},

textoDiaDisponivelAltoContraste: {
  color: '#005B45',
  fontWeight: '800',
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

  textoDiaDesabilitado: {
    color: '#C2CBC7',
  },

  textoDiaBloqueado: {
    color: '#DC2626',
    fontWeight: '700',
  },

  textoDiaComAgendamento: {
    color: '#286C70',
    fontWeight: '700',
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

  indicadorDisponivel: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#27836F',
  },

  indicadorDesabilitado: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#CBD5D1',
  },

  indicadorBloqueado: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#DC2626',
  },

  indicadorMeuAgendamento: {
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

  tituloHorarios: {
    fontSize: 18,
    fontWeight: '700',
    color: '#244B43',
    marginBottom: 14,
  },

  carregando: {
    marginTop: 20,
  },

  listaHorarios: {
    gap: 10,
  },

  cabecalhoPeriodo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F4F8F6',
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#D5EAE0',
    marginTop: 10,
  },

  tituloPeriodo: {
    fontSize: 15,
    fontWeight: '700',
    color: '#27836F',
  },

  conteudoPeriodo: {
    width: '100%',
    gap: 10,
    marginTop: 10,
  },

  mensagemSemHorarios: {
    color: '#64748B',
    fontSize: 13,
    lineHeight: 20,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },

  itemHorario: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    backgroundColor: '#EAF5F0',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: '#D5EAE0',
  },

  horarioIndisponivel: {
    backgroundColor: '#F4F5F5',
    borderColor: '#E5E9E7',
  },

  horarioMeuAgendamento: {
    backgroundColor: '#E0F0F1',
    borderColor: '#A5D1D0',
  },

  ladoHorario: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  textoHorario: {
    fontSize: 15,
    fontWeight: '700',
    color: '#244B43',
  },

  textoHorarioIndisponivel: {
    color: '#94A3A0',
  },

  textoMeuAgendamento: {
    color: '#286C70',
  },

  statusHorario: {
    fontSize: 12,
    fontWeight: '700',
    color: '#237A4B',
  },

  statusIndisponivel: {
    color: '#94A3A0',
  },

  statusMeuAgendamento: {
    color: '#286C70',
  },

  mensagemErro: {
    color: '#B83232',
    fontSize: 14,
    lineHeight: 21,
  },

  mensagemVazia: {
    color: '#64748B',
    fontSize: 14,
    lineHeight: 21,
  },

  avisoSelecao: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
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

  // FORMULÁRIO

  formulario: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginTop: 24,
    borderWidth: 1,
    borderColor: '#E3ECE8',
  },

  cabecalhoFormulario: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 18,
  },

  tituloFormularioArea: {
    flex: 1,
    paddingRight: 10,
  },

  tituloFormulario: {
    fontSize: 19,
    fontWeight: '700',
    color: '#244B43',
  },

  subtituloFormulario: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 19,
    marginTop: 5,
  },

  botaoFechar: {
    padding: 5,
  },

  resumoHorario: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    backgroundColor: '#EAF5F0',
    borderRadius: 11,
    padding: 14,
    gap: 12,
    marginBottom: 20,
  },

  resumoTexto: {
    flex: 1,
  },

  resumoData: {
    fontSize: 14,
    fontWeight: '700',
    color: '#244B43',
  },

  resumoHora: {
    fontSize: 13,
    color: '#52736A',
    marginTop: 3,
  },

  rotuloCampo: {
    fontSize: 14,
    fontWeight: '700',
    color: '#244B43',
    marginTop: 18,
    marginBottom: 9,
  },

  listaOpcoes: {
    gap: 8,
  },

  opcao: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    padding: 13,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E3ECE8',
    backgroundColor: '#FFFFFF',
  },

  opcaoSelecionada: {
    borderColor: '#27836F',
    backgroundColor: '#EAF5F0',
  },

  textoOpcao: {
    flex: 1,
    fontSize: 14,
    color: '#475569',
    marginRight: 10,
  },

  textoOpcaoSelecionada: {
    color: '#244B43',
    fontWeight: '700',
  },

  opcoesLocal: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },

  opcaoLocal: {
    flex: 1,
    minHeight: 78,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E3ECE8',
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },

  opcaoLocalSelecionada: {
    borderColor: '#27836F',
    backgroundColor: '#EAF5F0',
  },

  textoLocal: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
    textAlign: 'center',
  },

  textoLocalSelecionado: {
    color: '#244B43',
  },

  campoTexto: {
    minHeight: 90,
    borderWidth: 1,
    borderColor: '#DCE7E2',
    borderRadius: 10,
    padding: 13,
    fontSize: 14,
    color: '#263B36',
    backgroundColor: '#FFFFFF',
  },

  ajudaCampo: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 18,
    marginBottom: 10,
  },

  avisoEquoterapia: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 9,
    padding: 13,
    borderRadius: 10,
    backgroundColor: '#EAF5F0',
  },

  textoAvisoEquoterapia: {
    flex: 1,
    fontSize: 13,
    color: '#244B43',
    lineHeight: 19,
  },

  botaoCadastrarDependente: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    padding: 15,
    marginTop: 22,
    borderRadius: 11,
    backgroundColor: '#27836F',
  },

  textoBotaoCadastrarDependente: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },

  avisoSemDependentes: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    padding: 13,
    marginTop: 10,
    borderRadius: 10,
    backgroundColor: '#F4F8F6',
  },

  textoSemDependentes: {
    flex: 1,
    fontSize: 12,
    color: '#64748B',
    lineHeight: 19,
  },

  botaoConfirmar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#27836F',
    borderRadius: 11,
    padding: 16,
    marginTop: 24,
  },

  botaoConfirmarDesabilitado: {
    opacity: 0.5,
  },

  textoBotaoConfirmar: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },

  observacaoFormulario: {
    fontSize: 11,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 17,
    marginTop: 12,
  },

  conteudoOpcao: {
    flex: 1,
  },

  textoValorServico: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 3,
  },
});
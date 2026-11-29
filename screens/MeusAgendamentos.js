
import React, { useEffect, useState } from 'react';

import {
  View,
  Text as TextoNativo,
  Pressable,
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Image,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useUrlFoto } from '../utils/fotos';

// =====================================================
// PALETA DE ALTO CONTRASTE - TEMA CLARO
// =====================================================

const CORES_ALTO_CONTRASTE_CLARO = {
  '#FFF4D6': '#FFFFFF',
  '#B7791F': '#6B3B00',
  '#E2F5E9': '#FFFFFF',
  '#237A4B': '#005000',
  '#FCE8E8': '#FFFFFF',
  '#B83232': '#9B1C1C',
  '#E9EEF3': '#FFFFFF',
  '#64748B': '#222222',
  '#F4F8F6': '#FFFFFF',
  '#E3ECE8': '#000000',
  '#F0F3F2': '#FFFFFF',
  '#713333': '#5A1010',
  '#D65B5B': '#9B1C1C',
  '#27836F': '#003F3A',
  '#244B43': '#002B27',
  '#263B36': '#000000',
  '#397F78': '#003F3A',
  '#003F3A': '#003F3A',
  '#FFFFFF': '#FFFFFF',
  '#A9B6B2': '#222222',
  '#F5F9F7': '#FFFFFF',
};

// =====================================================
// PALETA DO TEMA ESCURO
// =====================================================

const CORES_TEMA_ESCURO = {
  // Fundos
  '#FFFFFF': '#2B3B36',
  '#F4F8F6': '#2B3B36',
  '#EAF6F3': '#22302C',
  '#E2F5E9': '#203D32',
  '#FFF4D6': '#49391E',
  '#FCE8E8': '#482929',
  '#E9EEF3': '#29343D',
  '#F0F3F2': '#22302C',
  '#F5F9F7': '#16211E',

  // Bordas
  '#E3ECE8': '#40534C',
  '#D65B5B': '#FF8A8A',

  // Textos
  '#244B43': '#EDF3F1',
  '#263B36': '#EDF3F1',
  '#713333': '#FFB3B3',
  '#64748B': '#B5C1CE',
  '#B7791F': '#E8B65D',
  '#237A4B': '#7BC99A',
  '#B83232': '#FF8A8A',
  '#27836F': '#7FC1B4',
  '#397F78': '#7FC1B4',
  '#003F3A': '#7FC1B4',

  // Cores secundárias
  '#A9B6B2': '#A9B6B2',
};

// =====================================================
// PALETA DE ALTO CONTRASTE - TEMA ESCURO
// =====================================================

const CORES_ALTO_CONTRASTE_ESCURO = {
  // Fundos
  '#16211E': '#050B09',
  '#2B3B36': '#111F1A',
  '#22302C': '#111F1A',
  '#203D32': '#14271E',
  '#49391E': '#30220D',
  '#482929': '#301515',
  '#29343D': '#17212B',

  // Bordas
  '#40534C': '#C5DED4',
  '#31403C': '#C5DED4',

  // Textos
  '#EDF3F1': '#FFFFFF',
  '#FFFFFF': '#FFFFFF',
  '#A9B6B2': '#E0ECE7',
  '#B5C1CE': '#E0ECE7',
  '#64748B': '#E0ECE7',
  '#713333': '#FFB3B3',
  '#B7791F': '#FFE09A',
  '#237A4B': '#A8F0BC',
  '#B83232': '#FFAAAA',

  // Destaques
  '#27836F': '#A8FFE8',
  '#397F78': '#A8FFE8',
  '#003F3A': '#A8FFE8',
  '#7FC1B4': '#A8FFE8',
  '#7BC99A': '#A8F0BC',
  '#FF8A8A': '#FFAAAA',
  '#D65B5B': '#FFAAAA',
};

// =====================================================
// AJUSTE DE CORES E BORDAS
// =====================================================

function ajustarEstiloVisual(
  estilo,
  altoContraste,
  temaEscuro
) {
  const estiloBase = StyleSheet.flatten(estilo) || {};
  const estiloAjustado = { ...estiloBase };

  const ajustarCor = (cor) => {
    if (typeof cor !== 'string') return cor;

    const normalizada = cor.toUpperCase();

    // TEMA ESCURO
    if (temaEscuro) {
      const corEscura =
        CORES_TEMA_ESCURO[normalizada] || normalizada;

      // ALTO CONTRASTE NO TEMA ESCURO
      if (altoContraste) {
        return (
          CORES_ALTO_CONTRASTE_ESCURO[corEscura] ||
          corEscura
        );
      }

      return corEscura;
    }

    // ALTO CONTRASTE NO TEMA CLARO
    if (altoContraste) {
      return (
        CORES_ALTO_CONTRASTE_CLARO[normalizada] ||
        normalizada
      );
    }

    return cor;
  };

  if (estiloAjustado.color) {
    estiloAjustado.color = ajustarCor(
      estiloAjustado.color
    );
  }

  if (estiloAjustado.backgroundColor) {
    estiloAjustado.backgroundColor = ajustarCor(
      estiloAjustado.backgroundColor
    );
  }

  if (estiloAjustado.borderColor) {
    estiloAjustado.borderColor = ajustarCor(
      estiloAjustado.borderColor
    );
  }

  // DESTACAR SUPERFÍCIES REAIS NO ALTO CONTRASTE
  const possuiSuperficie =
    typeof estiloBase.backgroundColor === 'string' &&
    typeof estiloBase.borderRadius === 'number' &&
    estiloBase.borderRadius >= 8 &&
    estiloBase.borderRadius <= 16 &&
    estiloBase.padding !== undefined;

  if (altoContraste && possuiSuperficie) {
    estiloAjustado.borderWidth = 2;

    estiloAjustado.borderColor = temaEscuro
      ? '#C5DED4'
      : '#000000';
  }

  return estiloAjustado;
}

// =====================================================
// AJUSTE DE ACESSIBILIDADE DO TEXTO
// =====================================================

function ajustarEstiloTexto(
  estilo,
  tamanhoTexto,
  altoContraste,
  temaEscuro
) {
  const estiloBase = StyleSheet.flatten(estilo) || {};

  const estiloVisual = ajustarEstiloVisual(
    estiloBase,
    altoContraste,
    temaEscuro
  );

  if (
    tamanhoTexto !== 'aumentado' ||
    typeof estiloBase.fontSize !== 'number'
  ) {
    return estiloVisual;
  }

  return {
    ...estiloVisual,
    fontSize: Math.round(estiloBase.fontSize * 1.2),

    ...(typeof estiloBase.lineHeight === 'number'
      ? {
          lineHeight: Math.round(
            estiloBase.lineHeight * 1.2
          ),
        }
      : {}),
  };
}

// =====================================================
// FORMATAÇÃO E HORÁRIO DO AGENDAMENTO
// =====================================================

function formatarData(data) {
  if (!data) return '';

  const [ano, mes, dia] = data.split('-');

  return `${dia}/${mes}/${ano}`;
}

function formatarValor(valor) {
  if (
    valor === null ||
    valor === undefined ||
    valor === ''
  ) {
    return null;
  }

  const numero = Number(valor);

  if (!Number.isFinite(numero)) {
    return null;
  }

  return numero.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

function obterDataHoraAgendamento(data, horario) {
  if (!data || !horario) return null;

  const [ano, mes, dia] = data.split('-').map(Number);
  const [hora, minuto] = horario.split(':').map(Number);

  if (
    !ano ||
    !mes ||
    !dia ||
    Number.isNaN(hora) ||
    Number.isNaN(minuto)
  ) {
    return null;
  }

  const resultado = new Date(
    ano,
    mes - 1,
    dia,
    hora,
    minuto,
    0,
    0
  );

  if (Number.isNaN(resultado.getTime())) {
    return null;
  }

  return resultado;
}

// =====================================================
// VERIFICAÇÃO DO ATENDIMENTO EM ANDAMENTO
// =====================================================

function atendimentoEmAndamento(agendamento, agora) {
  if (
    agendamento.status !== 'confirmado' ||
    !agendamento.data ||
    !agendamento.hora_inicio ||
    !agendamento.hora_fim
  ) {
    return false;
  }

  const inicio = obterDataHoraAgendamento(
    agendamento.data,
    agendamento.hora_inicio
  );

  const fim = obterDataHoraAgendamento(
    agendamento.data,
    agendamento.hora_fim
  );

  if (!inicio || !fim || fim <= inicio) {
    return false;
  }

  return agora >= inicio && agora < fim;
}

// =====================================================
// TRADUÇÃO DO STATUS
// =====================================================

function obterStatus(agendamento, agora) {
  if (atendimentoEmAndamento(agendamento, agora)) {
    return {
      texto: 'Em andamento',
      cor: '#27836F',
      fundo: '#E2F5E9',
    };
  }

  const statusMap = {
    aguardando_confirmacao: {
      texto: 'Aguardando confirmação',
      cor: '#B7791F',
      fundo: '#FFF4D6',
    },

    confirmado: {
      texto: 'Confirmado',
      cor: '#237A4B',
      fundo: '#E2F5E9',
    },

    recusado: {
      texto: 'Recusado',
      cor: '#B83232',
      fundo: '#FCE8E8',
    },

    cancelado: {
      texto: 'Cancelado',
      cor: '#64748B',
      fundo: '#E9EEF3',
    },

    realizado: {
      texto: 'Realizado',
      cor: '#237A4B',
      fundo: '#E2F5E9',
    },

    faltou: {
      texto: 'Faltou',
      cor: '#B83232',
      fundo: '#FCE8E8',
    },
  };

  return (
    statusMap[agendamento.status] || {
      texto: agendamento.status,
      cor: '#64748B',
      fundo: '#E9EEF3',
    }
  );
}

// =====================================================
// TELA MEUS AGENDAMENTOS
// =====================================================

export default function MeusAgendamentos({
  agendamentos,
  carregando,
  onCancelar,
  onReagendar,
  cancelandoId,
  onVoltar,
  tamanhoTexto = 'normal',
  altoContraste = false,
  temaEscuro = false,

  leituraEmVozAlta = false,
  onLerTexto,
  onPararLeitura,
}) {
  // =====================================================
  // ATUALIZAÇÃO AUTOMÁTICA DO HORÁRIO
  // =====================================================

  const [agora, setAgora] = useState(() => new Date());
  const [filtroStatus, setFiltroStatus] = useState('todos');

  // Opções do filtro, na ordem em que aparecem na tela.
  const FILTROS_STATUS = [
    { valor: 'todos', nome: 'Todos' },
    { valor: 'aguardando_confirmacao', nome: 'Aguardando' },
    { valor: 'confirmado', nome: 'Confirmado' },
    { valor: 'realizado', nome: 'Realizado' },
    { valor: 'faltou', nome: 'Faltou' },
    { valor: 'cancelado', nome: 'Cancelado' },
    { valor: 'recusado', nome: 'Recusado' },
  ];

  useEffect(() => {
    const intervalo = setInterval(() => {
      setAgora(new Date());
    }, 30000);

    return () => clearInterval(intervalo);
  }, []);

  // =====================================================
  // HELPERS VISUAIS
  // =====================================================

  const texto = (estilo) =>
    ajustarEstiloTexto(
      estilo,
      tamanhoTexto,
      altoContraste,
      temaEscuro
    );

  const visual = (estilo) =>
    ajustarEstiloVisual(
      estilo,
      altoContraste,
      temaEscuro
    );

  const corVisual = (cor) => {
    if (typeof cor !== 'string') return cor;

    const normalizada = cor.toUpperCase();

    if (temaEscuro) {
      const corEscura =
        CORES_TEMA_ESCURO[normalizada] || normalizada;

      if (altoContraste) {
        return (
          CORES_ALTO_CONTRASTE_ESCURO[corEscura] ||
          corEscura
        );
      }

      return corEscura;
    }

    if (altoContraste) {
      return (
        CORES_ALTO_CONTRASTE_CLARO[normalizada] ||
        normalizada
      );
    }

    return cor;
  };

  // =====================================================
  // LEITURA EM VOZ ALTA
  // =====================================================

  const renderizarControlesLeitura = (conteudo) => {
    if (
      !leituraEmVozAlta ||
      !conteudo ||
      !onLerTexto
    ) {
      return null;
    }

    return (
      <View style={estilosLeitura.container}>
        <Pressable
          style={visual(estilosLeitura.botao)}
          onPress={() => onLerTexto(conteudo)}
          accessibilityRole="button"
          accessibilityLabel="Ouvir conteúdo"
        >
          <Ionicons
            name="volume-high-outline"
            size={17}
            color={corVisual('#003F3A')}
          />

          <TextoNativo
            style={texto(estilosLeitura.textoBotao)}
          >
            Ouvir
          </TextoNativo>
        </Pressable>

        <Pressable
          style={visual(estilosLeitura.botao)}
          onPress={onPararLeitura}
          accessibilityRole="button"
          accessibilityLabel="Parar leitura"
        >
          <Ionicons
            name="stop-circle-outline"
            size={17}
            color={corVisual('#003F3A')}
          />

          <TextoNativo
            style={texto(estilosLeitura.textoBotao)}
          >
            Parar
          </TextoNativo>
        </Pressable>
      </View>
    );
  };

  // =====================================================
  // CANCELAMENTO
  // =====================================================

  const confirmarCancelamento = (agendamento) => {
    Alert.alert(
      'Cancelar agendamento',
      'Deseja realmente cancelar este atendimento? O horário ficará disponível novamente.',
      [
        {
          text: 'Voltar',
          style: 'cancel',
        },
        {
          text: 'Cancelar agendamento',
          style: 'destructive',
          onPress: () => onCancelar(agendamento.id),
        },
      ]
    );
  };

  // =====================================================
  // BOTÃO VOLTAR
  // =====================================================

  const renderizarBotaoVoltar = () => (
    <Pressable
      style={styles.botaoVoltar}
      onPress={onVoltar}
      accessibilityRole="button"
      accessibilityLabel="Voltar ao perfil"
    >
      <Ionicons
        name="arrow-back"
        size={20}
        color={corVisual('#27836F')}
      />

      <TextoNativo
        style={texto(styles.textoBotaoVoltar)}
      >
        Voltar ao perfil
      </TextoNativo>
    </Pressable>
  );

  // =====================================================
  // CARREGAMENTO
  // =====================================================

  if (carregando) {
    return (
      <ScrollView
  style={{ flex: 1, backgroundColor: corVisual('#F5F9F7') }}
  contentContainerStyle={[
    visual(styles.centralizado),
    { flexGrow: 1 },
  ]}
  showsVerticalScrollIndicator={false}
>
        {renderizarBotaoVoltar()}

        <ActivityIndicator
          size="large"
          color={corVisual('#27836F')}
        />

        <TextoNativo
          style={texto(styles.textoCarregando)}
        >
          Carregando seus agendamentos...
        </TextoNativo>

        {renderizarControlesLeitura(
          'Carregando seus agendamentos. Aguarde enquanto suas solicitações e atendimentos são consultados.'
        )}
      </ScrollView>
    );
  }

  // =====================================================
  // FILTRO POR STATUS
  // =====================================================

  const contarPorStatus = (valor) =>
    valor === 'todos'
      ? agendamentos.length
      : agendamentos.filter((item) => item.status === valor).length;

  const agendamentosFiltrados =
    filtroStatus === 'todos'
      ? agendamentos
      : agendamentos.filter((item) => item.status === filtroStatus);

  // =====================================================
  // NENHUM AGENDAMENTO
  // =====================================================

 if (!agendamentos || agendamentos.length === 0) {
  return (
    <ScrollView
      style={visual(styles.container)}
      contentContainerStyle={{ flexGrow: 1, paddingBottom: 30 }}
      showsVerticalScrollIndicator={false}
    >
      {renderizarBotaoVoltar()}

      <TextoNativo style={texto(styles.titulo)}>
        Meus agendamentos
      </TextoNativo>

      {renderizarControlesLeitura(
        'Meus agendamentos.'
      )}

      <View style={visual(styles.vazio)}>
        <TextoNativo
          style={texto(styles.iconeVazio)}
        >
          📅
        </TextoNativo>

        <TextoNativo
          style={texto(styles.tituloVazio)}
        >
          Nenhum agendamento encontrado
        </TextoNativo>

        <TextoNativo
          style={texto(styles.textoVazio)}
        >
          Quando você solicitar um atendimento, ele aparecerá aqui.
        </TextoNativo>

        {renderizarControlesLeitura(
          'Nenhum agendamento encontrado. Quando você solicitar um atendimento, ele aparecerá aqui.'
        )}
      </View>
    </ScrollView>
  );
}

  // =====================================================
  // LISTA DE AGENDAMENTOS
  // =====================================================

  return (
  <ScrollView
    style={visual(styles.container)}
    contentContainerStyle={{ paddingBottom: 30 }}
    showsVerticalScrollIndicator={false}
  >
      {renderizarBotaoVoltar()}

      <TextoNativo style={texto(styles.titulo)}>
        Meus agendamentos
      </TextoNativo>

      <TextoNativo style={texto(styles.subtitulo)}>
        Acompanhe suas solicitações e atendimentos.
      </TextoNativo>

      {renderizarControlesLeitura(
        'Meus agendamentos. Acompanhe suas solicitações e atendimentos.'
      )}

      <View style={styles.areaFiltros}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.listaFiltros}
        >
        {FILTROS_STATUS.map((item) => {
          const ativo = filtroStatus === item.valor;
          const quantidade = contarPorStatus(item.valor);

          return (
            <Pressable
              key={item.valor}
              onPress={() => setFiltroStatus(item.valor)}
              accessibilityRole="button"
              accessibilityState={{ selected: ativo }}
              accessibilityLabel={`${item.nome}, ${quantidade} agendamento(s)`}
              style={[
                visual(styles.botaoFiltro),
                ativo && styles.botaoFiltroAtivo,
              ]}
            >
              <TextoNativo
                numberOfLines={1}
                style={[
                  texto(styles.textoFiltro),
                  ativo && styles.textoFiltroAtivo,
                ]}
              >
                {item.nome} ({quantidade})
              </TextoNativo>
            </Pressable>
          );
          })}
        </ScrollView>
      </View>

      {agendamentosFiltrados.map((agendamento) => {
        const status = obterStatus(agendamento, agora);

        const permiteCancelar = [
          'aguardando_confirmacao',
          'confirmado',
        ].includes(agendamento.status);

        const cancelando =
          cancelandoId === agendamento.id;

        const dataFormatada = formatarData(
          agendamento.data
        );

        const valorFormatado = formatarValor(
          agendamento.valor
        );

        const horarioInicio =
          agendamento.hora_inicio?.slice(0, 5) || '';

        const horarioFim =
          agendamento.hora_fim?.slice(0, 5) || '';

        const horario =
          `${horarioInicio} às ${horarioFim}`;

        const atendimentoEmCasa =
          agendamento.local_atendimento === 'domicilio';

        const local = atendimentoEmCasa
          ? 'Atendimento em domicílio'
          : 'Atendimento na clínica';

        const nomesDependentes = Array.isArray(
          agendamento.nomes_dependentes
        )
          ? agendamento.nomes_dependentes
          : [];

        const textoResumo = [
          `Serviço: ${agendamento.servico_nome || 'Não informado'}.`,
          `Status: ${status.texto}.`,
          `Data: ${dataFormatada}.`,
          `Horário: ${horario}.`,
          `Local: ${local}.`,

          nomesDependentes.length > 0
            ? `Dependentes: ${nomesDependentes.join(', ')}.`
            : '',

          agendamento.endereco
            ? `Endereço: ${agendamento.endereco}.`
            : '',

          valorFormatado
            ? `Valor do atendimento: ${valorFormatado}.`
            : '',

          agendamento.motivo_recusa
            ? `Motivo da recusa: ${agendamento.motivo_recusa}.`
            : '',
        ]
          .filter(Boolean)
          .join(' ');

        return (
          <View
            key={agendamento.id}
            style={visual(styles.card)}
          >
            {/* CABEÇALHO DO CARD */}

            <View style={styles.cabecalhoCard}>
              <View style={styles.cabecalhoServico}>
                <TextoNativo
                  style={texto(styles.servico)}
                >
                  {agendamento.servico_nome || 'Atendimento'}
                </TextoNativo>
              </View>

              <View
                style={[
                  visual(styles.status),
                  {
                    backgroundColor: corVisual(status.fundo),
                  },
                ]}
              >
                <View
                  style={[
                    styles.indicadorStatus,
                    {
                      backgroundColor: corVisual(status.cor),
                    },
                  ]}
                />

                <TextoNativo
                  style={[
                    texto(styles.textoStatus),
                    {
                      color: corVisual(status.cor),
                    },
                  ]}
                >
                  {status.texto}
                </TextoNativo>
              </View>
            </View>

            {renderizarControlesLeitura(textoResumo)}

            {/* DATA E HORÁRIO */}

            <View style={visual(styles.blocoData)}>
              <View style={styles.linhaData}>
                <Ionicons
                  name="calendar-outline"
                  size={19}
                  color={corVisual('#27836F')}
                />

                <TextoNativo
                  style={texto(styles.dataAgendamento)}
                >
                  {dataFormatada}
                </TextoNativo>
              </View>

              <View style={styles.linhaData}>
                <Ionicons
                  name="time-outline"
                  size={19}
                  color={corVisual('#27836F')}
                />

                <TextoNativo
                  style={texto(styles.horarioAgendamento)}
                >
                  {horario}
                </TextoNativo>
              </View>
            </View>

{/* PROFISSIONAL RESPONSÁVEL */}

<View style={styles.blocoProfissional}>
  <FotoProfissionalAgendamento
  caminho={agendamento.profissional_foto}
  corVisual={corVisual}
/>

  <View style={styles.dadosProfissional}>
    <TextoNativo style={texto(styles.rotuloProfissional)}>
      Profissional responsável
    </TextoNativo>

    <TextoNativo style={texto(styles.nomeProfissional)}>
      {agendamento.profissional_nome || 'Aguardando definição'}
    </TextoNativo>
  </View>
</View>

            {/* INFORMAÇÕES DO ATENDIMENTO */}

            <View style={styles.informacoesCard}>
              {nomesDependentes.length > 0 ? (
                <View style={styles.itemInformacao}>
                  <Ionicons
                    name="people-outline"
                    size={18}
                    color={corVisual('#64748B')}
                  />

                  <TextoNativo
                    style={texto(styles.textoInformacao)}
                  >
                    {nomesDependentes.join(', ')}
                  </TextoNativo>
                </View>
              ) : null}

              <View style={styles.itemInformacao}>
                <Ionicons
                  name="location-outline"
                  size={18}
                  color={corVisual('#64748B')}
                />

                <TextoNativo
                  style={texto(styles.textoInformacao)}
                >
                  {local}
                </TextoNativo>
              </View>

              {atendimentoEmCasa && agendamento.endereco ? (
                <View style={styles.itemInformacao}>
                  <Ionicons
                    name="navigate-outline"
                    size={18}
                    color={corVisual('#64748B')}
                  />

                  <TextoNativo
                    style={texto(styles.textoInformacao)}
                  >
                    {agendamento.endereco}
                  </TextoNativo>
                </View>
              ) : null}

              {valorFormatado ? (
                <View style={styles.itemInformacao}>
                  <Ionicons
                    name="cash-outline"
                    size={18}
                    color={corVisual('#27836F')}
                  />

                  <TextoNativo
                    style={texto(styles.valorAgendamento)}
                  >
                    {valorFormatado}
                  </TextoNativo>
                </View>
              ) : null}
            </View>

            {/* MOTIVO DA RECUSA */}

            {agendamento.motivo_recusa ? (
              <View style={visual(styles.blocoRecusa)}>
                <TextoNativo
                  style={texto(styles.tituloRecusa)}
                >
                  Motivo da recusa
                </TextoNativo>

                <TextoNativo
                  style={texto(styles.textoRecusa)}
                >
                  {agendamento.motivo_recusa}
                </TextoNativo>
              </View>
            ) : null}

            {/* BOTÃO DE CANCELAMENTO */}

            {permiteCancelar ? (
              <Pressable
                style={visual([
                  styles.botaoCancelar,
                  cancelando && styles.botaoDesabilitado,
                ])}
                disabled={cancelando}
                onPress={() =>
                  confirmarCancelamento(agendamento)
                }
                accessibilityRole="button"
                accessibilityLabel={`Cancelar agendamento de ${agendamento.servico_nome}`}
              >
                {cancelando ? (
                  <ActivityIndicator
                    color={corVisual('#B83232')}
                  />
                ) : (
                  <>
                    <Ionicons
                      name="close-circle-outline"
                      size={18}
                      color={corVisual('#B83232')}
                    />

                    <TextoNativo
                      style={texto(styles.textoBotaoCancelar)}
                    >
                      Cancelar agendamento
                    </TextoNativo>
                  </>
                )}
              </Pressable>
            ) : null}

            {/* BOTÃO DE REAGENDAMENTO */}

            {!permiteCancelar ? (
              <Pressable
                style={visual([
                  styles.botaoCancelar,
                  styles.botaoReagendar,
                ])}
                onPress={() => onReagendar(agendamento)}
                accessibilityRole="button"
                accessibilityLabel={`Agendar novamente ${agendamento.servico_nome}`}
              >
                <Ionicons
                  name="calendar-outline"
                  size={18}
                  color={corVisual('#397F78')}
                />

                <TextoNativo
                  style={texto(styles.textoBotaoReagendar)}
                >
                  Agendar novamente
                </TextoNativo>
              </Pressable>
            ) : null}
          </View>
        );
      })}
    </ScrollView>
  );
}

function FotoProfissionalAgendamento({ caminho, corVisual }) {
  const url = useUrlFoto(caminho);

  if (url) {
    return (
      <Image
        source={{ uri: url }}
        style={styles.fotoProfissional}
        resizeMode="cover"
      />
    );
  }

  return (
    <View style={styles.iconeProfissional}>
      <Ionicons
        name="person-outline"
        size={22}
        color={corVisual('#27836F')}
      />
    </View>
  );
}

// =====================================================
// ESTILOS DA TELA
// =====================================================

const styles = StyleSheet.create({
  areaFiltros: {
  minHeight: 54,
  marginTop: 2,
  marginBottom: 14,
  overflow: 'visible',
},

  listaFiltros: {
    gap: 8,
    paddingVertical: 4,
    paddingRight: 8,
    alignItems: 'center',
  },

  botaoFiltro: {
    width: 120,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    flexGrow: 0,
    flexShrink: 0,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: '#E3ECE8',
    backgroundColor: '#F4F8F6',
  },

  botaoFiltroAtivo: {
    backgroundColor: '#397F78',
    borderColor: '#397F78',
  },

  textoFiltro: {
    fontSize: 12,
    fontWeight: '600',
    color: '#244B43',
  },

  textoFiltroAtivo: {
    color: '#FFFFFF',
  },

  container: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 20,
    backgroundColor: '#F5F9F7',
  },

  centralizado: {
    flex: 1,
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F9F7',
  },

  botaoVoltar: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 4,
    marginBottom: 14,
    gap: 6,
  },

  textoBotaoVoltar: {
    color: '#27836F',
    fontSize: 15,
    fontWeight: '700',
  },

  textoCarregando: {
    marginTop: 12,
    color: '#64748B',
    fontSize: 14,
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
  },

  vazio: {
    alignItems: 'center',
    backgroundColor: '#F4F8F6',
    borderRadius: 16,
    padding: 28,
    marginTop: 20,
  },

  iconeVazio: {
    fontSize: 38,
    marginBottom: 12,
  },

  tituloVazio: {
    fontSize: 17,
    fontWeight: '700',
    color: '#244B43',
    textAlign: 'center',
  },

  textoVazio: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 21,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 17,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#E3ECE8',
  },

  cabecalhoCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    gap: 10,
  },

  cabecalhoServico: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },

  servico: {
    fontSize: 18,
    fontWeight: '700',
    color: '#244B43',
  },

  status: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
  },

  indicadorStatus: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  textoStatus: {
    fontSize: 12,
    fontWeight: '700',
  },

  blocoData: {
    backgroundColor: '#EAF6F3',
    borderRadius: 12,
    padding: 13,
    gap: 10,
    marginBottom: 15,
  },

  linhaData: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  dataAgendamento: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: '#244B43',
  },

  horarioAgendamento: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#397F78',
  },
blocoProfissional: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 12,
  marginBottom: 16,
},

fotoProfissional: {
  width: 46,
  height: 46,
  borderRadius: 23,
  backgroundColor: '#EAF6F3',
},

iconeProfissional: {
  width: 46,
  height: 46,
  borderRadius: 23,
  backgroundColor: '#EAF6F3',
  alignItems: 'center',
  justifyContent: 'center',
},

dadosProfissional: {
  flex: 1,
  gap: 3,
},

rotuloProfissional: {
  fontSize: 12,
  color: '#64748B',
},

nomeProfissional: {
  fontSize: 14,
  fontWeight: '700',
  color: '#244B43',
},
  informacoesCard: {
    gap: 13,
  },

  itemInformacao: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },

  textoInformacao: {
    flex: 1,
    fontSize: 14,
    color: '#263B36',
    lineHeight: 20,
  },

  valorAgendamento: {
    flex: 1,
    fontSize: 14,
    color: '#397F78',
    fontWeight: '700',
  },

  blocoRecusa: {
    backgroundColor: '#FCE8E8',
    borderRadius: 10,
    padding: 12,
    marginTop: 16,
  },

  tituloRecusa: {
    color: '#B83232',
    fontWeight: '700',
    fontSize: 14,
    marginBottom: 5,
  },

  textoRecusa: {
    color: '#713333',
    fontSize: 14,
    lineHeight: 20,
  },

  botaoCancelar: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 7,
    borderWidth: 1,
    borderColor: '#D65B5B',
    borderRadius: 10,
    padding: 13,
    marginTop: 18,
  },

  botaoDesabilitado: {
    opacity: 0.5,
  },

  textoBotaoCancelar: {
    color: '#B83232',
    fontSize: 14,
    fontWeight: '700',
  },

  botaoReagendar: {
    marginTop: 8,
    borderColor: '#397F78',
  },

  textoBotaoReagendar: {
    color: '#397F78',
  },
});

// =====================================================
// ESTILOS DA LEITURA EM VOZ ALTA
// =====================================================

const estilosLeitura = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
    marginBottom: 12,
  },

  botao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#EAF6F3',
  },

  textoBotao: {
    fontSize: 12,
    fontWeight: '600',
    color: '#003F3A',
  },
});

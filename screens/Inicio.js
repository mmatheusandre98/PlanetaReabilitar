import React, { useMemo, useEffect, useState } from 'react';

import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Pressable,
  Image,
  ActivityIndicator,
  StyleSheet,
  Linking,
  Alert,
} from 'react-native';

import { Image as ExpoImage } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useUrlFoto } from '../utils/fotos';

import {
  corDoTema,
  cardDoTema,
  caixaDoTema,
} from '../utils/tema';

import styles from '../styles/estilos';
// =====================================================
// PALETAS DE ALTO CONTRASTE
// =====================================================

const CORES_ALTO_CONTRASTE_CLARO = {
  '#EAF6F3': '#FFFFFF',
  '#EAF2F0': '#FFFFFF',
  '#DCEFE9': '#FFFFFF',
  '#D1EAE3': '#FFFFFF',
  '#D5E8E2': '#FFFFFF',
  '#DCEBE6': '#FFFFFF',
  '#DFECE7': '#FFFFFF',
  '#E7EFEC': '#FFFFFF',
  '#C8E4DB': '#FFFFFF',
  '#75B9A9': '#003F3A',
  '#91A9A3': '#222222',
  '#8A9B97': '#222222',
  '#718C87': '#222222',
  '#397F78': '#003F3A',
  '#315B57': '#000000',
  '#244B47': '#000000',
  '#B7791F': '#6B3D00',
  '#555555': '#000000',
  '#333333': '#000000',
};

const CORES_ALTO_CONTRASTE_ESCURO = {
  '#EAF6F3': '#FFFFFF',
  '#EAF2F0': '#FFFFFF',
  '#DCEFE9': '#FFFFFF',
  '#D1EAE3': '#FFFFFF',
  '#D5E8E2': '#FFFFFF',
  '#DCEBE6': '#FFFFFF',
  '#DFECE7': '#FFFFFF',
  '#E7EFEC': '#FFFFFF',
  '#C8E4DB': '#FFFFFF',
  '#75B9A9': '#7FFFD4',
  '#91A9A3': '#E0ECE7',
  '#8A9B97': '#E0ECE7',
  '#718C87': '#E0ECE7',
  '#397F78': '#7FFFD4',
  '#315B57': '#FFFFFF',
  '#244B47': '#FFFFFF',
  '#B7791F': '#FFD27A',
  '#555555': '#FFFFFF',
  '#333333': '#FFFFFF',
};

// =====================================================
// CORES DE DESTAQUE
// =====================================================

const CORES_DESTAQUE = [
  '#397F78',
  '#27836F',
  '#75B9A9',
  '#8BC7BD',
  '#237A4B',
  '#00574F',
];

const CORES_DESTAQUE_CLARO = '#003F3A';
const CORES_DESTAQUE_ESCURO = '#7FFFD4';

// =====================================================
// FUNÇÕES DE ACESSIBILIDADE
// =====================================================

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
      ? {
          lineHeight: Math.round(estiloBase.lineHeight * 1.2),
        }
      : {}),
  };
}

function obterLuminancia(cor) {
  if (typeof cor !== 'string') return null;

  let hex = cor.replace('#', '');

  if (hex.length === 3) {
    hex = hex
      .split('')
      .map((letra) => letra + letra)
      .join('');
  }

  if (!/^[0-9A-Fa-f]{6}$/.test(hex)) {
    return null;
  }

  const valores = [
    parseInt(hex.substring(0, 2), 16),
    parseInt(hex.substring(2, 4), 16),
    parseInt(hex.substring(4, 6), 16),
  ].map((valor) => {
    const normalizado = valor / 255;

    return normalizado <= 0.03928
      ? normalizado / 12.92
      : Math.pow((normalizado + 0.055) / 1.055, 2.4);
  });

  return (
    0.2126 * valores[0] +
    0.7152 * valores[1] +
    0.0722 * valores[2]
  );
}

function obterCorTexto(corOriginal, temaEscuro, altoContraste) {
  if (typeof corOriginal !== 'string') {
    return temaEscuro ? '#FFFFFF' : '#244B43';
  }

  const original = corOriginal.toUpperCase();

  if (temaEscuro && altoContraste) {
    if (CORES_DESTAQUE.includes(original)) {
      return CORES_DESTAQUE_ESCURO;
    }

    if (original === '#B7791F') {
      return '#FFD27A';
    }

    return CORES_ALTO_CONTRASTE_ESCURO[original] || '#FFFFFF';
  }

  if (!temaEscuro && altoContraste) {
    if (CORES_DESTAQUE.includes(original)) {
      return CORES_DESTAQUE_CLARO;
    }

    if (original === '#B7791F') {
      return '#6B3D00';
    }

    if (original === '#FFFFFF') {
      return '#FFFFFF';
    }

    return CORES_ALTO_CONTRASTE_CLARO[original] || '#000000';
  }

  if (temaEscuro) {
    const corConvertida = corDoTema(original, true, false);
    const luminancia = obterLuminancia(corConvertida);

    if (luminancia !== null && luminancia < 0.35) {
      return '#EDF3F1';
    }

    return corConvertida || '#EDF3F1';
  }

  const corConvertida = corDoTema(original, false, false);
  const luminancia = obterLuminancia(corConvertida);

  if (luminancia !== null && luminancia > 0.78) {
    return '#244B43';
  }

  return corConvertida || '#244B43';
}

function ajustarCores(estilo, altoContraste, temaEscuro = false) {
  const estiloBase = StyleSheet.flatten(estilo) || {};

  if (!altoContraste) {
    return estiloBase;
  }

  const estiloAjustado = { ...estiloBase };

  const propriedadesDeFundo = ['backgroundColor'];

  const propriedadesDeBorda = [
    'borderColor',
    'borderTopColor',
    'borderBottomColor',
    'borderLeftColor',
    'borderRightColor',
  ];

  propriedadesDeFundo.forEach((propriedade) => {
    const valor = estiloAjustado[propriedade];

    if (typeof valor !== 'string') return;

    const corOriginal = valor.toUpperCase();

    if (
      temaEscuro &&
      [
        '#FFFFFF',
        '#EAF6F3',
        '#EAF2F0',
        '#DCEFE9',
        '#D1EAE3',
        '#D5E8E2',
        '#DCEBE6',
        '#DFECE7',
        '#E7EFEC',
        '#C8E4DB',
      ].includes(corOriginal)
    ) {
      estiloAjustado[propriedade] = '#111F1A';
    }

    if (!temaEscuro) {
      const luminancia = obterLuminancia(corOriginal);

      if (
        luminancia !== null &&
        luminancia > 0.85 &&
        corOriginal !== '#FFFFFF'
      ) {
        estiloAjustado[propriedade] = '#FFFFFF';
      }
    }
  });

  propriedadesDeBorda.forEach((propriedade) => {
    estiloAjustado[propriedade] = temaEscuro
      ? '#FFFFFF'
      : '#000000';
  });

  return estiloAjustado;
}

// =====================================================
// FUNÇÕES AUXILIARES
// =====================================================

function formatarData(data) {
  if (!data) return '';

  const [ano, mes, dia] = data.split('-').map(Number);

  if (!ano || !mes || !dia) return '';

  return new Date(ano, mes - 1, dia).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function formatarHorario(horario) {
  if (!horario) return '';

  return horario.slice(0, 5);
}

function obterNomeUsuario(usuarioLogado) {
  const nomeCompleto = usuarioLogado?.user_metadata?.nome;

  if (!nomeCompleto) return 'Bem-vindo(a)';

  return nomeCompleto.trim().split(' ')[0];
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
// COMPONENTE PRINCIPAL
// =====================================================

export default function Inicio({
  tamanhoTexto = 'normal',
  altoContraste = false,

  leituraEmVozAlta = false,
  onLerTexto,
  onPararLeitura,

 noticias = [],
eventos = [],
carregandoConteudos = false,
erroConteudos = null,
onTentarCarregarConteudos,
logoPlaneta,

  usuarioLogado,
  saudacaoVisivel,
  onFecharSaudacao,

  pacientes = [],
  carregandoPacientes = false,

  agendamentos = [],
  carregandoAgendamentos = false,

  onAbrirLogin,
  onAbrirCadastro,
  onAbrirAgenda,
  onAbrirPacientes,
  onAbrirAgendamentos,
  onAbrirNoticia,
  notificacoesNaoLidas = 0,
  onAbrirNotificacoes,
  onConfirmarPresenca,
  confirmandoPresencaId,
  temaEscuro = false,
}) {
  const usuarioAutenticado = !!usuarioLogado;
  const nomeUsuario = obterNomeUsuario(usuarioLogado);

  const [agora, setAgora] = useState(() => new Date());

  useEffect(() => {
    const intervalo = setInterval(() => {
      setAgora(new Date());
    }, 30000);

    return () => clearInterval(intervalo);
  }, []);

  // =====================================================
  // FUNÇÕES DE TEMA
  // =====================================================

  const visual = (estilo) =>
    ajustarCores(estilo, altoContraste, temaEscuro);

  const cartao = (estilo) => [
    visual(estilo),
    {
      backgroundColor: cardDoTema(temaEscuro, altoContraste),
      ...(altoContraste
        ? {
            borderWidth: 2,
            borderColor: temaEscuro ? '#FFFFFF' : '#000000',
          }
        : {}),
    },
  ];

  const caixa = (estilo) => [
    visual(estilo),
    {
      backgroundColor: caixaDoTema(temaEscuro, altoContraste),
      ...(altoContraste
        ? {
            borderWidth: 1,
            borderColor: temaEscuro ? '#FFFFFF' : '#000000',
          }
        : {}),
    },
  ];

  const texto = (estilo) => {
    const estiloBase = ajustarEstiloTexto(estilo, tamanhoTexto);
    const base = StyleSheet.flatten(estiloBase) || {};

    return {
      ...base,
      color: obterCorTexto(
        base.color,
        temaEscuro,
        altoContraste
      ),
    };
  };

  const cor = (original) =>
    obterCorTexto(original, temaEscuro, altoContraste);

  const textoBranco = (estilo) => ({
    ...texto(estilo),
    color: '#FFFFFF',
  });

  // =====================================================
  // LEITURA EM VOZ ALTA
  // =====================================================

  const renderizarControlesLeitura = (conteudo) => {
    if (!leituraEmVozAlta || !conteudo || !onLerTexto) {
      return null;
    }

    return (
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 14,
          marginTop: 10,
        }}
      >
        <TouchableOpacity
          onPress={() => onLerTexto(conteudo)}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Ouvir este conteúdo"
          style={[
            {
              flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              paddingVertical: 5,
              paddingHorizontal: 8,
              borderRadius: 8,
              borderWidth: altoContraste ? 1 : 0,
              borderColor: temaEscuro ? '#FFFFFF' : '#003F3A',
              backgroundColor: caixaDoTema(temaEscuro, altoContraste),
            },
          ]}
        >
          <Ionicons
            name="volume-high-outline"
            size={19}
            color={cor('#397F78')}
          />

          <Text style={texto({
            fontSize: 12,
            fontWeight: '600',
            color: '#397F78',
          })}>
            Ouvir
          </Text>
        </TouchableOpacity>

        {onPararLeitura ? (
          <TouchableOpacity
            onPress={onPararLeitura}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Interromper leitura"
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              paddingVertical: 5,
              paddingHorizontal: 8,
            }}
          >
            <Ionicons
              name="stop-circle-outline"
              size={19}
              color={cor('#718C87')}
            />

            <Text style={texto({
              fontSize: 12,
              color: '#718C87',
            })}>
              Parar
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>
    );
  };

  // =====================================================
  // NOTÍCIAS E EVENTOS
  // =====================================================

  const conteudos = useMemo(() => {
    const noticiasOrdenadas = (noticias || [])
      .filter((noticia) => noticia.ativo !== false)
      .map((noticia) => ({
        ...noticia,
        tipo: 'noticia',
        dataOrdenacao: noticia.data_publicacao
          ? new Date(noticia.data_publicacao).getTime()
          : 0,
      }))
      .sort((a, b) => b.dataOrdenacao - a.dataOrdenacao);

    const eventosFuturos = (eventos || [])
      .filter((evento) => {
        if (evento.ativo === false || !evento.data_evento) {
          return false;
        }

        const dataEvento = new Date(evento.data_evento);

        return (
          !Number.isNaN(dataEvento.getTime()) &&
          dataEvento.getTime() >= agora.getTime()
        );
      })
      .map((evento) => ({
        ...evento,
        tipo: 'evento',
        dataOrdenacao: new Date(evento.data_evento).getTime(),
      }))
      .sort((a, b) => a.dataOrdenacao - b.dataOrdenacao);

    // Primeiro os eventos futuros mais próximos.
    // Depois, as notícias mais recentes.
    return [...eventosFuturos, ...noticiasOrdenadas];
  }, [noticias, eventos, agora]);

  // =====================================================
  // IDENTIFICA O PRÓXIMO AGENDAMENTO
  // =====================================================

  const agendamentoExibido = useMemo(() => {
    if (!agendamentos || agendamentos.length === 0) {
      return null;
    }

    const agendamentosValidos = agendamentos
      .filter((agendamento) => {
        const statusValido =
          agendamento.status === 'confirmado' ||
          agendamento.status === 'aguardando_confirmacao';

        return (
          statusValido &&
          agendamento.data &&
          agendamento.hora_inicio
        );
      })
      .map((agendamento) => {
        const inicio = obterDataHoraAgendamento(
          agendamento.data,
          agendamento.hora_inicio
        );

        const fim = obterDataHoraAgendamento(
          agendamento.data,
          agendamento.hora_fim
        );

        return {
          ...agendamento,
          dataHoraInicio: inicio,
          dataHoraFim: fim,
        };
      })
      .filter((agendamento) => agendamento.dataHoraInicio);

    const atendimentoEmAndamento = agendamentosValidos
      .filter((agendamento) => {
        return (
          agendamento.dataHoraFim &&
          agora >= agendamento.dataHoraInicio &&
          agora < agendamento.dataHoraFim
        );
      })
      .sort((a, b) => (
        a.dataHoraInicio.getTime() - b.dataHoraInicio.getTime()
      ));

    if (atendimentoEmAndamento.length > 0) {
      return {
        agendamento: atendimentoEmAndamento[0],
        emAndamento: true,
      };
    }

    const agendamentosFuturos = agendamentosValidos
      .filter((agendamento) => agendamento.dataHoraInicio > agora)
      .sort((a, b) => (
        a.dataHoraInicio.getTime() - b.dataHoraInicio.getTime()
      ));

    if (agendamentosFuturos.length > 0) {
      return {
        agendamento: agendamentosFuturos[0],
        emAndamento: false,
      };
    }

    return null;
  }, [agendamentos, agora]);

const fotoProfissional = useUrlFoto(
  agendamentoExibido?.agendamento?.profissional_foto
);

  // =====================================================
  // CABEÇALHO
  // =====================================================

  const renderizarCabecalho = () => (
    <View style={visual(styles.header)}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          flex: 1,
        }}
      >
        <Image
          source={logoPlaneta}
          style={styles.logoImage}
          resizeMode="contain"
        />

        <View style={visual(styles.headerText)}>
          <Text style={texto(styles.logo)}>PLANETA</Text>
          <Text style={texto(styles.logoSub)}>
            REABILITAR SAÚDE
          </Text>
        </View>
      </View>

      {onAbrirNotificacoes ? (
        <TouchableOpacity
          onPress={onAbrirNotificacoes}
          style={[
            {
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingVertical: 8,
              paddingHorizontal: 10,
              borderRadius: 10,
            },
            caixa(styles.homeShortcutIcon),
          ]}
          accessibilityRole="button"
          accessibilityLabel={
            notificacoesNaoLidas > 0
              ? `Notificações, ${notificacoesNaoLidas} não lidas`
              : 'Notificações'
          }
        >
          <Ionicons
            name="notifications-outline"
            size={22}
            color={cor('#397F78')}
          />

          {notificacoesNaoLidas > 0 ? (
            <Text
              style={{
                fontSize: 13,
                fontWeight: '700',
                color: '#FFFFFF',
                backgroundColor: '#B83232',
                borderRadius: 10,
                paddingHorizontal: 7,
                paddingVertical: 1,
                overflow: 'hidden',
              }}
            >
              {notificacoesNaoLidas}
            </Text>
          ) : null}
        </TouchableOpacity>
      ) : null}
    </View>
  );

    const endereco =
    'Rua Caratuva, lote 17 - Jardim Sulacap, Rio de Janeiro - RJ';

  const abrirMapa = async () => {
    const url =
      'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(endereco);

    try {
      await Linking.openURL(url);
    } catch (error) {
      Alert.alert(
        'Não foi possível abrir',
        'Tente novamente mais tarde.'
      );
    }
  };
  // =====================================================
  // APRESENTAÇÃO PÚBLICA
  // =====================================================

  const renderizarApresentacaoPublica = () => (
    <>
      <View style={visual(styles.homePublicHero)}>
        <Text style={textoBranco(styles.homePublicTag)}>
          CUIDADO E REABILITAÇÃO
        </Text>

       <Text style={textoBranco(styles.homePublicTitle)}>
          Cuidar, reabilitar e transformar vidas.
        </Text>

        <Text style={textoBranco(styles.homePublicDescription)}>
          Conheça a Planeta Reabilitar Saúde e nossos atendimentos
          especializados, voltados à reabilitação, autonomia e qualidade
          de vida das pessoas.
        </Text>

        {renderizarControlesLeitura(
          'Cuidar, reabilitar e transformar vidas. Conheça a Planeta Reabilitar Saúde e nossos atendimentos especializados, voltados à reabilitação, autonomia e qualidade de vida das pessoas.'
        )}

        <View style={{ marginTop: 23, gap: 11 }}>
          <TouchableOpacity
            style={visual(styles.homePrimaryButton)}
            activeOpacity={0.85}
            onPress={onAbrirLogin}
          >
            <Ionicons
              name="log-in-outline"
              size={20}
              color={cor('#397F78')}
            />

            <Text style={texto(styles.homePrimaryButtonText)}>
              Entrar na minha conta
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={visual(styles.homeSecondaryButton)}
            activeOpacity={0.85}
            onPress={onAbrirCadastro}
          >
            <Text style={textoBranco(styles.homeSecondaryButtonText)}>
              Criar uma conta
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View
                style={[
          visual(styles.homePublicHero),
          { marginTop: 12 },
        ]}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Ionicons
            name="location-outline"
            size={22}
            color="#FFFFFF"
          />
          <Text
            style={textoBranco({
  fontSize: 16,
  fontWeight: '700',
  color: '#FFFFFF',
})}
          >
            Onde estamos
          </Text>
        </View>

        <Text
          style={[
  textoBranco({
    fontSize: 14,
    lineHeight: 21,
    color: '#FFFFFF',
  }),
  { marginTop: 9 },
]}
        >
          {endereco}
        </Text>

        <TouchableOpacity
          onPress={abrirMapa}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Ver localização da clínica no Google Maps"
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            marginTop: 13,
            paddingVertical: 11,
            paddingHorizontal: 12,
            borderRadius: 9,
            backgroundColor: temaEscuro
              ? altoContraste ? '#003F3A' : '#286C70'
              : altoContraste ? '#003F3A' : '#397F78',
          }}
        >
          <Ionicons name="map-outline" size={18} color="#FFFFFF" />

<Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '700' }}>
  Ver localização no mapa
</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  // =====================================================
  // SAUDAÇÃO
  // =====================================================

  const renderizarSaudacao = () => {
    if (!saudacaoVisivel) {
      return null;
    }

    return (
      <View style={visual(styles.homeGreeting)}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Text
            style={[
              texto(styles.homeGreetingLabel),
              !altoContraste && {
                color: '#FFFFFF',
                fontWeight: '700',
              },
              { flex: 1 },
            ]}
          >
            ÁREA DO RESPONSÁVEL
          </Text>

          <TouchableOpacity
            onPress={onFecharSaudacao}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Fechar saudação"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={{
              padding: 7,
              marginLeft: 10,
              borderRadius: 20,
              backgroundColor: temaEscuro ? '#40534C' : '#DCEBE6',
              borderWidth: 1,
              borderColor: temaEscuro ? '#A9B6B2' : '#718C87',
            }}
          >
            <Ionicons
              name="close"
              size={21}
              color={temaEscuro ? '#FFFFFF' : '#244B43'}
            />
          </TouchableOpacity>
        </View>

        <Text
          style={[
            texto(styles.homeGreetingTitle),
            !altoContraste && {
              color: '#FFFFFF',
              fontWeight: '800',
            },
          ]}
        >
          Olá, {nomeUsuario}!
        </Text>

        <Text
          style={[
            texto(styles.homeGreetingDescription),
            !altoContraste && {
              color: '#FFFFFF',
            },
          ]}
        >
          Que bom ter você por aqui. Acompanhe seus atendimentos
          e encontre tudo o que precisa.
        </Text>

        {renderizarControlesLeitura(
          `Olá, ${nomeUsuario}! Que bom ter você por aqui. Acompanhe seus atendimentos e encontre tudo o que precisa.`
        )}
      </View>
    );
  };

  // =====================================================
  // STATUS DO AGENDAMENTO
  // =====================================================

  const textoStatusAgendamento = (status) => {
    if (status === 'confirmado') {
      return 'Atendimento confirmado';
    }

    if (status === 'aguardando_confirmacao') {
      return 'Aguardando confirmação';
    }

    return 'Agendamento';
  };

  const corStatusAgendamento = (status) => {
    if (status === 'confirmado') {
      return cor('#397F78');
    }

    return cor('#B7791F');
  };

  // =====================================================
  // SEM AGENDAMENTO
  // =====================================================

  const renderizarSemAgendamento = () => (
    <View style={cartao(styles.homeAppointmentCard)}>
      <View style={caixa(styles.homeEmptyIcon)}>
        <Ionicons
          name="calendar-outline"
          size={25}
          color={cor('#397F78')}
        />
      </View>

      <Text style={texto(styles.homeEmptyTitle)}>
        Nenhum atendimento futuro
      </Text>

      <Text style={texto(styles.homeEmptyDescription)}>
        Você ainda não possui um atendimento futuro agendado.
        Que tal marcar o próximo?
      </Text>

      {renderizarControlesLeitura(
        'Nenhum atendimento futuro. Você ainda não possui um atendimento futuro agendado. Que tal marcar o próximo?'
      )}

      <TouchableOpacity
        style={visual(styles.homeFilledButton)}
        activeOpacity={0.85}
        onPress={onAbrirAgenda}
      >
        <Ionicons
          name="add-circle-outline"
          size={19}
          color="#FFFFFF"
        />

        <Text style={texto(styles.homeFilledButtonText)}>
          Agendar atendimento
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={{
          alignItems: 'center',
          marginTop: 14,
          paddingVertical: 3,
        }}
        activeOpacity={0.7}
        onPress={onAbrirAgendamentos}
      >
        <Text style={texto(styles.homeAppointmentLinkText)}>
          Consultar meus agendamentos
        </Text>
      </TouchableOpacity>
    </View>
  );

  // =====================================================
  // PRÓXIMO AGENDAMENTO
  // =====================================================

  const renderizarProximoAgendamento = () => {
    if (carregandoAgendamentos) {
      return (
        <View style={cartao(styles.homeLoadingCard)}>
          <ActivityIndicator
            size="small"
            color="#FFFFFF"
          />

          <Text style={texto(styles.homeLoadingText)}>
            Carregando seus agendamentos...
          </Text>
        </View>
      );
    }

    if (!agendamentoExibido) {
      return renderizarSemAgendamento();
    }

    const agendamento = agendamentoExibido.agendamento;
    const emAndamento = agendamentoExibido.emAndamento;

    const valorAgendamento =
      agendamento.valor !== null &&
      agendamento.valor !== undefined &&
      Number.isFinite(Number(agendamento.valor))
        ? Number(agendamento.valor).toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
          })
        : null;

    const atendimentoEmCasa =
      agendamento.local_atendimento === 'domicilio';

    const presencaJaConfirmada =
      !!agendamento.presenca_confirmada_em;

    const podeConfirmarPresenca =
      agendamento.status === 'confirmado' && !atendimentoEmCasa;

    const limiteConfirmacao = (() => {
      if (!agendamento.data) return null;

      const [ano, mes, dia] = agendamento.data.split('-').map(Number);

      return new Date(ano, mes - 1, dia, 16, 0, 0);
    })();

    const aberturaConfirmacao = (() => {
      if (!agendamento.data) return null;

      const [ano, mes, dia] = agendamento.data.split('-').map(Number);

      return new Date(ano, mes - 1, dia, 0, 0, 0);
    })();

    const dentroDoPrazo =
      aberturaConfirmacao &&
      limiteConfirmacao &&
      agora >= aberturaConfirmacao &&
      agora <= limiteConfirmacao;

    const confirmando =
      confirmandoPresencaId === agendamento.id;

    const botaoPresencaDesativado =
      !dentroDoPrazo || confirmando;

    const nomesDependentes = Array.isArray(
      agendamento.nomes_dependentes
    )
      ? agendamento.nomes_dependentes.join(', ')
      : '';

    const corStatus = emAndamento
      ? cor('#397F78')
      : corStatusAgendamento(agendamento.status);

    const tituloCard = emAndamento
      ? 'Seu atendimento atual'
      : 'Seu próximo atendimento';

    const textoCompletoAgendamento = [
      emAndamento
        ? 'Seu atendimento está em andamento.'
        : 'Seu próximo atendimento.',
      `Data: ${formatarData(agendamento.data)}.`,
      `Horário: ${formatarHorario(agendamento.hora_inicio)}.`,
      agendamento.hora_fim
        ? `Término previsto: ${formatarHorario(agendamento.hora_fim)}.`
        : '',
      `Serviço: ${agendamento.servico_nome || 'Atendimento'}.`,
      nomesDependentes
        ? `Dependentes: ${nomesDependentes}.`
        : '',
      atendimentoEmCasa
        ? 'Local: atendimento em domicílio.'
        : 'Local: atendimento na clínica.',
      atendimentoEmCasa && agendamento.endereco
        ? `Endereço: ${agendamento.endereco}.`
        : '',
      emAndamento
        ? 'Atendimento em andamento.'
        : `${textoStatusAgendamento(agendamento.status)}.`,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <View style={cartao(styles.homeAppointmentCard)}>
        <View
          style={[
            visual(styles.homeAppointmentHeader),
            {
              justifyContent: 'space-between',
              alignItems: 'center',
            },
          ]}
        >
          <Text style={texto(styles.homeAppointmentHeaderTitle)}>
            {tituloCard}
          </Text>

          <Ionicons
            name={emAndamento ? 'time' : 'calendar'}
            size={22}
            color={cor('#397F78')}
          />
        </View>

        {emAndamento ? (
          <View
            style={[
              caixa(styles.homeAppointmentInfo),
              {
                flexDirection: 'row',
                alignItems: 'center',
                alignSelf: 'flex-start',
                gap: 7,
                paddingVertical: 7,
                paddingHorizontal: 11,
                borderRadius: 20,
                marginBottom: 12,
              },
            ]}
          >
            <View
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: cor('#397F78'),
              }}
            />

            <Text style={texto({
              fontSize: 12,
              fontWeight: '700',
              color: '#397F78',
            })}>
              Em andamento
            </Text>
          </View>
        ) : null}

        <View style={caixa(styles.homeAppointmentDateBox)}>
          <Text style={texto(styles.homeAppointmentDate)}>
            {formatarData(agendamento.data)}
          </Text>

          <Text style={texto(styles.homeAppointmentTime)}>
            {formatarHorario(agendamento.hora_inicio)}
          </Text>

          {agendamento.hora_fim ? (
            <Text style={texto(styles.homeAppointmentEndTime)}>
              Até {formatarHorario(agendamento.hora_fim)}
            </Text>
          ) : null}
        </View>

        <Text style={texto(styles.homeAppointmentService)}>
  {agendamento.servico_nome || 'Atendimento'}
</Text>

<View
  style={{
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
    marginTop: 4,
  }}
>
  {fotoProfissional ? (
    <Image
      source={{ uri: fotoProfissional }}
      style={{
        width: 48,
        height: 48,
        borderRadius: 24,
      }}
    />
  ) : (
    <View
      style={{
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: caixaDoTema(temaEscuro, altoContraste),
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Ionicons
        name="person-outline"
        size={25}
        color={cor('#397F78')}
      />
    </View>
  )}

  <View style={{ flex: 1 }}>
    <Text style={texto({
      fontSize: 11,
      color: '#718C87',
      fontWeight: '600',
    })}>
      PROFISSIONAL RESPONSÁVEL
    </Text>

    <Text style={texto({
      fontSize: 14,
      fontWeight: '700',
      marginTop: 2,
    })}>
      {agendamento.profissional_nome || 'Profissional não informado'}
    </Text>
  </View>
</View>

        {nomesDependentes ? (
          <View style={visual(styles.homeAppointmentInfo)}>
            <Ionicons
              name="people-outline"
              size={17}
              color={cor('#718C87')}
            />

            <Text style={texto(styles.homeAppointmentInfoText)}>
              {nomesDependentes}
            </Text>
          </View>
        ) : null}

        <View style={visual(styles.homeAppointmentInfo)}>
          <Ionicons
            name="location-outline"
            size={17}
            color={cor('#718C87')}
          />

          <Text style={texto(styles.homeAppointmentInfoText)}>
            {atendimentoEmCasa
              ? 'Atendimento em domicílio'
              : 'Atendimento na clínica'}
          </Text>
        </View>

        {atendimentoEmCasa && agendamento.endereco ? (
          <Text
            style={[
              texto(styles.homeAppointmentInfoText),
              { marginBottom: 10 },
            ]}
          >
            {agendamento.endereco}
          </Text>
        ) : null}

        {valorAgendamento && (
          <View style={visual(styles.homeAppointmentInfo)}>
            <Ionicons
              name="cash-outline"
              size={17}
              color={cor('#397F78')}
            />

            <Text style={texto(styles.homeAppointmentInfoText)}>
              Valor: {valorAgendamento}
            </Text>
          </View>
        )}

        {!emAndamento ? (
          <View style={visual(styles.homeAppointmentStatus)}>
            <View
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: corStatus,
              }}
            />

            <Text
              style={[
                texto(styles.homeAppointmentStatusText),
                { color: corStatus },
              ]}
            >
              {textoStatusAgendamento(agendamento.status)}
            </Text>
          </View>
        ) : null}

        {renderizarControlesLeitura(textoCompletoAgendamento)}

        {/* CONFIRMAÇÃO DE PRESENÇA */}
        {podeConfirmarPresenca && !presencaJaConfirmada ? (
          <>
            <Text
              style={texto({
                fontSize: 12,
                color: '#64748B',
                marginBottom: 8,
              })}
            >
              {dentroDoPrazo
                ? 'Confirme sua presença até as 16h do dia do atendimento.'
                : agora < aberturaConfirmacao
                  ? 'A confirmação de presença abre no dia do atendimento.'
                  : 'O prazo para confirmar presença já passou.'}
            </Text>

            <Pressable
              style={[
                {
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 7,
                  paddingVertical: 11,
                  paddingHorizontal: 12,
                  borderRadius: 9,
                  borderWidth: altoContraste ? 2 : 1,
                  marginBottom: 10,
                },
                botaoPresencaDesativado
                  ? {
                      backgroundColor: temaEscuro
                        ? '#1A2420'
                        : '#E5E7E6',
                      borderColor: temaEscuro
                        ? '#65716C'
                        : '#A0A7A3',
                      opacity: 0.55,
                    }
                  : {
                      backgroundColor: temaEscuro
                        ? '#263B32'
                        : '#E2F5E9',
                      borderColor: cor('#237A4B'),
                      opacity: 1,
                    },
              ]}
              disabled={botaoPresencaDesativado}
              onPress={() => onConfirmarPresenca(agendamento.id)}
              accessibilityRole="button"
              accessibilityState={{
                disabled: botaoPresencaDesativado,
              }}
              accessibilityLabel={
                botaoPresencaDesativado
                  ? 'Confirmação de presença indisponível'
                  : `Confirmar presença em ${agendamento.servico_nome}`
              }
            >
              {confirmando ? (
                <ActivityIndicator
                  size="small"
                  color={temaEscuro ? '#A9B6B2' : '#68736E'}
                />
              ) : (
                <>
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={19}
                    color={
                      botaoPresencaDesativado
                        ? temaEscuro
                          ? '#89958F'
                          : '#818B85'
                        : cor('#237A4B')
                    }
                  />

                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: '700',
                      color: botaoPresencaDesativado
                        ? temaEscuro
                          ? '#A9B6B2'
                          : '#707A74'
                        : cor('#237A4B'),
                    }}
                  >
                    {confirmando
                      ? 'Confirmando...'
                      : 'Confirmar presença'}
                  </Text>
                </>
              )}
            </Pressable>
          </>
        ) : null}

        {presencaJaConfirmada ? (
          <View
            style={[
              visual({
                flexDirection: 'row',
                alignItems: 'center',
                gap: 7,
                paddingVertical: 9,
                paddingHorizontal: 12,
                borderRadius: 8,
                marginBottom: 10,
              }),
              {
                backgroundColor: temaEscuro
                  ? altoContraste
                    ? '#14231E'
                    : '#263B32'
                  : altoContraste
                    ? '#FFFFFF'
                    : '#E2F5E9',
                borderWidth: altoContraste ? 1 : 0,
                borderColor: temaEscuro ? '#FFFFFF' : '#000000',
              },
            ]}
          >
            <Ionicons
              name="checkmark-circle"
              size={18}
              color={cor('#237A4B')}
            />

            <Text style={texto({
              fontSize: 13,
              fontWeight: '600',
              color: '#237A4B',
            })}>
              Presença confirmada
            </Text>
          </View>
        ) : null}

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onAbrirAgendamentos}
          style={visual(styles.homeAppointmentLink)}
        >
          <Text style={texto(styles.homeAppointmentLinkText)}>
            Ver meus agendamentos
          </Text>

          <Ionicons
            name="arrow-forward"
            size={15}
            color={cor('#397F78')}
          />
        </TouchableOpacity>
      </View>
    );
  };

  // =====================================================
  // ATALHOS
  // =====================================================

  const renderizarAtalhos = () => (
    <View style={visual(styles.homeSection)}>
      <Text style={texto(styles.homeSectionTitle)}>
        Acesso rápido
      </Text>

      <Text style={texto(styles.homeSectionDescription)}>
        Encontre rapidamente o que você precisa.
      </Text>

      <View style={visual(styles.homeShortcuts)}>
        <View style={{ flex: 1 }}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onAbrirAgenda}
            style={cartao(styles.homeShortcutCard)}
          >
            <View style={caixa(styles.homeShortcutIcon)}>
              <Ionicons
                name="calendar-outline"
                size={24}
                color={cor('#397F78')}
              />
            </View>

            <View>
              <Text style={texto(styles.homeShortcutTitle)}>
                Agendar
              </Text>

              <Text style={texto(styles.homeShortcutDescription)}>
                Marque um atendimento
              </Text>
            </View>
          </TouchableOpacity>

          {renderizarControlesLeitura(
            'Acesso rápido. Agendar. Marque um atendimento.'
          )}
        </View>

        <View style={{ flex: 1 }}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onAbrirPacientes}
            style={cartao(styles.homeShortcutCard)}
          >
            <View style={caixa(styles.homeShortcutIcon)}>
              <Ionicons
                name="person-outline"
                size={24}
                color={cor('#397F78')}
              />
            </View>

            <View>
              <Text style={texto(styles.homeShortcutTitle)}>
                Meus dependentes
              </Text>

              <Text style={texto(styles.homeShortcutDescription)}>
                {carregandoPacientes
                  ? 'Carregando dependentes...'
                  : pacientes.length === 0
                    ? 'Cadastre seu primeiro dependente'
                    : `${pacientes.length} dependente(s) cadastrado(s)`}
              </Text>
            </View>
          </TouchableOpacity>

          {renderizarControlesLeitura(
            `Meus dependentes. ${
              carregandoPacientes
                ? 'Carregando dependentes.'
                : pacientes.length === 0
                  ? 'Cadastre seu primeiro dependente.'
                  : `${pacientes.length} dependente(s) cadastrado(s).`
            }`
          )}
        </View>
      </View>
    </View>
  );

  // =====================================================
  // NOTÍCIAS E EVENTOS
  // =====================================================

  const renderizarConteudos = () => (
    <View style={visual(styles.newsSection)}>
      <Text style={texto(styles.sectionTitle)}>
        Fique por dentro
      </Text>

      <Text style={texto(styles.sectionDescription)}>
        Notícias, eventos e novidades da clínica.
      </Text>


{carregandoConteudos && conteudos.length === 0 ? (
  <View style={visual(styles.homeEmptyNews)}>
    <Ionicons
      name="sync-outline"
      size={29}
      color={cor('#8A9B97')}
    />

    <Text style={texto(styles.homeEmptyNewsText)}>
      Carregando notícias e eventos...
    </Text>
  </View>
) : conteudos.length === 0 && erroConteudos ? (
  <View style={visual(styles.homeEmptyNews)}>
    <Ionicons
      name="cloud-offline-outline"
      size={29}
      color={cor('#8A9B97')}
    />

    <Text style={texto(styles.homeEmptyNewsText)}>
      {erroConteudos}
    </Text>

    <TouchableOpacity
      onPress={onTentarCarregarConteudos}
      activeOpacity={0.8}
      style={{
        marginTop: 12,
        paddingVertical: 10,
        paddingHorizontal: 18,
        borderRadius: 10,
        backgroundColor: '#397F78',
      }}
    >
      <Text
        style={{
          color: '#FFFFFF',
          fontWeight: '700',
          fontSize: 14,
        }}
      >
        Tentar novamente
      </Text>
    </TouchableOpacity>
  </View>
) : conteudos.length === 0 ? (
  <View style={visual(styles.homeEmptyNews)}>
    <Ionicons
      name="newspaper-outline"
      size={29}
      color={cor('#8A9B97')}
    />

    <Text style={texto(styles.homeEmptyNewsText)}>
      Não há notícias ou eventos disponíveis no momento.
    </Text>

    {renderizarControlesLeitura(
      'Não há notícias ou eventos disponíveis no momento.'
    )}
  </View>
) : (
  <>
    {erroConteudos ? (
      <View
        style={{
          padding: 12,
          marginBottom: 12,
          borderRadius: 10,
          backgroundColor: temaEscuro ? '#344B46' : '#EAF2F0',
        }}
      >
        <Text
          style={{
            color: temaEscuro ? '#FFFFFF' : '#315F58',
            fontSize: 13,
            marginBottom: 8,
          }}
        >
          {erroConteudos}
        </Text>

        <TouchableOpacity
          onPress={onTentarCarregarConteudos}
          activeOpacity={0.8}
        >
          <Text
            style={{
              color: temaEscuro ? '#FFFFFF' : '#397F78',
              fontWeight: '700',
              fontSize: 14,
            }}
          >
            Tentar novamente
          </Text>
        </TouchableOpacity>
      </View>
    ) : null}

    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={visual(styles.newsList)}
    >
      {/* MANTENHA AQUI O CONTEÚDO ORIGINAL DO SEU MAP */}
      {conteudos.map((conteudo, index) => {
        // Mantenha aqui o restante do código original
      })}
    </ScrollView>
  </>
)}


      {carregandoConteudos ? (
        <View style={cartao(styles.homeEmptyNews)}>
          <ActivityIndicator
            size="small"
            color={cor('#397F78')}
          />

          <Text style={texto(styles.homeEmptyNewsText)}>
            Carregando notícias e eventos...
          </Text>
        </View>
      ) : conteudos.length === 0 ? (
        <View style={cartao(styles.homeEmptyNews)}>
          <Ionicons
            name="newspaper-outline"
            size={29}
            color={cor('#8A9B97')}
          />

          <Text style={texto(styles.homeEmptyNewsText)}>
            Não há notícias ou eventos disponíveis no momento.
          </Text>

          {renderizarControlesLeitura(
            'Não há notícias ou eventos disponíveis no momento.'
          )}
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={visual(styles.newsList)}
        >
          {conteudos.map((conteudo, index) => {
            const textoLeituraConteudo = [
              conteudo.tipo === 'evento' ? 'Evento.' : 'Notícia.',
              conteudo.categoria || 'Novidade.',
              conteudo.titulo || '',
              conteudo.data ? `Data: ${conteudo.data}.` : '',
              conteudo.tipo === 'evento' && conteudo.hora
                ? `Horário: ${conteudo.hora}.`
                : '',
              conteudo.tipo === 'evento' && conteudo.local
                ? `Local: ${conteudo.local}.`
                : '',
              conteudo.descricao || '',
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <View
                key={`${conteudo.tipo || 'noticia'}-${conteudo.id || index}`}
                style={{ alignSelf: 'flex-start' }}
              >
                <TouchableOpacity
                  style={cartao(styles.newsCard)}
                  activeOpacity={0.85}
                  onPress={() => onAbrirNoticia(conteudo)}
                >
                  {conteudo.imagem ? (
                    <ExpoImage
                      source={{ uri: conteudo.imagem }}
                      style={styles.newsImage}
                      contentFit="cover"
                    />
                  ) : (
                    <View
                      style={[
                        visual(styles.newsImage),
                        {
                          justifyContent: 'center',
                          alignItems: 'center',
                          backgroundColor: altoContraste
                            ? cardDoTema(temaEscuro, altoContraste)
                            : corDoTema('#EAF2F0', temaEscuro, false),
                        },
                      ]}
                    >
                      <Ionicons
                        name="image-outline"
                        size={36}
                        color={cor('#8A9B97')}
                      />
                    </View>
                  )}

                  <View style={visual(styles.newsContent)}>
                    <Text style={texto(styles.newsCategory)}>
                      {conteudo.categoria || 'NOVIDADE'}
                    </Text>

                    <Text style={texto(styles.newsDate)}>
                      {conteudo.data}
                      {conteudo.tipo === 'evento' && conteudo.hora
                        ? ` • ${conteudo.hora}`
                        : ''}
                    </Text>

                    {conteudo.tipo === 'evento' && conteudo.local ? (
                      <Text style={texto(styles.newsDate)}>
                        Local: {conteudo.local}
                      </Text>
                    ) : null}

                    <Text
                      style={texto(styles.newsTitle)}
                      numberOfLines={2}
                    >
                      {conteudo.titulo}
                    </Text>

                    <Text
                      style={texto(styles.newsDescription)}
                      numberOfLines={3}
                    >
                      {conteudo.descricao}
                    </Text>

                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        marginTop: 'auto',
                        paddingTop: 12,
                        gap: 5,
                      }}
                    >
                      <Text style={texto({
                        color: '#397F78',
                        fontSize: 13,
                        fontWeight: '700',
                      })}>
                        Ver mais
                      </Text>

                      <Ionicons
                        name="arrow-forward"
                        size={15}
                        color={cor('#397F78')}
                      />
                    </View>
                  </View>
                </TouchableOpacity>

                {renderizarControlesLeitura(textoLeituraConteudo)}
              </View>
            );
          })}
        </ScrollView>
      )}
    </View>
  );

  // =====================================================
  // EXIBIÇÃO DA TELA
  // =====================================================

  return (
    <>
      {renderizarCabecalho()}

      {usuarioAutenticado ? (
        <>
          {renderizarSaudacao()}

          <View style={visual(styles.homeSection)}>
            <Text style={texto(styles.homeSectionTitle)}>
              Sua programação
            </Text>

            <Text style={texto(styles.homeSectionDescription)}>
              Acompanhe seus atendimentos.
            </Text>

            {renderizarProximoAgendamento()}
          </View>

          {renderizarAtalhos()}
        </>
      ) : (
        renderizarApresentacaoPublica()
      )}

      {renderizarConteudos()}
    </>
  );
}

import React from 'react';

import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

// =====================================================
// PALETA DE CORES
// =====================================================

const CORES = {
  fundo: '#16211E',
  card: '#2B3B36',
  caixa: '#22302C',
  borda: '#40534C',
  texto: '#EDF3F1',
  textoSecundario: '#A9B6B2',
  destaque: '#7FC1B4',
  botao: '#397F78',
};

const CORES_ALTO_CONTRASTE = {
  fundo: '#FFFFFF',
  card: '#FFFFFF',
  caixa: '#FFFFFF',
  borda: '#333333',
  texto: '#000000',
  textoSecundario: '#333333',
  destaque: '#003F3A',
  botao: '#003F3A',
};

const CORES_CLARAS = {
  fundo: '#F5F9F7',
  card: '#FFFFFF',
  caixa: '#EAF5F0',
  borda: '#E3ECE8',
  texto: '#244B43',
  textoSecundario: '#71847E',
  destaque: '#397F78',
  botao: '#397F78',
};

// =====================================================
// PASSOS DA ORIENTAÇÃO
// =====================================================

const PASSOS = [
  {
    numero: '01',
    icone: 'person-add-outline',
    titulo: 'Cadastre seu dependente',
    descricao:
      'Informe os dados de quem receberá os atendimentos.',
  },
  {
    numero: '02',
    icone: 'heart-outline',
    titulo: 'Conheça nossos serviços',
    descricao:
      'Consulte as modalidades de atendimento disponíveis e escolha a mais adequada.',
  },
  {
    numero: '03',
    icone: 'calendar-outline',
    titulo: 'Escolha seu horário',
    descricao:
      'Selecione o serviço, consulte os dias disponíveis e solicite um agendamento.',
  },
  {
    numero: '04',
    icone: 'checkmark-circle-outline',
    titulo: 'Acompanhe seus agendamentos',
    descricao:
      'Consulte as solicitações, acompanhe as confirmações e veja as informações dos atendimentos.',
  },
];

// =====================================================
// COMPONENTE
// =====================================================

export default function OrientacaoInicial({
  onComecar,
  temaEscuro = false,
  altoContraste = false,
}) {
  // Alto contraste tem prioridade sobre o tema escuro.
  const cores = altoContraste
    ? CORES_ALTO_CONTRASTE
    : temaEscuro
      ? CORES
      : CORES_CLARAS;

  return (
    <ScrollView
      style={[
        styles.scroll,
        {
          backgroundColor: cores.fundo,
        },
      ]}
      contentContainerStyle={[
        styles.container,
        {
          backgroundColor: cores.fundo,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* CABEÇALHO */}

      <View style={styles.cabecalho}>
        <View
          style={[
            styles.iconeCabecalho,
            {
              backgroundColor: cores.caixa,
              borderColor: cores.borda,
              borderWidth: altoContraste ? 2 : 0,
            },
          ]}
        >
          <Ionicons
            name="leaf-outline"
            size={36}
            color={cores.destaque}
          />
        </View>

        <Text
          style={[
            styles.etiqueta,
            {
              color: cores.destaque,
            },
          ]}
        >
          SEJA BEM-VINDO
        </Text>

        <Text
          style={[
            styles.titulo,
            {
              color: cores.texto,
            },
          ]}
        >
          Que bom ter você aqui!
        </Text>

        <Text
          style={[
            styles.subtitulo,
            {
              color: cores.textoSecundario,
            },
          ]}
        >
          Bem-vindo à Planeta Reabilitar Saúde. Preparamos este guia
          para ajudar você a utilizar nosso aplicativo e acompanhar
          cada etapa do cuidado com seu dependente.
        </Text>
      </View>

      {/* TÍTULO DAS ETAPAS */}

      <View style={styles.tituloEtapasContainer}>
        <Text
          style={[
            styles.tituloEtapas,
            {
              color: cores.texto,
            },
          ]}
        >
          Por onde começar?
        </Text>

        <Text
          style={[
            styles.subtituloEtapas,
            {
              color: cores.textoSecundario,
            },
          ]}
        >
          Conheça as principais funcionalidades.
        </Text>
      </View>

      {/* PASSOS */}

      {PASSOS.map((passo, indice) => (
        <View
          key={passo.numero}
          style={[
            styles.passo,
            {
              backgroundColor: cores.card,
              borderColor: cores.borda,
              borderWidth: altoContraste ? 2 : 1,
            },
          ]}
        >
          <View style={styles.passoLateral}>
            <View
              style={[
                styles.iconePasso,
                {
                  backgroundColor: cores.caixa,
                  borderColor: cores.borda,
                  borderWidth: altoContraste ? 1 : 0,
                },
              ]}
            >
              <Ionicons
                name={passo.icone}
                size={23}
                color={cores.destaque}
              />
            </View>

            <Text
              style={[
                styles.numeroPasso,
                {
                  color: cores.destaque,
                },
              ]}
            >
              {passo.numero}
            </Text>
          </View>

          <View style={styles.conteudoPasso}>
            <Text
              style={[
                styles.tituloPasso,
                {
                  color: cores.texto,
                },
              ]}
            >
              {passo.titulo}
            </Text>

            <Text
              style={[
                styles.descricaoPasso,
                {
                  color: cores.textoSecundario,
                },
              ]}
            >
              {passo.descricao}
            </Text>
          </View>
        </View>
      ))}

      {/* AVISO DE ACESSIBILIDADE */}

      <View
        style={[
          styles.aviso,
          {
            backgroundColor: cores.caixa,
            borderColor: cores.borda,
            borderWidth: altoContraste ? 2 : 0,
          },
        ]}
      >
        <View style={styles.iconeAviso}>
          <Ionicons
            name="accessibility-outline"
            size={23}
            color={cores.destaque}
          />
        </View>

        <View style={styles.conteudoAviso}>
          <Text
            style={[
              styles.tituloAviso,
              {
                color: cores.texto,
              },
            ]}
          >
            Um aplicativo para todos
          </Text>

          <Text
            style={[
              styles.textoAviso,
              {
                color: cores.textoSecundario,
              },
            ]}
          >
            Nas configurações, você pode ajustar o tamanho do texto,
            o contraste e utilizar a leitura em voz alta.
          </Text>
        </View>
      </View>

      {/* BOTÃO COMEÇAR */}

      <TouchableOpacity
        style={[
          styles.botao,
          {
            backgroundColor: cores.botao,
            borderWidth: altoContraste ? 2 : 0,
            borderColor: altoContraste ? '#000000' : 'transparent',
          },
        ]}
        onPress={onComecar}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel="Começar a usar o aplicativo"
      >
        <Text style={styles.textoBotao}>
          Começar
        </Text>

        <Ionicons
          name="arrow-forward"
          size={20}
          color="#FFFFFF"
        />
      </TouchableOpacity>

      <Text
        style={[
          styles.textoRodape,
          {
            color: cores.textoSecundario,
          },
        ]}
      >
        Estamos aqui para acompanhar você.
      </Text>
    </ScrollView>
  );
}

// =====================================================
// ESTILOS
// =====================================================

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },

  container: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 34,
    paddingBottom: 30,
  },

  cabecalho: {
    alignItems: 'center',
    marginBottom: 32,
  },

  iconeCabecalho: {
    width: 78,
    height: 78,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },

  etiqueta: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 9,
  },

  titulo: {
    fontSize: 25,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.5,
  },

  subtitulo: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 22,
    maxWidth: 340,
  },

  tituloEtapasContainer: {
    marginBottom: 16,
  },

  tituloEtapas: {
    fontSize: 18,
    fontWeight: '800',
  },

  subtituloEtapas: {
    fontSize: 13,
    marginTop: 5,
  },

  passo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    gap: 14,
  },

  passoLateral: {
    alignItems: 'center',
    width: 44,
  },

  iconePasso: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },

  numeroPasso: {
    fontSize: 10,
    fontWeight: '800',
    marginTop: 7,
    letterSpacing: 0.5,
  },

  conteudoPasso: {
    flex: 1,
    paddingTop: 2,
  },

  tituloPasso: {
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 21,
  },

  descricaoPasso: {
    fontSize: 13,
    marginTop: 5,
    lineHeight: 20,
  },

  aviso: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 15,
    padding: 15,
    marginTop: 10,
    marginBottom: 24,
  },

  iconeAviso: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  conteudoAviso: {
    flex: 1,
  },

  tituloAviso: {
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 4,
  },

  textoAviso: {
    fontSize: 12,
    lineHeight: 19,
  },

  botao: {
    minHeight: 54,
    borderRadius: 14,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  textoBotao: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },

  textoRodape: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 16,
  },
});

import React from 'react';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Image,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

export default function AreaProfissional({
  temaEscuro = false,
  tamanhoTexto = 'normal',
  altoContraste = false,
  nomeProfissional = 'Profissional',
  fotoPerfil = null,
  onAbrirAgenda,
  onAbrirPacientes,
  onSair,
  carregandoSair = false,
}) {
  const escalaTexto = tamanhoTexto === 'aumentado' ? 1.2 : 1;

  const cores = {
    fundo: temaEscuro ? '#16211E' : '#F5F9F7',
    card: temaEscuro ? '#2B3B36' : '#FFFFFF',
    texto: altoContraste
      ? temaEscuro ? '#FFFFFF' : '#000000'
      : temaEscuro ? '#EDF3F1' : '#285D56',
    secundario: temaEscuro ? '#A9B6B2' : '#71847E',
    borda: temaEscuro ? '#40534C' : '#E3ECE8',
    principal: '#397F78',
    icone: temaEscuro ? '#22302C' : '#EAF5F0',
  };

  const renderizarOpcao = (icone, titulo, descricao, onPress) => (
    <Pressable
      onPress={onPress}
      style={[
        styles.opcao,
        {
          backgroundColor: cores.card,
          borderColor: cores.borda,
        },
      ]}
    >
      <View
        style={[
          styles.icone,
          { backgroundColor: cores.icone },
        ]}
      >
        <Ionicons
          name={icone}
          size={26}
          color={cores.principal}
        />
      </View>

      <View style={styles.textoArea}>
        <Text
          style={[
            styles.tituloOpcao,
            { color: cores.texto, fontSize: 15 * escalaTexto },
          ]}
        >
          {titulo}
        </Text>

        <Text style={[styles.descricao, { color: cores.secundario }]}>
          {descricao}
        </Text>
      </View>

      <Ionicons
        name="chevron-forward"
        size={22}
        color={cores.secundario}
      />
    </Pressable>
  );

  return (
    <View style={[styles.container, { backgroundColor: cores.fundo }]}>
      <View style={styles.cabecalho}>
        {fotoPerfil ? (
          <Image
            source={{ uri: fotoPerfil }}
            style={[styles.fotoProfissional, { borderColor: cores.borda }]}
            resizeMode="cover"
          />
        ) : (
          <View
            style={[
              styles.fotoProfissional,
              styles.fotoSemImagem,
              {
                backgroundColor: cores.icone,
                borderColor: cores.borda,
              },
            ]}
          >
            <Ionicons
              name="person"
              size={42}
              color={cores.principal}
            />
          </View>
        )}

        <Text
          style={[
            styles.titulo,
            { color: cores.texto, fontSize: 24 * escalaTexto },
          ]}
        >
          {nomeProfissional}
        </Text>

        <Text
          style={[
            styles.subtitulo,
            {
              color: cores.secundario,
              fontSize: 14 * escalaTexto,
            },
          ]}
        >
          Área profissional
        </Text>
      </View>

      {renderizarOpcao(
        'calendar-outline',
        'Minha agenda',
        'Consulte seus atendimentos e acompanhe os pacientes.',
        onAbrirAgenda
      )}

      {renderizarOpcao(
        'people-outline',
        'Meus pacientes',
        'Consulte seus pacientes e acompanhe seus registros.',
        onAbrirPacientes
      )}

      <Pressable
        onPress={onSair}
        disabled={carregandoSair}
        style={[
          styles.botaoSair,
          carregandoSair && styles.botaoSairDesabilitado,
        ]}
      >
        <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />

        <Text style={[styles.textoSair, { fontSize: 15 * escalaTexto }]}>
          Sair da conta
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },

  cabecalho: {
    alignItems: 'center',
    paddingVertical: 35,
    marginBottom: 15,
  },

  titulo: {
    fontWeight: 'bold',
    marginTop: 12,
    textAlign: 'center',
  },

  subtitulo: {
    marginTop: 7,
  },

  opcao: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 13,
    borderWidth: 1,
    marginBottom: 12,
  },

  icone: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  textoArea: {
    flex: 1,
    marginLeft: 13,
    marginRight: 8,
  },

  tituloOpcao: {
    fontWeight: '700',
  },

  descricao: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },

  botaoSair: {
    backgroundColor: '#397F78',
    borderRadius: 10,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 9,
    marginTop: 16,
  },

  botaoSairDesabilitado: {
    opacity: 0.65,
  },

  textoSair: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  fotoProfissional: {
    width: 96,
    height: 96,
    borderRadius: 48,
    marginBottom: 12,
    borderWidth: 2,
  },

  fotoSemImagem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

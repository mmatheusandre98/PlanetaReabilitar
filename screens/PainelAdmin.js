
import React, { useState } from 'react';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';

import { supabase } from '../supabase';

import { Ionicons } from '@expo/vector-icons';
import AgendaAdmin from './AgendaAdmin';
import AgendamentosAdmin from './AgendamentosAdmin';
import ResponsaveisAdmin from './ResponsaveisAdmin';
import NoticiasEventosAdmin from './NoticiasEventosAdmin';
import ServicosAdmin from './ServicosAdmin';
import IndicadoresAdmin from './IndicadoresAdmin';
import ProfissionaisAdmin from './ProfissionaisAdmin';

export default function PainelAdmin({
  sairUsuario,
  carregando,
}) {
  const [secaoAtual, setSecaoAtual] = useState('inicio');
  const [resumoExpandido, setResumoExpandido] = useState(false);
  const [profissionais, setProfissionais] = useState([]);

  if (secaoAtual === 'agenda') {
    return (
      <AgendaAdmin
        onVoltar={() => setSecaoAtual('inicio')}
      />
    );
  }

  if (secaoAtual === 'noticias') {
    return (
      <NoticiasEventosAdmin
        onVoltar={() => setSecaoAtual('inicio')}
      />
    );
  }

  if (secaoAtual === 'agendamentos') {
    return (
      <AgendamentosAdmin
        onVoltar={() => setSecaoAtual('inicio')}
      />
    );
  }

  if (secaoAtual === 'responsaveis') {
    return (
      <ResponsaveisAdmin
        onVoltar={() => setSecaoAtual('inicio')}
      />
    );
  }

  if (secaoAtual === 'servicos') {
    return (
      <ServicosAdmin
        onVoltar={() => setSecaoAtual('inicio')}
      />
    );
  }

if (secaoAtual === 'profissionais') {
  return (
    <ProfissionaisAdmin
      onVoltar={() => setSecaoAtual('inicio')}
    />
  );
}

  return (
    <View style={styles.container}>
      <View style={styles.cabecalho}>
        <Ionicons
          name="shield-checkmark"
          size={36}
          color="#397F78"
        />

        <Text style={styles.titulo}>
          Painel administrativo
        </Text>

        <Text style={styles.subtitulo}>
          Planeta Reabilitar Saúde
        </Text>
      </View>

      <Text style={styles.boasVindas}>
        Bem-vindo à área administrativa!
      </Text>

      <Text style={styles.descricao}>
        Selecione uma das opções para gerenciar as atividades da clínica.
      </Text>

     <View style={{
  backgroundColor: '#FFFFFF',
  borderRadius: 13,
  borderWidth: 1,
  borderColor: '#E3ECE8',
  marginBottom: 20,
  overflow: 'hidden',
}}>
  <Pressable
    onPress={() => setResumoExpandido((anterior) => !anterior)}
    style={{
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 16,
    }}
  >
    <View style={{
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    }}>
      <Ionicons
        name="stats-chart-outline"
        size={22}
        color="#397F78"
      />

      <Text style={{
        fontSize: 15,
        fontWeight: 'bold',
        color: '#285D56',
      }}>
        Resumo da clínica
      </Text>
    </View>

    <Ionicons
      name={resumoExpandido ? 'chevron-up' : 'chevron-down'}
      size={22}
      color="#397F78"
    />
  </Pressable>

  {resumoExpandido && (
    <View style={{ paddingHorizontal: 12, paddingBottom: 12 }}>
      <IndicadoresAdmin />
    </View>
  )}
</View>


      <View style={styles.listaOpcoes}>

        <Pressable
          style={styles.opcao}
          onPress={() => setSecaoAtual('agenda')}
        >
          <View style={styles.iconeOpcao}>
            <Ionicons
              name="calendar-outline"
              size={24}
              color="#397F78"
            />
          </View>

          <View style={styles.textoOpcaoArea}>
            <Text style={styles.tituloOpcao}>Agenda</Text>
            <Text style={styles.descricaoOpcao}>
              Consultar horários e gerenciar bloqueios.
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={21}
            color="#71847E"
          />
        </Pressable>

        <Pressable
          style={styles.opcao}
          onPress={() => setSecaoAtual('agendamentos')}
        >
          <View style={styles.iconeOpcao}>
            <Ionicons
              name="clipboard-outline"
              size={24}
              color="#397F78"
            />
          </View>

          <View style={styles.textoOpcaoArea}>
            <Text style={styles.tituloOpcao}>Agendamentos</Text>
            <Text style={styles.descricaoOpcao}>
              Consultar e administrar solicitações.
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={21}
            color="#71847E"
          />
        </Pressable>

        <Pressable
          style={styles.opcao}
          onPress={() => setSecaoAtual('responsaveis')}
        >
          <View style={styles.iconeOpcao}>
            <Ionicons
              name="people-outline"
              size={24}
              color="#397F78"
            />
          </View>

          <View style={styles.textoOpcaoArea}>
            <Text style={styles.tituloOpcao}>
              Responsáveis e dependentes
            </Text>
            <Text style={styles.descricaoOpcao}>
              Consultar os cadastros e seus vínculos.
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={21}
            color="#71847E"
          />
        </Pressable>

        <Pressable
          style={styles.opcao}
          onPress={() => setSecaoAtual('servicos')}
        >
          <View style={styles.iconeOpcao}>
            <Ionicons
              name="medical-outline"
              size={24}
              color="#397F78"
            />
          </View>

          <View style={styles.textoOpcaoArea}>
            <Text style={styles.tituloOpcao}>
              Serviços
            </Text>
            <Text style={styles.descricaoOpcao}>
              Cadastrar, editar e gerenciar os serviços da clínica.
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={21}
            color="#71847E"
          />
        </Pressable>

<Pressable
  style={styles.opcao}
  onPress={() => setSecaoAtual('profissionais')}
>
  <View style={styles.iconeOpcao}>
    <Ionicons
      name="medical"
      size={24}
      color="#397F78"
    />
  </View>

  <View style={styles.textoOpcaoArea}>
    <Text style={styles.tituloOpcao}>
      Profissionais
    </Text>
    <Text style={styles.descricaoOpcao}>
      Cadastrar e gerenciar profissionais, serviços e horários.
    </Text>
  </View>

  <Ionicons
    name="chevron-forward"
    size={21}
    color="#71847E"
  />
</Pressable>

        <Pressable
          style={styles.opcao}
          onPress={() => setSecaoAtual('noticias')}
        >
          <View style={styles.iconeOpcao}>
            <Ionicons
              name="newspaper-outline"
              size={24}
              color="#397F78"
            />
          </View>

          <View style={styles.textoOpcaoArea}>
            <Text style={styles.tituloOpcao}>
              Notícias e eventos
            </Text>
            <Text style={styles.descricaoOpcao}>
              Publicar, editar e ocultar conteúdos.
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={21}
            color="#71847E"
          />
        </Pressable>
      </View>

      <Pressable
        style={styles.botaoSair}
        onPress={sairUsuario}
        disabled={carregando}
      >
        <Ionicons
          name="log-out-outline"
          size={20}
          color="#FFFFFF"
        />

        <Text style={styles.textoBotao}>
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
    backgroundColor: '#F5F9F7',
    minHeight: 550,
  },

  cabecalho: {
    alignItems: 'center',
    paddingVertical: 25,
  },

  titulo: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#285D56',
    marginTop: 12,
  },

  subtitulo: {
    fontSize: 14,
    color: '#71847E',
    marginTop: 5,
  },

  boasVindas: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#344B44',
    marginBottom: 8,
  },

  descricao: {
    fontSize: 14,
    lineHeight: 22,
    color: '#71847E',
    marginBottom: 20,
  },

  listaOpcoes: {
    gap: 12,
  },

  opcao: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    padding: 15,
    borderWidth: 1,
    borderColor: '#E3ECE8',
  },

  iconeOpcao: {
    width: 44,
    height: 44,
    borderRadius: 11,
    backgroundColor: '#EAF5F0',
    alignItems: 'center',
    justifyContent: 'center',
  },

  textoOpcaoArea: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },

  tituloOpcao: {
    fontSize: 14,
    fontWeight: '700',
    color: '#344B44',
  },

  descricaoOpcao: {
    fontSize: 11,
    color: '#71847E',
    marginTop: 4,
    lineHeight: 16,
  },

  botaoSair: {
    backgroundColor: '#397F78',
    borderRadius: 10,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 9,
    marginTop: 28,
  },

  textoBotao: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
});

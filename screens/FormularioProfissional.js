
import React from 'react';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  ScrollView,
  Image,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useUrlFoto } from '../utils/fotos';

export default function FormularioProfissional({
  onVoltar,
  nome,
  setNome,
  email,
  setEmail,
  telefone,
  setTelefone,
  senha,
  setSenha,
  profissionalEditandoId,
  servicos,
  carregando,
  erro,
  servicosSelecionados,
  alternarServico,
  diasSemana,
  turnos,
  horariosSelecionados,
  alternarHorario,
  carregandoCadastro,
  cadastrarProfissional,
  fotoPerfil,
  fotoPerfilAtual,
  carregandoFoto,
  escolherFotoGaleria,
  tirarFoto,
}) {

 const urlFotoAtual = useUrlFoto(fotoPerfilAtual);

 return (
  <ScrollView
    style={styles.container}
    contentContainerStyle={styles.conteudo}
    keyboardShouldPersistTaps="handled"
  >
    <Pressable
      onPress={onVoltar}
      style={styles.botaoVoltar}
    >
      <Ionicons
        name="arrow-back"
        size={22}
        color="#397F78"
      />
      <Text style={styles.textoVoltar}>
        Voltar à listagem
      </Text>
    </Pressable>

    <Text style={styles.titulo}>
      {profissionalEditandoId
        ? 'Editar profissional'
        : 'Cadastrar profissional'}
    </Text>

    <Text style={styles.descricao}>
      Informe os dados do profissional e configure seus serviços e horários.
    </Text>

    <Text style={styles.subtitulo}>
      Foto do profissional
    </Text>

    <View style={styles.areaFoto}>
      {fotoPerfil ? (
        <Image
          source={{ uri: fotoPerfil.uri }}
          style={styles.fotoPerfil}
        />
      ) : urlFotoAtual ? (
  <Image
    source={{ uri: urlFotoAtual }}
    style={styles.fotoPerfil}
  />
      ) : (
        <View style={styles.fotoPlaceholder}>
          <Ionicons
            name="person"
            size={42}
            color="#397F78"
          />
        </View>
      )}
    </View>

    <View style={styles.botoesFoto}>
      <Pressable
        style={styles.botaoFoto}
        onPress={escolherFotoGaleria}
        disabled={carregandoFoto}
      >
        <Ionicons name="images-outline" size={20} color="#397F78" />
        <Text style={styles.textoBotaoFoto}>
          Galeria
        </Text>
      </Pressable>

      <Pressable
        style={styles.botaoFoto}
        onPress={tirarFoto}
        disabled={carregandoFoto}
      >
        <Ionicons name="camera-outline" size={20} color="#397F78" />
        <Text style={styles.textoBotaoFoto}>
          Câmera
        </Text>
      </Pressable>
    </View>

    {carregandoFoto && (
      <ActivityIndicator size="small" color="#397F78" />
    )}

    <Text style={styles.subtitulo}>
      Dados do profissional
    </Text>

    <TextInput
      style={styles.input}
      placeholder="Nome completo"
      value={nome}
      onChangeText={setNome}
    />

    <TextInput
      style={styles.input}
      placeholder="E-mail"
      value={email}
      onChangeText={setEmail}
      keyboardType="email-address"
      autoCapitalize="none"
    />

    <TextInput
  style={styles.input}
  placeholder="Telefone"
  value={telefone}
  onChangeText={(texto) => {
    const numeros = texto.replace(/\D/g, '').slice(0, 11);

    let formatado = numeros;

    if (numeros.length > 2) {
      formatado = `(${numeros.slice(0, 2)}) ${numeros.slice(2)}`;
    }

    if (numeros.length > 7) {
      const limite = numeros.length === 11 ? 7 : 6;
      formatado = `(${numeros.slice(0, 2)}) ${numeros.slice(2, limite + 2)}-${numeros.slice(limite + 2)}`;
    }

    setTelefone(formatado);
  }}
  keyboardType="phone-pad"
  maxLength={15}
/>

    {!profissionalEditandoId && (
      <TextInput
        style={styles.input}
        placeholder="Senha inicial"
        value={senha}
        onChangeText={setSenha}
        secureTextEntry
      />
    )}

    <Text style={styles.subtitulo}>
      Serviços disponíveis
    </Text>

    {carregando ? (
      <ActivityIndicator size="large" color="#397F78" />
    ) : erro ? (
      <Text style={styles.erro}>{erro}</Text>
    ) : servicos.length === 0 ? (
      <Text style={styles.descricao}>
        Nenhum serviço ativo encontrado.
      </Text>
    ) : (
      servicos.map((servico) => {
        const selecionado = servicosSelecionados.includes(servico.id);

        return (
          <Pressable
            key={servico.id}
            style={[
              styles.itemServico,
              selecionado && styles.itemServicoSelecionado,
            ]}
            onPress={() => alternarServico(servico.id)}
          >
            <Ionicons
              name={selecionado ? 'checkbox' : 'square-outline'}
              size={20}
              color="#397F78"
            />

            <Text style={styles.nomeServico}>
              {servico.nome}
            </Text>
          </Pressable>
        );
      })
    )}

   <Text style={styles.subtitulo}>
  Dias e horários por serviço
</Text>

{servicosSelecionados.length === 0 ? (
  <Text style={styles.descricao}>
    Selecione pelo menos um serviço para configurar os horários.
  </Text>
) : (
  servicos
    .filter((servico) => servicosSelecionados.includes(servico.id))
    .map((servico) => (
      <View key={servico.id} style={styles.blocoServicoHorario}>
        <Text style={styles.tituloServicoHorario}>
          {servico.nome}
        </Text>

        {diasSemana.map((dia) => (
          <View key={dia.id} style={styles.itemDia}>
            <Text style={styles.nomeDia}>
              {dia.nome}
            </Text>

            <View style={styles.linhaTurnos}>
              {turnos.map((turno) => {
                const chaveBase = `${servico.id}-${dia.id}`;

                const selecionado =
                  turno.id === 'dia_todo'
                    ? horariosSelecionados.some(
                        (item) =>
                          item.chave === `${chaveBase}-dia_todo-0`
                      ) &&
                      horariosSelecionados.some(
                        (item) =>
                          item.chave === `${chaveBase}-dia_todo-1`
                      )
                    : horariosSelecionados.some(
                        (item) =>
                          item.chave === `${chaveBase}-${turno.id}-0`
                      );

                return (
                  <Pressable
                    key={turno.id}
                    style={[
                      styles.botaoTurno,
                      selecionado && styles.botaoTurnoSelecionado,
                    ]}
                    onPress={() =>
                      alternarHorario(servico.id, dia.id, turno)
                    }
                  >
                    <Text
                      style={[
                        styles.textoTurno,
                        selecionado && styles.textoTurnoSelecionado,
                      ]}
                    >
                      {turno.nome}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
      </View>
    ))
)}

    <Pressable
      style={[
        styles.botaoCadastrar,
        carregandoCadastro && { opacity: 0.6 },
      ]}
      onPress={cadastrarProfissional}
      disabled={carregandoCadastro}
    >
      {carregandoCadastro ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        <Text style={styles.textoBotaoCadastrar}>
          {profissionalEditandoId
            ? 'Salvar alterações'
            : 'Cadastrar profissional'}
        </Text>
      )}
    </Pressable>
  </ScrollView>
);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F9F7',
  },

  conteudo: {
    padding: 20,
    paddingBottom: 40,
  },

  botaoVoltar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
  },

  textoVoltar: {
    marginLeft: 8,
    color: '#285D56',
    fontWeight: 'bold',
  },

  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#285D56',
    marginBottom: 8,
  },

  descricao: {
    fontSize: 14,
    color: '#71847E',
    lineHeight: 21,
  },

  subtitulo: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#285D56',
    marginTop: 28,
    marginBottom: 12,
  },

  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE8E3',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginBottom: 12,
    fontSize: 15,
    color: '#344B45',
  },

  itemServico: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE8E3',
  },

  itemServicoSelecionado: {
    backgroundColor: '#E2F1EC',
  },

  nomeServico: {
    marginLeft: 10,
    fontSize: 15,
    color: '#344B45',
  },

  itemDia: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE8E3',
  },

  nomeDia: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#344B45',
    marginBottom: 10,
  },

  linhaTurnos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  botaoTurno: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#B8CEC5',
    backgroundColor: '#FFFFFF',
  },

  botaoTurnoSelecionado: {
    backgroundColor: '#397F78',
    borderColor: '#397F78',
  },

  textoTurno: {
    fontSize: 13,
    color: '#344B45',
  },

  textoTurnoSelecionado: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  erro: {
    color: '#C0392B',
    marginTop: 8,
  },

  botaoCadastrar: {
    backgroundColor: '#247A50',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 30,
  },

  textoBotaoCadastrar: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  areaFoto: {
  alignItems: 'center',
  marginTop: 12,
  marginBottom: 10,
},

fotoPerfil: {
  width: 120,
  height: 120,
  borderRadius: 60,
  backgroundColor: '#E8F2F0',
},

fotoPlaceholder: {
  width: 120,
  height: 120,
  borderRadius: 60,
  backgroundColor: '#E8F2F0',
  alignItems: 'center',
  justifyContent: 'center',
  borderWidth: 1,
  borderColor: '#B8D5D0',
},

botoesFoto: {
  flexDirection: 'row',
  justifyContent: 'center',
  gap: 12,
  marginBottom: 20,
},

botaoFoto: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  paddingVertical: 10,
  paddingHorizontal: 18,
  borderWidth: 1,
  borderColor: '#397F78',
  borderRadius: 8,
  gap: 7,
},

textoBotaoFoto: {
  color: '#397F78',
  fontWeight: '600',
},
blocoServicoHorario: {
  backgroundColor: '#FFFFFF',
  borderWidth: 1,
  borderColor: '#DCE8E3',
  borderRadius: 12,
  padding: 12,
  marginBottom: 16,
},

tituloServicoHorario: {
  fontSize: 16,
  fontWeight: 'bold',
  color: '#285D56',
  marginBottom: 8,
},
});

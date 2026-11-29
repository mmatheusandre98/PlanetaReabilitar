import React, { useState, useEffect, useCallback } from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../supabase';

const locaisAtendimento = [
  { valor: 'clinica', titulo: 'Somente na clínica' },
  { valor: 'domicilio', titulo: 'Somente em domicílio' },
  { valor: 'ambos', titulo: 'Clínica e domicílio' },
];

export default function ServicosAdmin({ onVoltar }) {
  const [servicos, setServicos] = useState([]);

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const [modoFormulario, setModoFormulario] = useState(false);
  const [idEditando, setIdEditando] = useState(null);

  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [duracaoMinutos, setDuracaoMinutos] = useState('');
  const [localAtendimento, setLocalAtendimento] = useState('ambos');

  // CARREGAR SERVIÇOS

  const carregarServicos = useCallback(async () => {
    try {
      setCarregando(true);

      const { data, error } = await supabase
        .from('servicos')
        .select('*')
        .order('nome', { ascending: true });

      if (error) throw error;

      setServicos(data || []);

    } catch (error) {
      console.error('Erro ao carregar serviços:', error);

      Alert.alert(
        'Erro',
        'Não foi possível carregar os serviços.'
      );

    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarServicos();
  }, [carregarServicos]);

  // LIMPAR FORMULÁRIO

  const limparFormulario = () => {
    setNome('');
    setDescricao('');
    setValor('');
    setDuracaoMinutos('');
    setLocalAtendimento('ambos');
    setIdEditando(null);
    setModoFormulario(false);
  };

  // INICIAR EDIÇÃO

  const iniciarEdicao = (servico) => {
    setIdEditando(servico.id);
    setNome(servico.nome || '');
    setDescricao(servico.descricao || '');

    setValor(
      servico.valor !== null && servico.valor !== undefined
        ? String(servico.valor).replace('.', ',')
        : ''
    );

    setDuracaoMinutos(
      servico.duracao_minutos != null
        ? String(servico.duracao_minutos)
        : ''
    );

    setLocalAtendimento(servico.local_atendimento || 'ambos');

    setModoFormulario(true);
  };

  // SALVAR SERVIÇO

  const salvarServico = async () => {
    if (!nome.trim()) {
      Alert.alert(
        'Campo obrigatório',
        'Informe o nome do serviço.'
      );
      return;
    }

    let valorNumerico = null;

    if (valor.trim() !== '') {
      const valorConvertido = Number(
        valor.replace(/\./g, '').replace(',', '.')
      );

      if (
        !Number.isFinite(valorConvertido) ||
        valorConvertido < 0
      ) {
        Alert.alert(
          'Valor inválido',
          'Informe um valor numérico válido.'
        );
        return;
      }

      valorNumerico = valorConvertido;
    }

    let duracaoNumerica = null;

    if (duracaoMinutos.trim() !== '') {
      const duracaoConvertida = Number(duracaoMinutos);

      if (
        !Number.isInteger(duracaoConvertida) ||
        duracaoConvertida <= 0
      ) {
        Alert.alert(
          'Duração inválida',
          'Informe uma duração em minutos usando um número inteiro positivo.'
        );
        return;
      }

      duracaoNumerica = duracaoConvertida;
    }

    try {
      setSalvando(true);

      const dadosServico = {
        nome: nome.trim(),
        descricao: descricao.trim() || null,
        valor: valorNumerico,
        duracao_minutos: duracaoNumerica,
        local_atendimento: localAtendimento,
      };

      let error;

      if (idEditando) {
        const resultado = await supabase
          .from('servicos')
          .update(dadosServico)
          .eq('id', idEditando);

        error = resultado.error;

      } else {
        const resultado = await supabase
          .from('servicos')
          .insert(dadosServico);

        error = resultado.error;
      }

      if (error) throw error;

      const estavaEditando = idEditando !== null;

      limparFormulario();

      await carregarServicos();

      Alert.alert(
        'Sucesso',
        estavaEditando
          ? 'Serviço atualizado com sucesso!'
          : 'Serviço cadastrado com sucesso!'
      );

    } catch (error) {
      console.error('Erro ao salvar serviço:', error);

      Alert.alert(
        'Erro',
        error.message || 'Não foi possível salvar o serviço.'
      );

    } finally {
      setSalvando(false);
    }
  };

  // EXCLUIR SERVIÇO

  const excluirServico = (servico) => {
    Alert.alert(
      'Excluir serviço',
      `Deseja realmente excluir "${servico.nome}"? Os agendamentos antigos serão preservados, incluindo o nome e o valor registrados na época.`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Excluir',
          style: 'destructive',

          onPress: async () => {
            try {
              const { error } = await supabase
                .from('servicos')
                .delete()
                .eq('id', servico.id);

              if (error) throw error;

              await carregarServicos();

              Alert.alert(
                'Sucesso',
                'Serviço excluído com sucesso! Os agendamentos antigos foram preservados.'
              );

            } catch (error) {
              console.error('Erro ao excluir serviço:', error);

              Alert.alert(
                'Erro',
                error.message || 'Não foi possível excluir o serviço.'
              );
            }
          },
        },
      ]
    );
  };

  // DESCRIÇÃO DO LOCAL DE ATENDIMENTO

  const obterNomeLocal = (valorLocal) => {
    const opcao = locaisAtendimento.find(
      (item) => item.valor === valorLocal
    );

    return opcao ? opcao.titulo : 'Não definido';
  };

  // LISTAGEM

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* CABEÇALHO */}

      <View style={styles.cabecalho}>
        <Pressable
          style={styles.botaoVoltar}
          onPress={onVoltar}
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color="#397F78"
          />
        </Pressable>

        <View style={styles.cabecalhoTexto}>
          <Text style={styles.titulo}>
            Gerenciar serviços
          </Text>

          <Text style={styles.subtitulo}>
            Cadastre e configure os serviços da clínica.
          </Text>
        </View>
      </View>

      {/* ÁREA DE CONTEÚDO */}

      <View style={styles.areaConteudo}>
        <View style={styles.tituloArea}>
          <View>
            <Text style={styles.tituloSecao}>
              Serviços cadastrados
            </Text>

            <Text style={styles.descricaoSecao}>
              Gerencie os serviços disponíveis para agendamento.
            </Text>
          </View>

          <View style={styles.contador}>
            <Text style={styles.textoContador}>
              {servicos.length}
            </Text>
          </View>
        </View>

        {/* FORMULÁRIO */}

        {modoFormulario ? (
          <View style={styles.formulario}>
            <Text style={styles.tituloFormulario}>
              {idEditando ? 'Editar serviço' : 'Novo serviço'}
            </Text>

            <Text style={styles.rotuloCampo}>
              Nome do serviço
            </Text>

            <TextInput
              style={styles.campoTexto}
              placeholder="Digite o nome do serviço"
              placeholderTextColor="#91A19B"
              value={nome}
              onChangeText={setNome}
            />

            <Text style={styles.rotuloCampo}>
              Descrição
            </Text>

            <TextInput
              style={[styles.campoTexto, styles.campoDescricao]}
              placeholder="Descreva o serviço (opcional)"
              placeholderTextColor="#91A19B"
              value={descricao}
              onChangeText={setDescricao}
              multiline
              textAlignVertical="top"
            />

            <Text style={styles.rotuloCampo}>
              Valor
            </Text>

            <TextInput
              style={styles.campoTexto}
              placeholder="Opcional — R$ 0,00"
              placeholderTextColor="#91A19B"
              value={valor}
              onChangeText={(texto) => {
                if (texto.trim() === '') {
                  setValor('');
                  return;
                }

                const numeros = texto.replace(/\D/g, '');

                const valorFormatado = (Number(numeros) / 100).toLocaleString(
                  'pt-BR',
                  {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }
                );

                setValor(valorFormatado);
              }}
              keyboardType="numeric"
            />

            <Text style={styles.rotuloCampo}>
              Duração da sessão (minutos)
            </Text>

            <Text style={styles.ajudaCampo}>
              Informe quanto tempo dura cada atendimento. Deixe vazio se ainda não estiver definido.
            </Text>

            <TextInput
              style={styles.campoTexto}
              placeholder="Ex.: 30, 45 ou 60"
              placeholderTextColor="#91A19B"
              value={duracaoMinutos}
              onChangeText={(texto) => {
                setDuracaoMinutos(texto.replace(/\D/g, ''));
              }}
              keyboardType="numeric"
            />

            <Text style={styles.rotuloCampo}>
              Local de atendimento
            </Text>

            <Text style={styles.ajudaCampo}>
              Defina onde este serviço poderá ser realizado.
            </Text>

            <View style={styles.listaLocais}>
              {locaisAtendimento.map((local) => (
                <Pressable
                  key={local.valor}
                  style={[
                    styles.opcaoLocal,
                    localAtendimento === local.valor &&
                      styles.opcaoLocalAtiva,
                  ]}
                  onPress={() => setLocalAtendimento(local.valor)}
                >
                  <View style={styles.opcaoLocalTexto}>
                    <Text
                      style={[
                        styles.textoOpcaoLocal,
                        localAtendimento === local.valor &&
                          styles.textoOpcaoLocalAtivo,
                      ]}
                    >
                      {local.titulo}
                    </Text>
                  </View>

                  {localAtendimento === local.valor && (
                    <Ionicons
                      name="checkmark-circle"
                      size={19}
                      color="#FFFFFF"
                    />
                  )}
                </Pressable>
              ))}
            </View>

            <Pressable
              style={styles.botaoSalvar}
              onPress={salvarServico}
              disabled={salvando}
            >
              {salvando ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons
                    name="save-outline"
                    size={19}
                    color="#FFFFFF"
                  />

                  <Text style={styles.textoBotaoSalvar}>
                    {idEditando
                      ? 'Salvar alterações'
                      : 'Cadastrar serviço'}
                  </Text>
                </>
              )}
            </Pressable>

            <Pressable
              style={styles.botaoCancelar}
              onPress={limparFormulario}
              disabled={salvando}
            >
              <Text style={styles.textoBotaoCancelar}>
                Cancelar
              </Text>
            </Pressable>
          </View>
        ) : (
          <>
            {/* CARREGAMENTO */}

            {carregando ? (
              <View style={styles.estadoVazio}>
                <ActivityIndicator
                  size="large"
                  color="#397F78"
                />

                <Text style={styles.descricaoVazio}>
                  Carregando serviços...
                </Text>
              </View>
            ) : servicos.length === 0 ? (
              /* LISTA VAZIA */

              <View style={styles.estadoVazio}>
                <View style={styles.iconeVazio}>
                  <Ionicons
                    name="medical-outline"
                    size={34}
                    color="#397F78"
                  />
                </View>

                <Text style={styles.tituloVazio}>
                  Nenhum serviço cadastrado
                </Text>

                <Text style={styles.descricaoVazio}>
                  Os serviços cadastrados aparecerão aqui.
                </Text>
              </View>
            ) : (
              /* LISTAGEM */

              servicos.map((servico) => (
                <View
                  key={servico.id}
                  style={styles.cartaoServico}
                >
                  <Text style={styles.categoriaServico}>
                    SERVIÇO
                  </Text>

                  <Text style={styles.nomeServico}>
                    {servico.nome}
                  </Text>

                  <Text style={styles.descricaoServico}>
                    {servico.descricao || 'Nenhuma descrição cadastrada.'}
                  </Text>

                  <View style={styles.detalhesServico}>
                    <View style={styles.linhaDetalhe}>
                      <Ionicons
                        name="location-outline"
                        size={17}
                        color="#397F78"
                      />

                      <Text style={styles.textoDetalhe}>
                        {obterNomeLocal(servico.local_atendimento)}
                      </Text>
                    </View>

                    <View style={styles.linhaDetalhe}>
                      <Ionicons
                        name="cash-outline"
                        size={17}
                        color="#397F78"
                      />

                      <Text style={styles.textoDetalhe}>
                        {servico.valor !== null &&
                        servico.valor !== undefined
                          ? `R$ ${Number(servico.valor).toFixed(2).replace('.', ',')}`
                          : 'Valor não informado'}
                      </Text>
                    </View>

                    <View style={styles.linhaDetalhe}>
                      <Ionicons
                        name="time-outline"
                        size={17}
                        color="#397F78"
                      />

                      <Text style={styles.textoDetalhe}>
                        {servico.duracao_minutos
                          ? `${servico.duracao_minutos} minutos por sessão`
                          : 'Duração não configurada'}
                      </Text>
                    </View>
                  </View>

                  {/* EDITAR */}

                  <Pressable
                    style={styles.botaoEditar}
                    onPress={() => iniciarEdicao(servico)}
                  >
                    <Ionicons
                      name="create-outline"
                      size={18}
                      color="#397F78"
                    />

                    <Text style={styles.textoBotaoEditar}>
                      Editar serviço
                    </Text>
                  </Pressable>

                  {/* AÇÕES */}

                  <View style={styles.acoesServico}>
                    <Pressable
                      style={styles.botaoExcluir}
                      onPress={() => excluirServico(servico)}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={18}
                        color="#B34A4A"
                      />

                      <Text style={styles.textoBotaoExcluir}>
                        Excluir
                      </Text>
                    </Pressable>
                  </View>
                </View>
              ))
            )}

            {/* ADICIONAR SERVIÇO */}

            <Pressable
              style={styles.botaoAdicionar}
              onPress={() => {
                limparFormulario();
                setModoFormulario(true);
              }}
            >
              <Ionicons
                name="add"
                size={22}
                color="#FFFFFF"
              />

              <Text style={styles.textoBotaoAdicionar}>
                Novo serviço
              </Text>
            </Pressable>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },

  container: {
    flexGrow: 1,
    padding: 24,
    backgroundColor: '#F5F9F7',
  },

  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 28,
  },

  botaoVoltar: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#EAF5F0',
    alignItems: 'center',
    justifyContent: 'center',
  },

  cabecalhoTexto: {
    flex: 1,
    marginLeft: 13,
  },

  titulo: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#285D56',
  },

  subtitulo: {
    fontSize: 13,
    color: '#71847E',
    marginTop: 4,
  },

  areaConteudo: {
    flex: 1,
  },

  tituloArea: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },

  tituloSecao: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#344B44',
  },

  descricaoSecao: {
    fontSize: 12,
    color: '#71847E',
    marginTop: 5,
  },

  contador: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#EAF5F0',
    alignItems: 'center',
    justifyContent: 'center',
  },

  textoContador: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#397F78',
  },

  estadoVazio: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E3ECE8',
    alignItems: 'center',
    padding: 28,
    marginBottom: 20,
  },

  iconeVazio: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: '#EAF5F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },

  tituloVazio: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#344B44',
    textAlign: 'center',
  },

  descricaoVazio: {
    fontSize: 12,
    color: '#71847E',
    textAlign: 'center',
    marginTop: 7,
    lineHeight: 19,
  },

  formulario: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E3ECE8',
    padding: 18,
    marginBottom: 20,
  },

  tituloFormulario: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#344B44',
    marginBottom: 20,
  },

  rotuloCampo: {
    fontSize: 13,
    fontWeight: '600',
    color: '#344B44',
    marginBottom: 7,
    marginTop: 12,
  },

  campoTexto: {
    backgroundColor: '#F8FAF9',
    borderWidth: 1,
    borderColor: '#DCE8E2',
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 13,
    color: '#344B44',
  },

  campoDescricao: {
    minHeight: 110,
  },

  ajudaCampo: {
    fontSize: 12,
    color: '#71847E',
    marginBottom: 10,
  },

  listaLocais: {
    gap: 8,
  },

  opcaoLocal: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 13,
    paddingVertical: 13,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#DCE8E2',
    backgroundColor: '#F8FAF9',
  },

  opcaoLocalAtiva: {
    backgroundColor: '#397F78',
    borderColor: '#397F78',
  },

  opcaoLocalTexto: {
    flex: 1,
  },

  textoOpcaoLocal: {
    fontSize: 13,
    fontWeight: '600',
    color: '#397F78',
  },

  textoOpcaoLocalAtivo: {
    color: '#FFFFFF',
  },

  botaoSalvar: {
    backgroundColor: '#397F78',
    borderRadius: 10,
    padding: 14,
    marginTop: 22,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },

  textoBotaoSalvar: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },

  botaoCancelar: {
    padding: 13,
    alignItems: 'center',
    marginTop: 5,
  },

  textoBotaoCancelar: {
    color: '#71847E',
    fontSize: 13,
    fontWeight: '600',
  },

  cartaoServico: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E3ECE8',
    padding: 16,
    marginBottom: 12,
  },

  cartaoCabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },

  categoriaServico: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#397F78',
  },

  nomeServico: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#344B44',
    marginBottom: 7,
  },

  descricaoServico: {
    fontSize: 13,
    color: '#71847E',
    lineHeight: 20,
  },

  detalhesServico: {
    marginTop: 14,
    gap: 9,
  },

  linhaDetalhe: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  textoDetalhe: {
    fontSize: 12,
    color: '#71847E',
    flex: 1,
  },

  botaoEditar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderWidth: 1,
    borderColor: '#DCE8E2',
    borderRadius: 9,
    padding: 10,
    marginTop: 14,
  },

  textoBotaoEditar: {
    color: '#397F78',
    fontSize: 13,
    fontWeight: '600',
  },

  acoesServico: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },

  botaoExcluir: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderWidth: 1,
    borderColor: '#F0DADA',
    borderRadius: 9,
    padding: 10,
  },

  textoBotaoExcluir: {
    color: '#B34A4A',
    fontSize: 13,
    fontWeight: '600',
  },

  botaoAdicionar: {
    backgroundColor: '#397F78',
    borderRadius: 11,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 5,
  },

  textoBotaoAdicionar: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
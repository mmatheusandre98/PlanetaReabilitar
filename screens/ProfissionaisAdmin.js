import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  ScrollView,
  Alert,
  Image,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../supabase';
import FormularioProfissional from './FormularioProfissional';
import * as ImagePicker from 'expo-image-picker';
import { decode } from 'base64-arraybuffer';
import { useUrlFoto } from '../utils/fotos';

export default function ProfissionaisAdmin({ onVoltar }) {
  const [servicos, setServicos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  const [servicosSelecionados, setServicosSelecionados] = useState([]);

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [senha, setSenha] = useState('');

  const [horariosSelecionados, setHorariosSelecionados] = useState([]);
  const [carregandoCadastro, setCarregandoCadastro] = useState(false);
  const [profissionalEditandoId, setProfissionalEditandoId] = useState(null);
  const [formularioVisivel, setFormularioVisivel] = useState(false);
  const [profissionais, setProfissionais] = useState([]);
  const [carregandoProfissionais, setCarregandoProfissionais] = useState(true);
  const [erroProfissionais, setErroProfissionais] = useState(null);

  const [fotoPerfil, setFotoPerfil] = useState(null);
  const [fotoPerfilAtual, setFotoPerfilAtual] = useState(null);
  const [carregandoFoto, setCarregandoFoto] = useState(false);

  const escolherFotoGaleria = async () => {
    const permissao =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissao.granted) {
      Alert.alert(
        'Permissão necessária',
        'Precisamos de acesso à galeria para escolher uma foto.'
      );
      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
      base64: true,
    });

    if (!resultado.canceled) {
      setFotoPerfil(resultado.assets[0]);
    }
  };

  const tirarFoto = async () => {
    const permissao =
      await ImagePicker.requestCameraPermissionsAsync();

    if (!permissao.granted) {
      Alert.alert(
        'Permissão necessária',
        'Precisamos de acesso à câmera para tirar uma foto.'
      );
      return;
    }

    const resultado = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
      base64: true,
    });

    if (!resultado.canceled) {
      setFotoPerfil(resultado.assets[0]);
    }
  };

  const enviarFotoPerfil = async () => {
    if (!fotoPerfil) return null;

    if (!fotoPerfil.base64) {
      throw new Error('Não foi possível ler os dados da imagem selecionada.');
    }

    const {
      data: { user },
      error: erroUsuario,
    } = await supabase.auth.getUser();

    if (erroUsuario || !user) {
      throw new Error('Não foi possível identificar o administrador logado.');
    }

    const tipoImagem = fotoPerfil.mimeType || 'image/jpeg';

    const extensao =
      tipoImagem === 'image/png'
        ? 'png'
        : tipoImagem === 'image/webp'
          ? 'webp'
          : 'jpg';

    // A pasta precisa ser o id da profissional editada, porque a política
    // do bucket libera a leitura pela pasta do próprio usuário. Só cai no
    // id de quem está logado ao cadastrar alguém novo, quando a conta dela
    // ainda não existe.
    const idPasta = profissionalEditandoId || user.id;

    const caminhoFoto =
      `${idPasta}/${Date.now()}-${Math.random().toString(36).slice(2)}.${extensao}`;

    const { error } = await supabase.storage
      .from('fotos-perfil')
      .upload(caminhoFoto, decode(fotoPerfil.base64), {
        contentType: tipoImagem,
        upsert: false,
      });

    if (error) {
      console.error('Erro ao enviar foto:', error);
      throw new Error('Não foi possível enviar a foto ao armazenamento.');
    }

    return caminhoFoto;
  };

  const diasSemana = [
    { id: 1, nome: 'Segunda-feira' },
    { id: 2, nome: 'Terça-feira' },
    { id: 3, nome: 'Quarta-feira' },
    { id: 4, nome: 'Quinta-feira' },
    { id: 5, nome: 'Sexta-feira' },
    { id: 6, nome: 'Sábado' },
  ];

  const turnos = [
    { id: 'manha', nome: 'Manhã', inicio: '08:00', fim: '12:00' },
    { id: 'tarde', nome: 'Tarde', inicio: '13:00', fim: '17:00' },
    { id: 'dia_todo', nome: 'Dia todo', inicio: '08:00', fim: '17:00' },
  ];

  useEffect(() => {
    carregarServicos();
    carregarProfissionais();
  }, []);

  async function carregarServicos() {
    setCarregando(true);
    setErro(null);

    const { data, error } = await supabase
      .from('servicos')
      .select('id, nome')
      .eq('ativo', true)
      .order('nome');

    if (error) {
      console.error('Erro ao carregar serviços:', error);
      setErro('Não foi possível carregar os serviços.');
    } else {
      setServicos(data || []);
    }

    setCarregando(false);
  }

  async function carregarProfissionais() {
    setCarregandoProfissionais(true);
    setErroProfissionais(null);

    try {
      const { data, error } = await supabase.rpc(
        'listar_profissionais_admin_detalhado'
      );

      if (error) {
        console.error('Erro ao carregar profissionais:', error);
        setErroProfissionais('Não foi possível carregar os profissionais.');
        return;
      }

      setProfissionais(data || []);

    } catch (erro) {
      console.error('Erro inesperado ao carregar profissionais:', erro);
      setErroProfissionais('Não foi possível carregar os profissionais.');
    } finally {
      setCarregandoProfissionais(false);
    }
  }

  async function excluirProfissional(profissional) {
    Alert.alert(
      'Excluir profissional',
      `Tem certeza de que deseja excluir definitivamente ${profissional.profissional_nome}?\n\nEssa ação não poderá ser desfeita.`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Excluir definitivamente',
          style: 'destructive',
          onPress: async () => {
            try {
              const { data, error } = await supabase.functions.invoke(
                'gerenciar-profissionais',
                {
                  body: {
                    acao: 'excluir',
                    profissional_id: profissional.profissional_id,
                  },
                }
              );

              if (error || data?.erro || data?.sucesso === false) {
                let detalheErro = data?.erro;

                if (!detalheErro && error?.context?.json) {
                  try {
                    const resposta = await error.context.json();
                    detalheErro = resposta?.erro;
                  } catch {
                    // Mantém a mensagem original.
                  }
                }

                Alert.alert(
                  'Não foi possível excluir',
                  detalheErro ||
                    error?.message ||
                    'Ocorreu um erro ao excluir o profissional.'
                );

                return;
              }

              await carregarProfissionais();

              if (profissionalEditandoId === profissional.profissional_id) {
                setProfissionalEditandoId(null);
                setNome('');
                setEmail('');
                setTelefone('');
                setSenha('');
                setServicosSelecionados([]);
                setHorariosSelecionados([]);
              }

              Alert.alert(
                'Sucesso',
                'Profissional excluído definitivamente.'
              );
            } catch (erro) {
              console.error('Erro ao excluir profissional:', erro);

              Alert.alert(
                'Erro',
                'Ocorreu um problema inesperado ao excluir o profissional.'
              );
            }
          },
        },
      ]
    );
  }

  async function selecionarProfissionalParaEditar(profissional) {
    setProfissionalEditandoId(profissional.profissional_id);
    setFormularioVisivel(true);

    setFotoPerfil(null);
    setFotoPerfilAtual(null);
    setFotoPerfilAtual(profissional.foto_perfil || null);

    setNome(profissional.profissional_nome || '');
    setEmail(profissional.email || '');
    setTelefone(profissional.telefone || '');
    setSenha('');

    setServicosSelecionados(
      (profissional.servicos || []).map((servico) => servico.id)
    );

    const horarios = profissional.horarios || [];

const novosHorarios = [];

horarios.forEach((item) => {
  const servicoId = item.servico_id;

  // Horários antigos sem serviço não serão associados por suposição.
  if (!servicoId) return;

  const dia = item.dia_semana;
  const inicio = String(item.hora_inicio).slice(0, 5);
  const fim = String(item.hora_fim).slice(0, 5);

  if (inicio === '08:00' && fim === '12:00') {
    novosHorarios.push({
      chave: `${servicoId}-${dia}-manha-0`,
      servico_id: servicoId,
      dia_semana: dia,
      hora_inicio: inicio,
      hora_fim: fim,
    });
  }

  if (inicio === '13:00' && fim === '17:00') {
    novosHorarios.push({
      chave: `${servicoId}-${dia}-tarde-0`,
      servico_id: servicoId,
      dia_semana: dia,
      hora_inicio: inicio,
      hora_fim: fim,
    });
  }
});

setHorariosSelecionados(novosHorarios);
  }

  function alternarServico(servicoId) {
  const jaSelecionado = servicosSelecionados.includes(servicoId);

  if (jaSelecionado) {
    setServicosSelecionados((atuais) =>
      atuais.filter((id) => id !== servicoId)
    );

    setHorariosSelecionados((atuais) =>
      atuais.filter((item) => item.servico_id !== servicoId)
    );
  } else {
    setServicosSelecionados((atuais) => [
      ...atuais,
      servicoId,
    ]);
  }
}

  function alternarHorario(servicoId, dia, turno) {
  const chaveBase = `${servicoId}-${dia}`;

  if (turno.id === 'dia_todo') {
    const chaves = [
      `${chaveBase}-dia_todo-0`,
      `${chaveBase}-dia_todo-1`,
    ];

    setHorariosSelecionados((atuais) => {
      const jaSelecionado = chaves.every((chave) =>
        atuais.some((item) => item.chave === chave)
      );

      if (jaSelecionado) {
        return atuais.filter(
          (item) => !chaves.includes(item.chave)
        );
      }

      const semEssesHorarios = atuais.filter(
        (item) => !chaves.includes(item.chave)
      );

      return [
        ...semEssesHorarios,
        {
          chave: chaves[0],
          servico_id: servicoId,
          dia_semana: dia,
          hora_inicio: '08:00',
          hora_fim: '12:00',
        },
        {
          chave: chaves[1],
          servico_id: servicoId,
          dia_semana: dia,
          hora_inicio: '13:00',
          hora_fim: '17:00',
        },
      ];
    });

    return;
  }

  const chave = `${chaveBase}-${turno.id}-0`;

  setHorariosSelecionados((atuais) =>
    atuais.some((item) => item.chave === chave)
      ? atuais.filter((item) => item.chave !== chave)
      : [
          ...atuais,
          {
            chave,
            servico_id: servicoId,
            dia_semana: dia,
            hora_inicio: turno.inicio,
            hora_fim: turno.fim,
          },
        ]
  );
}

  function validarCadastro() {
    if (!nome.trim()) {
      return 'Informe o nome do profissional.';
    }

    if (!email.trim()) {
      return 'Informe o e-mail do profissional.';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return 'Informe um e-mail válido.';
    }

    if (!telefone.trim()) {
      return 'Informe o telefone do profissional.';
    }

    if (!profissionalEditandoId && senha.length < 6) {
      return 'A senha inicial deve ter pelo menos 6 caracteres.';
    }

    if (servicosSelecionados.length === 0) {
      return 'Selecione pelo menos um serviço.';
    }

    if (horariosSelecionados.length === 0) {
      return 'Selecione pelo menos um dia e horário.';
    }

    return null;
  }

  async function cadastrarProfissional() {
    const mensagemErro = validarCadastro();

    if (mensagemErro) {
      Alert.alert('Atenção', mensagemErro);
      return;
    }

    const editando = !!profissionalEditandoId;

    Alert.alert(
      editando ? 'Confirmar alterações' : 'Confirmar cadastro',
      editando
        ? `Deseja salvar as alterações de ${nome.trim()}?`
        : `Deseja cadastrar ${nome.trim()} como profissional?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: editando ? 'Salvar' : 'Cadastrar',
          onPress: async () => {
            setCarregandoCadastro(true);

            try {
              const caminhoFoto = await enviarFotoPerfil();

              const { data, error } = await supabase.functions.invoke(
                'gerenciar-profissionais',
                {
                  body: {
                    acao: editando ? 'editar' : 'cadastrar',
                    ...(editando && {
                      profissional_id: profissionalEditandoId,
                    }),
                    nome: nome.trim(),
                    email: email.trim().toLowerCase(),
                    telefone: telefone.trim(),
                    ...(caminhoFoto && { foto_perfil: caminhoFoto }),
                    ...(!editando && { senha }),
                    servicos: servicosSelecionados,
                   horarios: horariosSelecionados.map((item) => ({
  servico_id: item.servico_id,
  dia_semana: item.dia_semana,
  hora_inicio: item.hora_inicio,
  hora_fim: item.hora_fim,
})),
                  },
                }
              );

              if (error) {
                const detalhe = await error.context?.text?.();
                console.error(
                  'Erro da Edge Function:',
                  error.message,
                  detalhe
                );
              }

              if (error || data?.erro) {
                let detalheErro = data?.erro;

                if (!detalheErro && error?.context?.json) {
                  try {
                    const resposta = await error.context.json();
                    detalheErro = resposta?.erro;
                  } catch {
                    // Mantém a mensagem original.
                  }
                }

                Alert.alert(
                  editando ? 'Erro na edição' : 'Erro no cadastro',
                  detalheErro ||
                    error?.message ||
                    'Não foi possível concluir a operação.'
                );

                return;
              }

              setNome('');
              setEmail('');
              setTelefone('');
              setSenha('');
              setFotoPerfil(null);
              setFotoPerfilAtual(null);
              setCarregandoFoto(false);
              setServicosSelecionados([]);
              setHorariosSelecionados([]);
              setProfissionalEditandoId(null);
              setFormularioVisivel(false);

              await carregarProfissionais();

              Alert.alert(
                'Sucesso',
                editando
                  ? 'Profissional atualizado com sucesso.'
                  : 'Profissional cadastrado com sucesso.'
              );
            } catch (erro) {
              console.error('Erro ao salvar profissional:', erro);

              Alert.alert(
                'Erro',
                'Ocorreu um problema inesperado ao salvar o profissional.'
              );
            } finally {
              setCarregandoCadastro(false);
            }
          },
        },
      ]
    );
  }

  if (formularioVisivel) {
    return (
      <FormularioProfissional
        onVoltar={() => {
          setFotoPerfil(null);
          setFotoPerfilAtual(null);
          setCarregandoFoto(false);
          setFormularioVisivel(false);
        }}
        nome={nome}
        setNome={setNome}
        email={email}
        setEmail={setEmail}
        telefone={telefone}
        setTelefone={setTelefone}
        senha={senha}
        setSenha={setSenha}
        profissionalEditandoId={profissionalEditandoId}
        fotoPerfil={fotoPerfil}
        fotoPerfilAtual={fotoPerfilAtual}
        carregandoFoto={carregandoFoto}
        escolherFotoGaleria={escolherFotoGaleria}
        tirarFoto={tirarFoto}
        servicos={servicos}
        carregando={carregando}
        erro={erro}
        servicosSelecionados={servicosSelecionados}
        alternarServico={alternarServico}
        diasSemana={diasSemana}
        turnos={turnos}
        horariosSelecionados={horariosSelecionados}
        alternarHorario={alternarHorario}
        carregandoCadastro={carregandoCadastro}
        cadastrarProfissional={cadastrarProfissional}
      />
    );
  }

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
          Voltar ao painel
        </Text>
      </Pressable>

      <Text style={styles.titulo}>
        Gerenciar profissionais
      </Text>

      <Text style={styles.descricao}>
        Cadastre profissionais e configure seus serviços e horários.
      </Text>

      <Text style={styles.subtitulo}>
        Profissionais cadastrados
      </Text>

      <Pressable
        style={styles.cardCadastrar}
        onPress={() => {
          setProfissionalEditandoId(null);
          setNome('');
          setEmail('');
          setTelefone('');
          setSenha('');

          setFotoPerfil(null);
          setFotoPerfilAtual(null);
          setCarregandoFoto(false);

          setServicosSelecionados([]);
          setHorariosSelecionados([]);
          setFormularioVisivel(true);
        }}
      >
        <View style={styles.iconeCadastrar}>
          <Ionicons name="person-add-outline" size={25} color="#397F78" />
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.tituloCardCadastrar}>
            Cadastrar profissional
          </Text>
          <Text style={styles.descricaoCardCadastrar}>
            Adicione um novo profissional à equipe.
          </Text>
        </View>

        <Ionicons name="chevron-forward" size={22} color="#397F78" />
      </Pressable>

      {carregandoProfissionais ? (
        <ActivityIndicator size="large" color="#397F78" />
      ) : erroProfissionais ? (
        <Text style={styles.erro}>{erroProfissionais}</Text>
      ) : profissionais.length === 0 ? (
        <Text style={styles.descricao}>
          Nenhum profissional cadastrado.
        </Text>
      ) : (
        profissionais.map((profissional) => (
          <View
            key={profissional.profissional_id}
            style={styles.cardProfissional}
          >
            <View style={styles.marcaCard}>
              <Text style={styles.marcaPlaneta}>PLANETA</Text>
              <Text style={styles.marcaReabilitar}>REABILITAR SAÚDE</Text>
            </View>

            <View style={styles.cabecalhoProfissional}>
              <View style={styles.avatarProfissional}>
                <FotoProfissionalAdmin caminho={profissional.foto_perfil} />
              </View>

              <View style={styles.informacoesProfissional}>
                <Text style={styles.labelProfissional}>
                  PROFISSIONAL
                </Text>

                <Text style={styles.nomeProfissional}>
                  {profissional.profissional_nome || 'Nome não informado'}
                </Text>

                <View
                  style={[
                    styles.statusProfissional,
                    profissional.ativo
                      ? styles.statusAtivo
                      : styles.statusInativo,
                  ]}
                >
                  <View
                    style={[
                      styles.indicadorStatus,
                      {
                        backgroundColor: profissional.ativo
                          ? '#247A50'
                          : '#C0392B',
                      },
                    ]}
                  />

                  <Text
                    style={[
                      styles.textoStatus,
                      {
                        color: profissional.ativo
                          ? '#247A50'
                          : '#C0392B',
                      },
                    ]}
                  >
                    {profissional.ativo ? 'Ativo' : 'Inativo'}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.divisorCard} />

            <View style={styles.linhaInformacaoProfissional}>
              <Ionicons name="mail-outline" size={17} color="#397F78" />
              <Text style={styles.textoInformacaoProfissional}>
                {profissional.email || 'E-mail não informado'}
              </Text>
            </View>

            <View style={styles.linhaInformacaoProfissional}>
              <Ionicons name="call-outline" size={17} color="#397F78" />
              <Text style={styles.textoInformacaoProfissional}>
                {profissional.telefone || 'Telefone não informado'}
              </Text>
            </View>

            <View style={styles.divisorCard} />

            <Text style={styles.tituloDetalhesProfissional}>
              SERVIÇOS
            </Text>

            {(profissional.servicos || []).length > 0 ? (
              <View style={styles.listaDetalhesProfissional}>
                {profissional.servicos.map((servico) => (
                  <View key={servico.id} style={styles.itemDetalheProfissional}>
                    <Ionicons
                      name="checkmark-circle-outline"
                      size={16}
                      color="#397F78"
                    />
                    <Text style={styles.textoDetalheProfissional}>
                      {servico.nome}
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.textoSemDetalhes}>
                Nenhum serviço vinculado.
              </Text>
            )}

            <View style={styles.divisorCard} />

           
{(() => {
  const horarios = profissional.horarios || [];
  const servicosDoProfissional = profissional.servicos || [];

  const grupos = servicosDoProfissional
    .map((servico) => ({
      id: servico.id,
      nome: servico.nome,
      horarios: horarios.filter(
        (horario) => horario.servico_id === servico.id
      ),
    }))
    .filter((grupo) => grupo.horarios.length > 0);

  return grupos.length > 0 ? (
    <View style={styles.listaDetalhesProfissional}>
      {grupos.map((grupo) => (
        <View key={grupo.id} style={{ marginBottom: 12 }}>
          <Text
            style={[
              styles.textoDetalheProfissional,
              {
                fontWeight: 'bold',
                marginLeft: 0,
                marginBottom: 7,
                color: '#285D56',
              },
            ]}
          >
            {grupo.nome}
          </Text>

          {diasSemana.map((dia) => {
            const horariosDoDia = grupo.horarios.filter(
              (horario) => horario.dia_semana === dia.id
            );

            if (horariosDoDia.length === 0) return null;

            const temManha = horariosDoDia.some(
              (horario) =>
                String(horario.hora_inicio).slice(0, 5) === '08:00' &&
                String(horario.hora_fim).slice(0, 5) === '12:00'
            );

            const temTarde = horariosDoDia.some(
              (horario) =>
                String(horario.hora_inicio).slice(0, 5) === '13:00' &&
                String(horario.hora_fim).slice(0, 5) === '17:00'
            );

            const periodo =
              temManha && temTarde
                ? 'Dia todo'
                : temManha
                  ? 'Manhã'
                  : temTarde
                    ? 'Tarde'
                    : horariosDoDia
                        .map(
                          (horario) =>
                            `${String(horario.hora_inicio).slice(0, 5)} às ${String(horario.hora_fim).slice(0, 5)}`
                        )
                        .join(', ');

            return (
              <View
                key={`${grupo.id}-${dia.id}`}
                style={styles.itemDetalheProfissional}
              >
                <Ionicons
                  name="time-outline"
                  size={16}
                  color="#397F78"
                />

                <Text style={styles.textoDetalheProfissional}>
                  {dia.nome} · {periodo}
                </Text>
              </View>
            );
          })}
        </View>
      ))}
    </View>
  ) : (
    <Text style={styles.textoSemDetalhes}>
      Nenhum horário cadastrado.
    </Text>
  );
})()}


            <View style={styles.acoesProfissional}>
              <Pressable
                style={styles.botaoEditarProfissional}
                onPress={() => selecionarProfissionalParaEditar(profissional)}
              >
                <Ionicons name="create-outline" size={18} color="#FFFFFF" />
                <Text style={styles.textoAcaoProfissional}>
                  Editar
                </Text>
              </Pressable>

              <Pressable
                style={styles.botaoExcluirProfissional}
                onPress={() => excluirProfissional(profissional)}
              >
                <Ionicons name="trash-outline" size={18} color="#FFFFFF" />
                <Text style={styles.textoAcaoProfissional}>
                  Excluir
                </Text>
              </Pressable>
            </View>
          </View>
        ))
      )}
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

  erro: {
    color: '#C0392B',
    marginTop: 8,
  },

  cardCadastrar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#B8CEC5',
    borderStyle: 'dashed',
    borderRadius: 14,
    padding: 16,
    marginTop: 8,
  },

  iconeCadastrar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E2F1EC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },

  tituloCardCadastrar: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#285D56',
  },

  descricaoCardCadastrar: {
    fontSize: 12,
    color: '#71847E',
    marginTop: 4,
  },

  cardProfissional: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE8E3',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#285D56',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 5,
  },

  marcaCard: {
    alignItems: 'center',
    marginBottom: 16,
  },

  marcaPlaneta: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 2,
    color: '#397F78',
  },

  marcaReabilitar: {
    fontSize: 8,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    color: '#71847E',
  },

  cabecalhoProfissional: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  avatarProfissional: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#E2F1EC',
    borderWidth: 2,
    borderColor: '#D1EAE3',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },

  informacoesProfissional: {
    flex: 1,
  },

  labelProfissional: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
    color: '#71847E',
    marginBottom: 4,
  },

  nomeProfissional: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#285D56',
  },

  statusProfissional: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 7,
  },

  statusAtivo: {
    backgroundColor: '#E2F1EC',
  },

  statusInativo: {
    backgroundColor: '#FDECEC',
  },

  indicadorStatus: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 5,
  },

  textoStatus: {
    fontSize: 11,
    fontWeight: 'bold',
  },

  divisorCard: {
    height: 1,
    backgroundColor: '#DCE8E3',
    marginVertical: 14,
  },

  linhaInformacaoProfissional: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 7,
  },

  textoInformacaoProfissional: {
    flex: 1,
    fontSize: 13,
    color: '#52665F',
    marginLeft: 9,
  },

  tituloDetalhesProfissional: {
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 0.8,
    color: '#285D56',
    marginBottom: 9,
  },

  listaDetalhesProfissional: {
    gap: 8,
  },

  itemDetalheProfissional: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  textoDetalheProfissional: {
    flex: 1,
    fontSize: 13,
    color: '#52665F',
    marginLeft: 8,
  },

  textoSemDetalhes: {
    fontSize: 13,
    color: '#71847E',
  },

  acoesProfissional: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },

  botaoEditarProfissional: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#397F78',
    padding: 12,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },

  botaoExcluirProfissional: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#C0392B',
    padding: 12,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },

  textoAcaoProfissional: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },

  imagemAvatar: {
    width: '100%',
    height: '100%',
    borderRadius: 30,
  },
});

function FotoProfissionalAdmin({ caminho }) {
  const url = useUrlFoto(caminho);

  if (!url) {
    return (
      <Ionicons name="person" size={28} color="#397F78" />
    );
  }

  return (
    <Image
      source={{ uri: url }}
      style={styles.imagemAvatar}
      resizeMode="cover"
    />
  );
}
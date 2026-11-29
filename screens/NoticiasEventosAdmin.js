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

import { Image as ExpoImage } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../supabase';

const categoriasEventos = [
  'Palestra',
  'Workshop',
  'Encontro',
  'Campanha',
  'Roda de conversa',
  'Curso',
  'Ação especial',
];

export default function NoticiasEventosAdmin({ onVoltar }) {
  const [tipoSelecionado, setTipoSelecionado] = useState('noticias');

  const [noticias, setNoticias] = useState([]);
  const [eventos, setEventos] = useState([]);

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const [modoFormulario, setModoFormulario] = useState(false);

  const [idNoticiaEditando, setIdNoticiaEditando] = useState(null);
  const [idEventoEditando, setIdEventoEditando] = useState(null);

  const [titulo, setTitulo] = useState('');
  const [categoria, setCategoria] = useState('');
  const [descricao, setDescricao] = useState('');
  const [textoCompleto, setTextoCompleto] = useState('');
  const [imagemUrl, setImagemUrl] = useState('');
  const [imagemInvalida, setImagemInvalida] = useState(false);
  const [imagemCarregando, setImagemCarregando] = useState(false);
  const [ativo, setAtivo] = useState(true);

  const [dataEvento, setDataEvento] = useState('');
  const [horaEvento, setHoraEvento] = useState('');
  const [localEvento, setLocalEvento] = useState('');

  // MÁSCARA DE DATA DO EVENTO

  const mascararDataEvento = (texto) => {
    const numeros = texto.replace(/\D/g, '').slice(0, 8);

    if (numeros.length <= 2) {
      return numeros;
    }

    if (numeros.length <= 4) {
      return `${numeros.slice(0, 2)}/${numeros.slice(2)}`;
    }

    return `${numeros.slice(0, 2)}/${numeros.slice(2, 4)}/${numeros.slice(4)}`;
  };

  // MÁSCARA DE HORÁRIO DO EVENTO

  const mascararHoraEvento = (texto) => {
    const numeros = texto.replace(/\D/g, '').slice(0, 4);

    if (numeros.length <= 2) {
      return numeros;
    }

    return `${numeros.slice(0, 2)}:${numeros.slice(2)}`;
  };

  // CARREGAR NOTÍCIAS

  const carregarNoticias = useCallback(async () => {
    try {
      setCarregando(true);

      const { data, error } = await supabase
        .from('noticias')
        .select('*')
        .order('data_publicacao', { ascending: false });

      if (error) throw error;

      setNoticias(data || []);

    } catch (error) {
      console.error('Erro ao carregar notícias:', error);

      Alert.alert(
        'Erro',
        'Não foi possível carregar as notícias.'
      );

    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarNoticias();
  }, [carregarNoticias]);

  // CARREGAR EVENTOS

  const carregarEventos = useCallback(async () => {
    try {
      setCarregando(true);

      const { data, error } = await supabase
        .from('eventos')
        .select('*')
        .order('data_evento', { ascending: true });

      if (error) throw error;

      setEventos(data || []);

    } catch (error) {
      console.error('Erro ao carregar eventos:', error);

      Alert.alert(
        'Erro',
        'Não foi possível carregar os eventos.'
      );

    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    if (tipoSelecionado === 'eventos') {
      carregarEventos();
    }
  }, [tipoSelecionado, carregarEventos]);

  // LIMPAR FORMULÁRIO

  const limparFormulario = () => {
    setTitulo('');
    setCategoria('');
    setDescricao('');
    setTextoCompleto('');
    setImagemUrl('');
    setImagemInvalida(false);
    setImagemCarregando(false);
    setAtivo(true);

    setIdNoticiaEditando(null);
    setIdEventoEditando(null);

    setDataEvento('');
    setHoraEvento('');
    setLocalEvento('');

    setModoFormulario(false);
  };

  // INICIAR EDIÇÃO DE NOTÍCIA

  const iniciarEdicao = (noticia) => {
    setIdEventoEditando(null);

    setIdNoticiaEditando(noticia.id);
    setTitulo(noticia.titulo || '');
    setCategoria(noticia.categoria || '');
    setDescricao(noticia.descricao || '');
    setTextoCompleto(noticia.texto_completo || '');
    setImagemUrl(noticia.imagem_url || '');
    setImagemInvalida(false);
    setImagemCarregando(false);
    setAtivo(noticia.ativo);

    setModoFormulario(true);
  };

  // INICIAR EDIÇÃO DE EVENTO

  const iniciarEdicaoEvento = (evento) => {
    const data = new Date(evento.data_evento);

    const dia = String(data.getDate()).padStart(2, '0');
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const ano = data.getFullYear();

    const hora = String(data.getHours()).padStart(2, '0');
    const minuto = String(data.getMinutes()).padStart(2, '0');

    setIdNoticiaEditando(null);
    setIdEventoEditando(evento.id);

    setTitulo(evento.titulo || '');
    setCategoria(evento.categoria || '');
    setDescricao(evento.descricao || '');
    setTextoCompleto(evento.texto_completo || '');
    setImagemUrl(evento.imagem_url || '');
    setImagemInvalida(false);
    setImagemCarregando(false);
    setAtivo(evento.ativo);

    setDataEvento(`${dia}/${mes}/${ano}`);
    setHoraEvento(`${hora}:${minuto}`);
    setLocalEvento(evento.local || '');

    setModoFormulario(true);
  };

  // SALVAR NOTÍCIA

  const salvarNoticia = async () => {
    if (
      !titulo.trim() ||
      !categoria.trim() ||
      !descricao.trim() ||
      !textoCompleto.trim()
    ) {
      Alert.alert(
        'Campos obrigatórios',
        'Preencha o título, a categoria, a descrição e o texto completo da notícia.'
      );
      return;
    }

    try {
      setSalvando(true);

      const dadosNoticia = {
        titulo: titulo.trim(),
        categoria: categoria.trim(),
        descricao: descricao.trim(),
        texto_completo: textoCompleto.trim(),
        imagem_url: imagemUrl.trim() || null,
        ativo: ativo,
      };

      let error;

      if (idNoticiaEditando) {
        const resultado = await supabase
          .from('noticias')
          .update(dadosNoticia)
          .eq('id', idNoticiaEditando);

        error = resultado.error;

      } else {
        const resultado = await supabase
          .from('noticias')
          .insert(dadosNoticia);

        error = resultado.error;
      }

      if (error) throw error;

      const estavaEditando = idNoticiaEditando !== null;

      limparFormulario();

      await carregarNoticias();

      Alert.alert(
        'Sucesso',
        estavaEditando
          ? 'Notícia atualizada com sucesso!'
          : 'Notícia cadastrada com sucesso!'
      );

    } catch (error) {
      console.error('Erro ao salvar notícia:', error);

      Alert.alert(
        'Erro',
        error.message || 'Não foi possível salvar a notícia.'
      );

    } finally {
      setSalvando(false);
    }
  };

  // ALTERAR STATUS DA NOTÍCIA

  const alternarStatusNoticia = async (noticia) => {
    try {
      const novoStatus = !noticia.ativo;

      const { error } = await supabase
        .from('noticias')
        .update({ ativo: novoStatus })
        .eq('id', noticia.id);

      if (error) throw error;

      await carregarNoticias();

      Alert.alert(
        'Sucesso',
        novoStatus
          ? 'Notícia ativada com sucesso!'
          : 'Notícia ocultada com sucesso!'
      );

    } catch (error) {
      console.error('Erro ao alterar status:', error);

      Alert.alert(
        'Erro',
        'Não foi possível alterar o status da notícia.'
      );
    }
  };

  // EXCLUIR NOTÍCIA

  const excluirNoticia = (noticia) => {
    Alert.alert(
      'Excluir notícia',
      `Deseja realmente excluir "${noticia.titulo}"? Essa ação não poderá ser desfeita.`,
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
                .from('noticias')
                .delete()
                .eq('id', noticia.id);

              if (error) throw error;

              await carregarNoticias();

              Alert.alert(
                'Sucesso',
                'Notícia excluída com sucesso!'
              );

            } catch (error) {
              console.error('Erro ao excluir notícia:', error);

              Alert.alert(
                'Erro',
                'Não foi possível excluir a notícia.'
              );
            }
          },
        },
      ]
    );
  };

  // SALVAR EVENTO

  const salvarEvento = async () => {
    if (
      !titulo.trim() ||
      !categoria.trim() ||
      !descricao.trim() ||
      !textoCompleto.trim() ||
      !dataEvento.trim() ||
      !horaEvento.trim()
    ) {
      Alert.alert(
        'Campos obrigatórios',
        'Preencha o título, a categoria, a descrição, o texto completo, a data e o horário do evento.'
      );
      return;
    }

    const formatoData = /^(\d{2})\/(\d{2})\/(\d{4})$/;
    const formatoHora = /^([01]\d|2[0-3]):([0-5]\d)$/;

    const resultadoData = dataEvento.match(formatoData);

    if (!resultadoData || !formatoHora.test(horaEvento)) {
      Alert.alert(
        'Data ou horário inválido',
        'Utilize a data DD/MM/AAAA e o horário HH:MM.'
      );
      return;
    }

    const dia = Number(resultadoData[1]);
    const mes = Number(resultadoData[2]);
    const ano = Number(resultadoData[3]);

    const dataLocal = new Date(
      ano,
      mes - 1,
      dia,
      Number(horaEvento.slice(0, 2)),
      Number(horaEvento.slice(3, 5))
    );

    if (
      dataLocal.getFullYear() !== ano ||
      dataLocal.getMonth() !== mes - 1 ||
      dataLocal.getDate() !== dia
    ) {
      Alert.alert(
        'Data inválida',
        'Verifique o dia, mês e ano informados.'
      );
      return;
    }

    try {
      setSalvando(true);

      const dadosEvento = {
        titulo: titulo.trim(),
        categoria: categoria.trim(),
        descricao: descricao.trim(),
        texto_completo: textoCompleto.trim(),
        data_evento: dataLocal.toISOString(),
        local: localEvento.trim() || null,
        imagem_url: imagemUrl.trim() || null,
        ativo: ativo,
      };

      let error;

      if (idEventoEditando) {
        const resultado = await supabase
          .from('eventos')
          .update(dadosEvento)
          .eq('id', idEventoEditando);

        error = resultado.error;

      } else {
        const resultado = await supabase
          .from('eventos')
          .insert(dadosEvento);

        error = resultado.error;
      }

      if (error) throw error;

      const estavaEditando = idEventoEditando !== null;

      limparFormulario();

      await carregarEventos();

      Alert.alert(
        'Sucesso',
        estavaEditando
          ? 'Evento atualizado com sucesso!'
          : 'Evento cadastrado com sucesso!'
      );

    } catch (error) {
      console.error('Erro ao salvar evento:', error);

      Alert.alert(
        'Erro',
        error.message || 'Não foi possível salvar o evento.'
      );

    } finally {
      setSalvando(false);
    }
  };

  // ALTERAR STATUS DO EVENTO

  const alternarStatusEvento = async (evento) => {
    try {
      const novoStatus = !evento.ativo;

      const { error } = await supabase
        .from('eventos')
        .update({ ativo: novoStatus })
        .eq('id', evento.id);

      if (error) throw error;

      await carregarEventos();

      Alert.alert(
        'Sucesso',
        novoStatus
          ? 'Evento ativado com sucesso!'
          : 'Evento ocultado com sucesso!'
      );

    } catch (error) {
      console.error('Erro ao alterar status do evento:', error);

      Alert.alert(
        'Erro',
        'Não foi possível alterar o status do evento.'
      );
    }
  };

  // EXCLUIR EVENTO

  const excluirEvento = (evento) => {
    Alert.alert(
      'Excluir evento',
      `Deseja realmente excluir "${evento.titulo}"? Essa ação não poderá ser desfeita.`,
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
                .from('eventos')
                .delete()
                .eq('id', evento.id);

              if (error) throw error;

              await carregarEventos();

              Alert.alert(
                'Sucesso',
                'Evento excluído com sucesso!'
              );

            } catch (error) {
              console.error('Erro ao excluir evento:', error);

              Alert.alert(
                'Erro',
                'Não foi possível excluir o evento.'
              );
            }
          },
        },
      ]
    );
  };

  // CONTEÚDOS DA ABA SELECIONADA

  const conteudos = tipoSelecionado === 'noticias'
    ? noticias
    : eventos;

  // FORMATAÇÃO DE DATA E HORÁRIO DOS EVENTOS

  const formatarDataEvento = (data) => {
    if (!data) return '';

    return new Date(data).toLocaleDateString('pt-BR');
  };

  const formatarHoraEvento = (data) => {
    if (!data) return '';

    return new Date(data).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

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
            Notícias e eventos
          </Text>

          <Text style={styles.subtitulo}>
            Gerencie os conteúdos da clínica.
          </Text>
        </View>
      </View>

      {/* SELETOR DE ABAS */}

      <View style={styles.seletor}>
        <Pressable
          style={[
            styles.opcaoSeletor,
            tipoSelecionado === 'noticias' && styles.opcaoAtiva,
          ]}
          onPress={() => {
            limparFormulario();
            setTipoSelecionado('noticias');
          }}
        >
          <Ionicons
            name="newspaper-outline"
            size={19}
            color={tipoSelecionado === 'noticias' ? '#FFFFFF' : '#397F78'}
          />

          <Text
            style={[
              styles.textoSeletor,
              tipoSelecionado === 'noticias' && styles.textoAtivo,
            ]}
          >
            Notícias
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.opcaoSeletor,
            tipoSelecionado === 'eventos' && styles.opcaoAtiva,
          ]}
          onPress={() => {
            limparFormulario();
            setTipoSelecionado('eventos');
          }}
        >
          <Ionicons
            name="calendar-outline"
            size={19}
            color={tipoSelecionado === 'eventos' ? '#FFFFFF' : '#397F78'}
          />

          <Text
            style={[
              styles.textoSeletor,
              tipoSelecionado === 'eventos' && styles.textoAtivo,
            ]}
          >
            Eventos
          </Text>
        </Pressable>
      </View>

      {/* CONTEÚDO */}

      <View style={styles.areaConteudo}>
        <View style={styles.tituloArea}>
          <View>
            <Text style={styles.tituloSecao}>
              {tipoSelecionado === 'noticias'
                ? 'Notícias cadastradas'
                : 'Eventos cadastrados'}
            </Text>

            <Text style={styles.descricaoSecao}>
              {tipoSelecionado === 'noticias'
                ? 'Gerencie as publicações da clínica.'
                : 'Gerencie os próximos eventos da clínica.'}
            </Text>
          </View>

          <View style={styles.contador}>
            <Text style={styles.textoContador}>
              {conteudos.length}
            </Text>
          </View>
        </View>

        {/* FORMULÁRIO */}

        {modoFormulario ? (
          <View style={styles.formulario}>
            <Text style={styles.tituloFormulario}>
              {tipoSelecionado === 'noticias'
                ? (idNoticiaEditando ? 'Editar notícia' : 'Nova notícia')
                : (idEventoEditando ? 'Editar evento' : 'Novo evento')}
            </Text>

            <Text style={styles.rotuloCampo}>
              Título
            </Text>

            <TextInput
              style={styles.campoTexto}
              placeholder="Digite o título"
              placeholderTextColor="#91A19B"
              value={titulo}
              onChangeText={setTitulo}
            />

            {tipoSelecionado === 'noticias' && (
              <>
                <Text style={styles.rotuloCampo}>
                  Categoria
                </Text>

                <TextInput
                  style={styles.campoTexto}
                  placeholder="Ex.: Novidades, Saúde, Informativo..."
                  placeholderTextColor="#91A19B"
                  value={categoria}
                  onChangeText={setCategoria}
                />
              </>
            )}

            {/* CATEGORIA EXCLUSIVA DOS EVENTOS */}

            {tipoSelecionado === 'eventos' && (
              <>
                <Text style={styles.rotuloCampo}>
                  Categoria do evento
                </Text>

                <Text style={styles.ajudaCategoria}>
                  Selecione o tipo de atividade.
                </Text>

                <View style={styles.listaCategorias}>
                  {categoriasEventos.map((item) => (
                    <Pressable
                      key={item}
                      style={[
                        styles.opcaoCategoria,
                        categoria === item && styles.opcaoCategoriaAtiva,
                      ]}
                      onPress={() => setCategoria(item)}
                    >
                      <Text
                        style={[
                          styles.textoOpcaoCategoria,
                          categoria === item && styles.textoOpcaoCategoriaAtivo,
                        ]}
                      >
                        {item}
                      </Text>

                      {categoria === item && (
                        <Ionicons
                          name="checkmark-circle"
                          size={17}
                          color="#FFFFFF"
                        />
                      )}
                    </Pressable>
                  ))}
                </View>
              </>
            )}

            <Text style={styles.rotuloCampo}>
              Descrição
            </Text>

            <TextInput
              style={[styles.campoTexto, styles.campoDescricao]}
              placeholder="Escreva uma chamada curta para despertar o interesse do usuário."
              placeholderTextColor="#91A19B"
              value={descricao}
              onChangeText={setDescricao}
              multiline
              textAlignVertical="top"
            />

            <Text style={styles.rotuloCampo}>
              Texto completo
            </Text>

            <TextInput
              style={[styles.campoTexto, styles.campoTextoCompleto]}
              placeholder="Escreva aqui o conteúdo completo da publicação..."
              placeholderTextColor="#91A19B"
              value={textoCompleto}
              onChangeText={setTextoCompleto}
              multiline
              textAlignVertical="top"
            />

            {/* CAMPOS EXCLUSIVOS DOS EVENTOS */}

            {tipoSelecionado === 'eventos' && (
              <>
                <Text style={styles.rotuloCampo}>
                  Data do evento
                </Text>

                <TextInput
                  style={styles.campoTexto}
                  placeholder="DD/MM/AAAA"
                  placeholderTextColor="#91A19B"
                  value={dataEvento}
                  onChangeText={(texto) =>
                    setDataEvento(mascararDataEvento(texto))
                  }
                  keyboardType="numeric"
                  maxLength={10}
                />

                <Text style={styles.rotuloCampo}>
                  Horário
                </Text>

                <TextInput
                  style={styles.campoTexto}
                  placeholder="HH:MM"
                  placeholderTextColor="#91A19B"
                  value={horaEvento}
                  onChangeText={(texto) =>
                    setHoraEvento(mascararHoraEvento(texto))
                  }
                  keyboardType="numeric"
                  maxLength={5}
                />

                <Text style={styles.rotuloCampo}>
                  Local (opcional)
                </Text>

                <TextInput
                  style={styles.campoTexto}
                  placeholder="Onde será realizado?"
                  placeholderTextColor="#91A19B"
                  value={localEvento}
                  onChangeText={setLocalEvento}
                />
              </>
            )}

            <Text style={styles.rotuloCampo}>
              URL da imagem (opcional)
            </Text>

            <TextInput
              style={styles.campoTexto}
              placeholder="https://..."
              placeholderTextColor="#91A19B"
              value={imagemUrl}
              onChangeText={(texto) => {
                setImagemUrl(texto);
                setImagemInvalida(false);
                setImagemCarregando(texto.trim() !== '');
              }}
              autoCapitalize="none"
              keyboardType="url"
            />

            {/* PRÉ-VISUALIZAÇÃO DA IMAGEM */}

            {imagemUrl.trim() !== '' && (
              <View style={styles.preVisualizacao}>
                <Text style={styles.rotuloPreVisualizacao}>
                  Pré-visualização da imagem
                </Text>

                {imagemInvalida ? (
                  <View style={styles.erroImagem}>
                    <Ionicons
                      name="image-outline"
                      size={30}
                      color="#B34A4A"
                    />

                    <Text style={styles.textoErroImagem}>
                      Não foi possível carregar esta imagem.
                      Verifique se o endereço está correto.
                    </Text>
                  </View>
                ) : (
                  <>
                    <ExpoImage
                      key={imagemUrl.trim()}
                      source={{ uri: imagemUrl.trim() }}
                      style={styles.imagemPreVisualizacao}
                      contentFit="contain"
                      cachePolicy="none"
                      onLoad={() => {
                        setImagemCarregando(false);
                        setImagemInvalida(false);
                      }}
                      onError={() => {
                        setImagemCarregando(false);
                        setImagemInvalida(true);
                      }}
                    />

                    {imagemCarregando && (
                      <View style={styles.carregandoImagem}>
                        <ActivityIndicator color="#397F78" />
                        <Text style={styles.textoCarregandoImagem}>
                          Carregando imagem...
                        </Text>
                      </View>
                    )}
                  </>
                )}
              </View>
            )}

            <Text style={styles.rotuloCampo}>
              Status
            </Text>

            <View style={styles.opcoesStatus}>
              <Pressable
                style={[
                  styles.opcaoStatus,
                  ativo && styles.opcaoStatusAtiva,
                ]}
                onPress={() => setAtivo(true)}
              >
                <Text
                  style={[
                    styles.textoOpcaoStatus,
                    ativo && styles.textoOpcaoStatusAtivo,
                  ]}
                >
                  Ativo
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.opcaoStatus,
                  !ativo && styles.opcaoStatusAtiva,
                ]}
                onPress={() => setAtivo(false)}
              >
                <Text
                  style={[
                    styles.textoOpcaoStatus,
                    !ativo && styles.textoOpcaoStatusAtivo,
                  ]}
                >
                  Oculto
                </Text>
              </Pressable>
            </View>

            <Pressable
              style={styles.botaoSalvar}
              onPress={
                tipoSelecionado === 'noticias'
                  ? salvarNoticia
                  : salvarEvento
              }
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
                    {tipoSelecionado === 'noticias'
                      ? (idNoticiaEditando
                        ? 'Salvar alterações'
                        : 'Salvar notícia')
                      : (idEventoEditando
                        ? 'Salvar alterações'
                        : 'Salvar evento')}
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
                  Carregando conteúdos...
                </Text>
              </View>
            ) : conteudos.length === 0 ? (
              /* LISTA VAZIA */

              <View style={styles.estadoVazio}>
                <View style={styles.iconeVazio}>
                  <Ionicons
                    name={
                      tipoSelecionado === 'noticias'
                        ? 'newspaper-outline'
                        : 'calendar-outline'
                    }
                    size={34}
                    color="#397F78"
                  />
                </View>

                <Text style={styles.tituloVazio}>
                  Nenhum {tipoSelecionado === 'noticias'
                    ? 'conteúdo cadastrado'
                    : 'evento cadastrado'}
                </Text>

                <Text style={styles.descricaoVazio}>
                  {tipoSelecionado === 'noticias'
                    ? 'As notícias cadastradas aparecerão aqui.'
                    : 'Os eventos cadastrados aparecerão aqui.'}
                </Text>
              </View>
            ) : (
              /* LISTAGEM */

              conteudos.map((conteudo) => (
                <View
                  key={conteudo.id}
                  style={styles.cartaoNoticia}
                >
                  <View style={styles.cartaoCabecalho}>
                    <Text style={styles.categoriaNoticia}>
                      {conteudo.categoria || (
                        tipoSelecionado === 'noticias'
                          ? 'SEM CATEGORIA'
                          : 'EVENTO'
                      )}
                    </Text>

                    <View
                      style={[
                        styles.statusNoticia,
                        conteudo.ativo
                          ? styles.statusAtivo
                          : styles.statusInativo,
                      ]}
                    >
                      <Text
                        style={[
                          styles.textoStatus,
                          conteudo.ativo
                            ? styles.textoStatusAtivo
                            : styles.textoStatusInativo,
                        ]}
                      >
                        {conteudo.ativo ? 'Ativo' : 'Oculto'}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.tituloNoticia}>
                    {conteudo.titulo}
                  </Text>

                  <Text
                    style={styles.descricaoNoticia}
                    numberOfLines={3}
                  >
                    {conteudo.descricao}
                  </Text>

                  {tipoSelecionado === 'noticias' ? (
                    <Text style={styles.dataNoticia}>
                      Publicação: {new Date(
                        conteudo.data_publicacao
                      ).toLocaleDateString('pt-BR')}
                    </Text>
                  ) : (
                    <View style={styles.detalhesEvento}>
                      <View style={styles.linhaDetalheEvento}>
                        <Ionicons
                          name="calendar-outline"
                          size={16}
                          color="#397F78"
                        />

                        <Text style={styles.textoDetalheEvento}>
                          {formatarDataEvento(conteudo.data_evento)}
                        </Text>
                      </View>

                      <View style={styles.linhaDetalheEvento}>
                        <Ionicons
                          name="time-outline"
                          size={16}
                          color="#397F78"
                        />

                        <Text style={styles.textoDetalheEvento}>
                          {formatarHoraEvento(conteudo.data_evento)}
                        </Text>
                      </View>

                      {conteudo.local && (
                        <View style={styles.linhaDetalheEvento}>
                          <Ionicons
                            name="location-outline"
                            size={16}
                            color="#397F78"
                          />

                          <Text style={styles.textoDetalheEvento}>
                            {conteudo.local}
                          </Text>
                        </View>
                      )}
                    </View>
                  )}

                  {/* AÇÕES DAS NOTÍCIAS */}

                  {tipoSelecionado === 'noticias' && (
                    <>
                      <Pressable
                        style={styles.botaoEditar}
                        onPress={() => iniciarEdicao(conteudo)}
                      >
                        <Ionicons
                          name="create-outline"
                          size={18}
                          color="#397F78"
                        />

                        <Text style={styles.textoBotaoEditar}>
                          Editar notícia
                        </Text>
                      </Pressable>

                      <View style={styles.acoesNoticia}>
                        <Pressable
                          style={styles.botaoStatus}
                          onPress={() => alternarStatusNoticia(conteudo)}
                        >
                          <Ionicons
                            name={
                              conteudo.ativo
                                ? 'eye-off-outline'
                                : 'eye-outline'
                            }
                            size={18}
                            color="#397F78"
                          />

                          <Text style={styles.textoBotaoEditar}>
                            {conteudo.ativo ? 'Ocultar' : 'Ativar'}
                          </Text>
                        </Pressable>

                        <Pressable
                          style={styles.botaoExcluir}
                          onPress={() => excluirNoticia(conteudo)}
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
                    </>
                  )}

                  {/* AÇÕES DOS EVENTOS */}

                  {tipoSelecionado === 'eventos' && (
                    <>
                      <Pressable
                        style={styles.botaoEditar}
                        onPress={() => iniciarEdicaoEvento(conteudo)}
                      >
                        <Ionicons
                          name="create-outline"
                          size={18}
                          color="#397F78"
                        />

                        <Text style={styles.textoBotaoEditar}>
                          Editar evento
                        </Text>
                      </Pressable>

                      <View style={styles.acoesNoticia}>
                        <Pressable
                          style={styles.botaoStatus}
                          onPress={() => alternarStatusEvento(conteudo)}
                        >
                          <Ionicons
                            name={
                              conteudo.ativo
                                ? 'eye-off-outline'
                                : 'eye-outline'
                            }
                            size={18}
                            color="#397F78"
                          />

                          <Text style={styles.textoBotaoEditar}>
                            {conteudo.ativo ? 'Ocultar' : 'Ativar'}
                          </Text>
                        </Pressable>

                        <Pressable
                          style={styles.botaoExcluir}
                          onPress={() => excluirEvento(conteudo)}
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
                    </>
                  )}
                </View>
              ))
            )}

            {/* BOTÃO ADICIONAR */}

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
                {tipoSelecionado === 'noticias'
                  ? 'Nova notícia'
                  : 'Novo evento'}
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

  seletor: {
    flexDirection: 'row',
    backgroundColor: '#EAF1ED',
    borderRadius: 12,
    padding: 5,
    marginBottom: 25,
  },

  opcaoSeletor: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 12,
    borderRadius: 9,
  },

  opcaoAtiva: {
    backgroundColor: '#397F78',
  },

  textoSeletor: {
    fontSize: 13,
    fontWeight: '600',
    color: '#397F78',
  },

  textoAtivo: {
    color: '#FFFFFF',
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

  cartaoNoticia: {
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

  categoriaNoticia: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#397F78',
    textTransform: 'uppercase',
  },

  statusNoticia: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },

  statusAtivo: {
    backgroundColor: '#E3F4E9',
  },

  statusInativo: {
    backgroundColor: '#FCE9E9',
  },

  textoStatus: {
    fontSize: 10,
    fontWeight: 'bold',
  },

  textoStatusAtivo: {
    color: '#287A49',
  },

  textoStatusInativo: {
    color: '#B34A4A',
  },

  tituloNoticia: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#344B44',
    marginBottom: 7,
  },

  descricaoNoticia: {
    fontSize: 13,
    color: '#71847E',
    lineHeight: 20,
  },

  dataNoticia: {
    fontSize: 11,
    color: '#91A19B',
    marginTop: 12,
  },

  detalhesEvento: {
    marginTop: 14,
    gap: 9,
  },

  linhaDetalheEvento: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  textoDetalheEvento: {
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

  acoesNoticia: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },

  botaoStatus: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderWidth: 1,
    borderColor: '#DCE8E2',
    borderRadius: 9,
    padding: 10,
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
    minHeight: 120,
  },

  campoTextoCompleto: {
    minHeight: 240,
  },

  // ESTILOS DA SELEÇÃO DE CATEGORIA DOS EVENTOS

  ajudaCategoria: {
    fontSize: 12,
    color: '#71847E',
    marginBottom: 10,
  },

  listaCategorias: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  opcaoCategoria: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#DCE8E2',
    backgroundColor: '#F8FAF9',
  },

  opcaoCategoriaAtiva: {
    backgroundColor: '#397F78',
    borderColor: '#397F78',
  },

  textoOpcaoCategoria: {
    fontSize: 12,
    fontWeight: '600',
    color: '#397F78',
  },

  textoOpcaoCategoriaAtivo: {
    color: '#FFFFFF',
  },

  // ESTILOS DA PRÉ-VISUALIZAÇÃO DA IMAGEM

  preVisualizacao: {
    marginTop: 14,
    marginBottom: 8,
  },

  rotuloPreVisualizacao: {
    fontSize: 12,
    fontWeight: '600',
    color: '#71847E',
    marginBottom: 9,
  },

  imagemPreVisualizacao: {
    width: '100%',
    height: 180,
    borderRadius: 10,
    backgroundColor: '#EAF1ED',
  },

  opcoesStatus: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 3,
    marginBottom: 20,
  },

  opcaoStatus: {
    flex: 1,
    padding: 12,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#DCE8E2',
    alignItems: 'center',
  },

  opcaoStatusAtiva: {
    backgroundColor: '#397F78',
    borderColor: '#397F78',
  },

  textoOpcaoStatus: {
    fontSize: 13,
    fontWeight: '600',
    color: '#397F78',
  },

  textoOpcaoStatusAtivo: {
    color: '#FFFFFF',
  },

  botaoSalvar: {
    backgroundColor: '#397F78',
    borderRadius: 10,
    padding: 14,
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

  erroImagem: {
    width: '100%',
    minHeight: 140,
    borderRadius: 10,
    backgroundColor: '#FCE9E9',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 8,
  },

  textoErroImagem: {
    fontSize: 12,
    color: '#B34A4A',
    textAlign: 'center',
  },

  carregandoImagem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 10,
  },

  textoCarregandoImagem: {
    fontSize: 12,
    color: '#71847E',
  },
});
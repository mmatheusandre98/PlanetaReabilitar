
import React, { useState, useEffect, useCallback, useRef } from 'react';

import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
  StyleSheet,
  TextInput,
  ScrollView,
  Image,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../supabase';
import { useUrlFoto } from '../utils/fotos';

// =====================================================
// FUNÇÕES AUXILIARES
// =====================================================

function formatarDataHora(data) {
  if (!data) return '';

  const dataObj = new Date(data);

  if (Number.isNaN(dataObj.getTime())) return '';

  return dataObj.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// =====================================================
// TELA
// =====================================================

export default function DetalhesClinicosProfissional({
  paciente,
  onVoltar,
  temaEscuro = false,
  tamanhoTexto = 'normal',
  altoContraste = false,
}) {
  const [historicoClinico, setHistoricoClinico] = useState([]);
  const [usuarioIdAtual, setUsuarioIdAtual] = useState(null);

  const [carregandoHistorico, setCarregandoHistorico] = useState(true);
  const [erroHistorico, setErroHistorico] = useState('');

  const [tituloRegistro, setTituloRegistro] = useState('');
  const [conteudoRegistro, setConteudoRegistro] = useState('');
  const [salvandoRegistro, setSalvandoRegistro] = useState(false);
  const [erroRegistro, setErroRegistro] = useState('');

  const [registroEditando, setRegistroEditando] = useState(null);
  const [tituloEdicao, setTituloEdicao] = useState('');
  const [conteudoEdicao, setConteudoEdicao] = useState('');
  const [salvandoEdicao, setSalvandoEdicao] = useState(false);
  const [erroEdicao, setErroEdicao] = useState('');

  const requisicaoHistoricoRef = useRef(0);

  const escalaTexto = tamanhoTexto === 'aumentado' ? 1.2 : 1;

  const cores = {
    fundo: temaEscuro ? '#16211E' : '#EAF6F3',
    card: temaEscuro ? '#2B3B36' : '#FFFFFF',
    interno: temaEscuro ? '#22302C' : '#F4F8F6',
    texto: altoContraste
      ? temaEscuro ? '#FFFFFF' : '#000000'
      : temaEscuro ? '#EDF3F1' : '#244B43',
    secundario: altoContraste
      ? temaEscuro ? '#E0ECE7' : '#222222'
      : temaEscuro ? '#A9B6B2' : '#64748B',
    borda: altoContraste
      ? temaEscuro ? '#C5DED4' : '#222222'
      : temaEscuro ? '#40534C' : '#E3ECE8',
    principal: altoContraste ? '#00574F' : '#27836F',
    erro: temaEscuro ? '#FF8D8D' : '#B83232',
  };

  // =====================================================
  // CARREGA HISTÓRICO CLÍNICO
  // =====================================================

  const carregarHistorico = useCallback(async () => {
    if (!paciente?.id) return;

    const requisicaoAtual = ++requisicaoHistoricoRef.current;

    setCarregandoHistorico(true);
    setErroHistorico('');

    try {
      const { data: usuarioData, error: usuarioError } =
        await supabase.auth.getUser();

      if (usuarioError) throw usuarioError;

      const usuarioId = usuarioData?.user?.id;

      if (!usuarioId) {
        throw new Error('Não foi possível identificar o usuário conectado.');
      }

      if (requisicaoAtual !== requisicaoHistoricoRef.current) return;

      setUsuarioIdAtual(usuarioId);

      const { data, error } = await supabase.rpc(
        'listar_historico_clinico_paciente',
        {
          p_paciente_id: paciente.id,
        }
      );

      if (error) throw error;

      if (requisicaoAtual !== requisicaoHistoricoRef.current) return;

      setHistoricoClinico(data || []);
    } catch (error) {
      if (requisicaoAtual !== requisicaoHistoricoRef.current) return;

      console.error('Erro ao carregar histórico clínico:', error);
      setErroHistorico(
        error.message || 'Não foi possível carregar o histórico clínico.'
      );
    } finally {
      if (requisicaoAtual === requisicaoHistoricoRef.current) {
        setCarregandoHistorico(false);
      }
    }
  }, [paciente?.id]);

  useEffect(() => {
    carregarHistorico();

    return () => {
      requisicaoHistoricoRef.current += 1;
    };
  }, [carregarHistorico]);

  // =====================================================
  // CRIAR REGISTRO CLÍNICO
  // =====================================================

  const salvarRegistroClinico = async () => {
    if (!paciente?.id || !conteudoRegistro.trim()) {
      setErroRegistro('Informe o conteúdo do registro clínico.');
      return;
    }

    setSalvandoRegistro(true);
    setErroRegistro('');

    try {
      const { error } = await supabase.rpc('criar_registro_clinico', {
        p_paciente_id: paciente.id,
        p_conteudo: conteudoRegistro.trim(),
        p_titulo: tituloRegistro.trim() || null,
        p_agendamento_id: null,
      });

      if (error) throw error;

      setTituloRegistro('');
      setConteudoRegistro('');

      await carregarHistorico();
    } catch (error) {
      console.error('Erro ao salvar registro clínico:', error);
      setErroRegistro(
        error.message || 'Não foi possível salvar o registro clínico.'
      );
    } finally {
      setSalvandoRegistro(false);
    }
  };

  // =====================================================
  // INICIAR EDIÇÃO
  // =====================================================

  const iniciarEdicao = (registro) => {
    setRegistroEditando(registro.registro_id);
    setTituloEdicao(registro.titulo || '');
    setConteudoEdicao(registro.conteudo || '');
    setErroEdicao('');
  };

  const cancelarEdicao = () => {
    setRegistroEditando(null);
    setTituloEdicao('');
    setConteudoEdicao('');
    setErroEdicao('');
  };

  const fotoPaciente = useUrlFoto(paciente?.foto_perfil);

  // =====================================================
  // SALVAR EDIÇÃO
  // =====================================================

  const salvarEdicaoRegistro = async () => {
    if (!registroEditando || !conteudoEdicao.trim()) {
      setErroEdicao('Informe o conteúdo do registro clínico.');
      return;
    }

    setSalvandoEdicao(true);
    setErroEdicao('');

    try {
      const { error } = await supabase.rpc('atualizar_registro_clinico', {
        p_registro_id: registroEditando,
        p_titulo: tituloEdicao.trim() || null,
        p_conteudo: conteudoEdicao.trim(),
      });

      if (error) throw error;

      cancelarEdicao();
      await carregarHistorico();
    } catch (error) {
      console.error('Erro ao atualizar registro clínico:', error);
      setErroEdicao(
        error.message || 'Não foi possível atualizar o registro clínico.'
      );
    } finally {
      setSalvandoEdicao(false);
    }
  };

  // =====================================================
  // CAMPO DE INFORMAÇÃO CLÍNICA
  // =====================================================

  const renderInformacao = (titulo, valor) => (
    <View style={estilos.campoInformacao}>
      <Text
        style={[
          estilos.tituloCampo,
          { color: cores.texto, fontSize: 14 * escalaTexto },
        ]}
      >
        {titulo}
      </Text>

      <Text
        style={[
          estilos.valorCampo,
          { color: cores.secundario, fontSize: 14 * escalaTexto },
        ]}
      >
        {valor?.trim() || 'Não informado'}
      </Text>
    </View>
  );

  // =====================================================
  // RENDERIZAÇÃO
  // =====================================================

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: cores.fundo }}
      contentContainerStyle={estilos.container}
      keyboardShouldPersistTaps="handled"
    >
      <Pressable style={estilos.botaoVoltar} onPress={onVoltar}>
        <Ionicons name="arrow-back" size={21} color={cores.principal} />

        <Text
          style={{
            color: cores.principal,
            fontWeight: '700',
            fontSize: 15 * escalaTexto,
          }}
        >
          Voltar para meus pacientes
        </Text>
      </Pressable>

      <View style={estilos.cabecalho}>
  <View style={estilos.linhaCabecalho}>
   {fotoPaciente ? (
  <Image
    source={{ uri: fotoPaciente }}
    style={estilos.fotoPaciente}
    resizeMode="cover"
  />
) : (
  <Ionicons
    name="person-circle-outline"
    size={54}
    color={cores.principal}
  />
)}

    <Text
      style={[
        estilos.titulo,
        { color: cores.texto, fontSize: 23 * escalaTexto },
      ]}
    >
      {paciente?.nome || 'Paciente'}
    </Text>
  </View>

  <Text
    style={{
      color: cores.secundario,
      fontSize: 14 * escalaTexto,
      marginTop: 5,
    }}
  >
    Informações clínicas e histórico
  </Text>
</View>

      {/* DADOS CLÍNICOS GERAIS */}

      <View
        style={[
          estilos.card,
          { backgroundColor: cores.card, borderColor: cores.borda },
        ]}
      >
        <Text
          style={[
            estilos.tituloSecao,
            { color: cores.texto, fontSize: 17 * escalaTexto },
          ]}
        >
          Dados clínicos
        </Text>

        {renderInformacao(
          'Diagnósticos e condições de saúde',
          paciente?.diagnosticos_condicoes_saude
        )}

        {renderInformacao('Alergias', paciente?.alergias)}

        {renderInformacao(
          'Medicamentos em uso',
          paciente?.medicamentos_em_uso
        )}

        {renderInformacao(
          'Restrições e cuidados especiais',
          paciente?.restricoes_cuidados_especiais
        )}
      </View>

      {/* HISTÓRICO CLÍNICO */}

      <View
        style={[
          estilos.card,
          { backgroundColor: cores.card, borderColor: cores.borda },
        ]}
      >
        <Text
          style={[
            estilos.tituloSecao,
            { color: cores.texto, fontSize: 17 * escalaTexto },
          ]}
        >
          Meu histórico clínico
        </Text>

        <Text
          style={{
            color: cores.secundario,
            fontSize: 13 * escalaTexto,
            marginBottom: 15,
          }}
        >
          Aqui aparecem somente os registros feitos por você.
        </Text>

        {carregandoHistorico ? (
          <ActivityIndicator size="large" color={cores.principal} />
        ) : erroHistorico ? (
          <View style={estilos.estado}>
            <Text
              style={{
                color: cores.erro,
                fontSize: 14 * escalaTexto,
                textAlign: 'center',
              }}
            >
              {erroHistorico}
            </Text>

            <Pressable
              style={[
                estilos.botaoAcao,
                { backgroundColor: cores.principal },
              ]}
              onPress={carregarHistorico}
            >
              <Text style={estilos.textoBotao}>Tentar novamente</Text>
            </Pressable>
          </View>
        ) : historicoClinico.length === 0 ? (
          <Text
            style={{
              color: cores.secundario,
              fontSize: 14 * escalaTexto,
              textAlign: 'center',
              paddingVertical: 15,
            }}
          >
            Você ainda não possui registros clínicos para este paciente.
          </Text>
        ) : (
          historicoClinico.map((registro) => (
            <View
              key={registro.registro_id}
              style={[
                estilos.registro,
                { backgroundColor: cores.interno, borderColor: cores.borda },
              ]}
            >
              {registroEditando === registro.registro_id ? (
                <>
                  <TextInput
                    style={[
                      estilos.input,
                      {
                        color: cores.texto,
                        borderColor: cores.borda,
                        backgroundColor: cores.card,
                        fontSize: 14 * escalaTexto,
                      },
                    ]}
                    placeholder="Título do registro"
                    placeholderTextColor={cores.secundario}
                    value={tituloEdicao}
                    onChangeText={setTituloEdicao}
                  />

                  <TextInput
                    style={[
                      estilos.input,
                      estilos.inputMultilinha,
                      {
                        color: cores.texto,
                        borderColor: cores.borda,
                        backgroundColor: cores.card,
                        fontSize: 14 * escalaTexto,
                      },
                    ]}
                    placeholder="Conteúdo do registro"
                    placeholderTextColor={cores.secundario}
                    value={conteudoEdicao}
                    onChangeText={setConteudoEdicao}
                    multiline
                    textAlignVertical="top"
                  />

                  {!!erroEdicao && (
                    <Text
                      style={{
                        color: cores.erro,
                        fontSize: 13 * escalaTexto,
                      }}
                    >
                      {erroEdicao}
                    </Text>
                  )}

                  <View style={estilos.linhaBotoes}>
                    <Pressable
                      style={[
                        estilos.botaoAcao,
                        { backgroundColor: cores.principal },
                      ]}
                      onPress={salvarEdicaoRegistro}
                      disabled={salvandoEdicao}
                    >
                      {salvandoEdicao ? (
                        <ActivityIndicator color="#FFFFFF" />
                      ) : (
                        <Text style={estilos.textoBotao}>Salvar</Text>
                      )}
                    </Pressable>

                    <Pressable
                      style={[
                        estilos.botaoSecundario,
                        { borderColor: cores.borda },
                      ]}
                      onPress={cancelarEdicao}
                      disabled={salvandoEdicao}
                    >
                      <Text
                        style={{
                          color: cores.texto,
                          fontWeight: '700',
                        }}
                      >
                        Cancelar
                      </Text>
                    </Pressable>
                  </View>
                </>
              ) : (
                <>
                  <Text
                    style={[
                      estilos.tituloRegistro,
                      { color: cores.texto, fontSize: 15 * escalaTexto },
                    ]}
                  >
                    {registro.titulo || 'Registro clínico'}
                  </Text>

                  <Text
                    style={{
                      color: cores.secundario,
                      fontSize: 12 * escalaTexto,
                      marginTop: 5,
                    }}
                  >
                    {formatarDataHora(registro.criado_em)}
                  </Text>

                  {!!registro.profissional_nome && (
                    <Text
                      style={{
                        color: cores.secundario,
                        fontSize: 12 * escalaTexto,
                        marginTop: 3,
                      }}
                    >
                      Profissional: {registro.profissional_nome}
                    </Text>
                  )}

                  <Text
                    style={[
                      estilos.conteudoRegistro,
                      { color: cores.texto, fontSize: 14 * escalaTexto },
                    ]}
                  >
                    {registro.conteudo}
                  </Text>

                  {registro.profissional_id === usuarioIdAtual && (
                    <Pressable
                      style={estilos.botaoEditar}
                      onPress={() => iniciarEdicao(registro)}
                    >
                      <Ionicons
                        name="create-outline"
                        size={17}
                        color={cores.principal}
                      />

                      <Text
                        style={{
                          color: cores.principal,
                          fontWeight: '700',
                          fontSize: 13 * escalaTexto,
                        }}
                      >
                        Editar registro
                      </Text>
                    </Pressable>
                  )}
                </>
              )}
            </View>
          ))
        )}
      </View>

      {/* NOVO REGISTRO */}

      <View
        style={[
          estilos.card,
          { backgroundColor: cores.card, borderColor: cores.borda },
        ]}
      >
        <Text
          style={[
            estilos.tituloSecao,
            { color: cores.texto, fontSize: 17 * escalaTexto },
          ]}
        >
          Novo registro clínico
        </Text>

        <Text
          style={{
            color: cores.secundario,
            fontSize: 13 * escalaTexto,
            marginBottom: 14,
          }}
        >
          Este registro ficará disponível somente para você.
        </Text>

        <TextInput
          style={[
            estilos.input,
            {
              color: cores.texto,
              borderColor: cores.borda,
              backgroundColor: cores.interno,
              fontSize: 14 * escalaTexto,
            },
          ]}
          placeholder="Título (opcional)"
          placeholderTextColor={cores.secundario}
          value={tituloRegistro}
          onChangeText={setTituloRegistro}
        />

        <TextInput
          style={[
            estilos.input,
            estilos.inputMultilinha,
            {
              color: cores.texto,
              borderColor: cores.borda,
              backgroundColor: cores.interno,
              fontSize: 14 * escalaTexto,
            },
          ]}
          placeholder="Descreva sua observação clínica..."
          placeholderTextColor={cores.secundario}
          value={conteudoRegistro}
          onChangeText={setConteudoRegistro}
          multiline
          textAlignVertical="top"
        />

        {!!erroRegistro && (
          <Text
            style={{
              color: cores.erro,
              fontSize: 13 * escalaTexto,
              marginBottom: 10,
            }}
          >
            {erroRegistro}
          </Text>
        )}

        <Pressable
          style={[
            estilos.botaoAcao,
            { backgroundColor: cores.principal },
            salvandoRegistro && { opacity: 0.7 },
          ]}
          onPress={salvarRegistroClinico}
          disabled={salvandoRegistro}
        >
          {salvandoRegistro ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="save-outline" size={18} color="#FFFFFF" />

              <Text style={estilos.textoBotao}>Salvar registro</Text>
            </>
          )}
        </Pressable>
      </View>
    </ScrollView>
  );
}

// =====================================================
// ESTILOS
// =====================================================

const estilos = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 35,
  },

  botaoVoltar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 20,
    paddingVertical: 8,
  },

  cabecalho: {
    marginBottom: 20,
  },

  titulo: {
    fontWeight: '800',
  },

  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },

  tituloSecao: {
    fontWeight: '800',
    marginBottom: 15,
  },

  campoInformacao: {
    marginBottom: 15,
  },

  tituloCampo: {
    fontWeight: '700',
    marginBottom: 5,
  },

  valorCampo: {
    lineHeight: 21,
  },

  registro: {
    borderRadius: 12,
    padding: 13,
    marginBottom: 12,
    borderWidth: 1,
  },

  tituloRegistro: {
    fontWeight: '800',
  },

  conteudoRegistro: {
    lineHeight: 22,
    marginTop: 12,
  },

  botaoEditar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    alignSelf: 'flex-start',
    marginTop: 14,
    paddingVertical: 5,
  },

  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 12,
  },

  inputMultilinha: {
    minHeight: 110,
  },

  botaoAcao: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },

  textoBotao: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  botaoSecundario: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 10,
    borderWidth: 1,
  },

  linhaBotoes: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 5,
  },

  estado: {
    alignItems: 'center',
    padding: 15,
    gap: 12,
  },
  linhaCabecalho: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 12,
},

fotoPaciente: {
  width: 54,
  height: 54,
  borderRadius: 27,
},
});

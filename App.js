import React, { useState, useEffect, useMemo, useRef } from 'react';

import {
  View,
  Text,
  ScrollView,
  StatusBar,
  Alert,
  StyleSheet,
  Pressable,
} from 'react-native';

import PagerView from 'react-native-pager-view';

import * as ImagePicker from 'expo-image-picker';
import { File } from 'expo-file-system';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as NavigationBar from 'expo-navigation-bar';
import * as Linking from 'expo-linking';
import { decode } from 'base64-arraybuffer';

import styles from './styles/estilos';

import TabButton from './components/TabButton';

import Inicio from './screens/Inicio';
import Servicos from './screens/Servicos';
import DetalhesServico from './screens/DetalhesServico';
import Sobre from './screens/Sobre';
import Perfil from './screens/Perfil';
import Configuracoes from './screens/Configuracoes';
import EditarPerfil from './screens/EditarPerfil';
import Entrar from './screens/Entrar';
import RedefinirSenha from './screens/RedefinirSenha';
import TrocarSenha from './screens/TrocarSenha';
import DetalhesNoticia from './screens/DetalhesNoticia';
import Pacientes from './screens/Pacientes';
import DetalhesPaciente from './screens/DetalhesPaciente';
import EditarPaciente from './screens/EditarPaciente';
import MeusAgendamentos from './screens/MeusAgendamentos';
import Agenda from './screens/Agenda';
import AgendaProfissional from './screens/AgendaProfissional';
import PainelAdmin from './screens/PainelAdmin';
import Notificacoes from './screens/Notificacoes';
import OrientacaoInicial from './screens/OrientacaoInicial';
import AreaProfissional from './screens/AreaProfissional';
import PacientesProfissional from './screens/PacientesProfissional';
import {
  obterUrlFoto,
  invalidarCacheFoto,
  useUrlFoto,
} from './utils/fotos';


import logoPlaneta from './assets/logo-planeta.png';
import { supabase } from './supabase';

import { fundoDoTema } from './utils/tema';

import {
  lerTexto,
  pararLeitura,
} from './utils/leituraEmVozAlta';

// =====================================================
// ENDEREÇO DE RETORNO DA AUTENTICAÇÃO
// =====================================================

const URL_REDIRECT_AUTENTICACAO = Linking.createURL('auth/callback');
const URL_REDIRECT_RECUPERACAO = Linking.createURL('auth/redefinir-senha');

const CONFIGURACOES_PADRAO = {
  tamanho_texto: 'normal',
  alto_contraste: false,
  leitura_em_voz_alta: false,
};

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
      ? { lineHeight: Math.round(estiloBase.lineHeight * 1.2) }
      : {}),
  };
}

export default function App() {
  const [telaAtual, setTelaAtual] = useState('Inicio');
  const [noticiaSelecionada, setNoticiaSelecionada] = useState(null);
  const abrirNoticia = (noticia) => {
  setNoticiaSelecionada(noticia);
  setTelaAnterior(telaAtual);
  setTelaAtual('DetalhesNoticia');
};
  const [telaAnterior, setTelaAnterior] = useState('Inicio');
  const [origemTrocarSenha, setOrigemTrocarSenha] = useState('Perfil');

  // SERVIÇOS SELECIONADOS
  const [servicoSelecionado, setServicoSelecionado] = useState(null);
  const abrirDetalhesServico = (servico) => {
  setServicoSelecionado(servico);
  setTelaAtual('DetalhesServico');
};
  const [servicoParaAgendamento, setServicoParaAgendamento] = useState(null);

  // SERVIÇOS CARREGADOS DO SUPABASE
  const [servicosBanco, setServicosBanco] = useState([]);
  const [carregandoServicos, setCarregandoServicos] = useState(true);

  useEffect(() => {
    let ativo = true;

    async function carregarServicos(mostrarCarregamento = false) {
      try {
        if (mostrarCarregamento) {
          setCarregandoServicos(true);
        }

       const { data, error } = await supabase.rpc(
  'listar_servicos_com_profissionais_ativos'
);

if (error) throw error;

        if (ativo) {
          setServicosBanco(data || []);
        }
      } catch (error) {
        console.error('Erro ao carregar serviços:', error);

        if (ativo && mostrarCarregamento) {
          Alert.alert('Erro', 'Não foi possível carregar os serviços.');
        }
      } finally {
        if (ativo && mostrarCarregamento) {
          setCarregandoServicos(false);
        }
      }
    }

    const canalServicos = supabase
      .channel('servicos-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'servicos',
        },
        () => {
          carregarServicos();
        }
      )

      .subscribe();

    carregarServicos(true);

    return () => {
      ativo = false;
      supabase.removeChannel(canalServicos);
    };
  }, []);

  // =====================================================
  // CONFIGURAÇÕES DO USUÁRIO
  // =====================================================

  const [configuracoesUsuario, setConfiguracoesUsuario] = useState({
    ...CONFIGURACOES_PADRAO,
  });

  const texto = (estilo) =>
    ajustarEstiloTexto(estilo, configuracoesUsuario.tamanho_texto);

  // =====================================================
  // LEITURA EM VOZ ALTA
  // =====================================================

  const propsLeitura = {
    leituraEmVozAlta: configuracoesUsuario.leitura_em_voz_alta,
    onLerTexto: lerTexto,
    onPararLeitura: pararLeitura,
  };

  useEffect(() => {
    if (!configuracoesUsuario.leitura_em_voz_alta) {
      pararLeitura();
    }
  }, [configuracoesUsuario.leitura_em_voz_alta]);

  const [carregandoConfiguracoes, setCarregandoConfiguracoes] = useState(false);

  // =====================================================
  // NOTÍCIAS E EVENTOS
  // =====================================================

  const [noticiasBanco, setNoticiasBanco] = useState([]);
const [eventosBanco, setEventosBanco] = useState([]);
const [carregandoConteudos, setCarregandoConteudos] = useState(false);
const [erroConteudos, setErroConteudos] = useState(null);
const [tentativaCarregamentoConteudos, setTentativaCarregamentoConteudos] =
  useState(0);

  // AGENDAMENTO PENDENTE DURANTE O LOGIN
  const [agendamentoPendente, setAgendamentoPendente] = useState(null);

  // ESTADOS DOS PACIENTES / DEPENDENTES
  const [pacientes, setPacientes] = useState([]);
  const [carregandoPacientes, setCarregandoPacientes] = useState(false);
  const [pacienteSelecionado, setPacienteSelecionado] = useState(null);

  // CONTROLE DA ORIGEM DA TELA DE DEPENDENTES
  const [origemPacientes, setOrigemPacientes] = useState('Perfil');
  const [origemAgendamentos, setOrigemAgendamentos] = useState('Perfil');

  // ATUALIZAÇÃO DA LISTA DE DEPENDENTES NA AGENDA
  const [atualizacaoDependentes, setAtualizacaoDependentes] = useState(0);

  // ESTADOS DOS AGENDAMENTOS
  const [agendamentos, setAgendamentos] = useState([]);
  const [carregandoAgendamentos, setCarregandoAgendamentos] = useState(false);
  const [cancelandoAgendamentoId, setCancelandoAgendamentoId] = useState(null);
  const [confirmandoPresencaId, setConfirmandoPresencaId] = useState(null);

  const [modoCadastro, setModoCadastro] = useState(false);

  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');

  const [mensagem, setMensagem] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [avisoPopup, setAvisoPopup] = useState('');

  // =====================================================
  // ESTADOS DA SESSÃO E DO PERFIL DO USUÁRIO
  // =====================================================

  const [usuarioLogado, setUsuarioLogado] = useState(null);
  const [sessaoCarregada, setSessaoCarregada] = useState(false);
  const [saudacaoVisivel, setSaudacaoVisivel] = useState(true);

const usuarioAnteriorId = useRef(null);

useEffect(() => {
  const usuarioAtualId = usuarioLogado?.id ?? null;

  if (usuarioAtualId !== usuarioAnteriorId.current) {
    setSaudacaoVisivel(true);
    usuarioAnteriorId.current = usuarioAtualId;
  }
}, [usuarioLogado?.id]);
  const [usuarioEhAdmin, setUsuarioEhAdmin] = useState(false);
  const [usuarioEhProfissional, setUsuarioEhProfissional] = useState(false);
  const [fotoPerfil, setFotoPerfil] = useState(null);
const [fotoPerfilUsuarioId, setFotoPerfilUsuarioId] = useState(null);
const [nomePerfil, setNomePerfil] = useState(null);
const [dadosPerfil, setDadosPerfil] = useState(null);
  const [notificacoesNaoLidas, setNotificacoesNaoLidas] = useState(0);
  const [orientacaoVista, setOrientacaoVista] = useState(true);

  // =====================================================
  // RECEBE LINKS DE CONFIRMAÇÃO DO SUPABASE
  // =====================================================

  const codigosAutenticacaoProcessados = useRef(new Set());
  const recuperacaoSenhaAtiva = useRef(false);

  useEffect(() => {
    let ativo = true;

    async function processarLinkAutenticacao(url) {
      try {
        const { path, queryParams } = Linking.parse(url);
        const codigo = queryParams?.code;

        if (
          typeof codigo !== 'string' ||
          codigosAutenticacaoProcessados.current.has(codigo)
        ) {
          return;
        }

        const caminhoNormalizado = (path || '').replace(/^\/+/, '');

        const ehRecuperacao =
          caminhoNormalizado === 'auth/redefinir-senha' ||
          caminhoNormalizado.endsWith('/auth/redefinir-senha') ||
          caminhoNormalizado === 'redefinir-senha';

        codigosAutenticacaoProcessados.current.add(codigo);
        recuperacaoSenhaAtiva.current = ehRecuperacao;

        const { error } = await supabase.auth.exchangeCodeForSession(codigo);

        if (error) {
          codigosAutenticacaoProcessados.current.delete(codigo);
          recuperacaoSenhaAtiva.current = false;
          throw error;
        }

        if (ativo) {
          if (ehRecuperacao) {
            setTelaAtual('RedefinirSenha');
          } else {
            setTelaAtual('Perfil');
            setAvisoPopup('E-mail confirmado com sucesso!');

            setTimeout(() => setAvisoPopup(''), 3500);
          }
        }
      } catch (error) {
        console.error('Erro ao processar link de autenticação:', error);
        recuperacaoSenhaAtiva.current = false;

        if (ativo) {
          Alert.alert(
            'Autenticação',
            'Não foi possível concluir essa etapa automaticamente. Solicite um novo link e tente novamente.'
          );
        }
      }
    }

    const assinatura = Linking.addEventListener('url', ({ url }) => {
      processarLinkAutenticacao(url);
    });

    Linking.getInitialURL().then((url) => {
      if (url) {
        processarLinkAutenticacao(url);
      }
    });

    return () => {
      ativo = false;
      assinatura.remove();
    };
  }, []);

  // =====================================================
  // NAVEGAÇÃO ENTRE AS PÁGINAS PRINCIPAIS
  // =====================================================

  const pagerRef = useRef(null);
  
const ignorarSelecaoPager = useRef(false);

  const paginaFinal = usuarioLogado ? 'Perfil' : 'Entrar';

    const paginasPrincipais = useMemo(
    () => {

if (usuarioEhAdmin) {
  return [
    {
      tela: 'PainelAdmin',
      label: 'Administração',
      icon: 'settings-outline',
      activeIcon: 'settings',
    },
    {
      tela: 'AreaProfissional',
      label: 'Área profissional',
      icon: 'person-outline',
      activeIcon: 'person',
    },
  ];
}
      if (usuarioEhProfissional && !usuarioEhAdmin) {
  return [
    {
      tela: 'AreaProfissional',
      label: 'Área profissional',
      icon: 'person-outline',
      activeIcon: 'person',
    },
  ];
}

      return [
        {
          tela: 'Inicio',
          label: 'Início',
          icon: 'home-outline',
          activeIcon: 'home',
        },
        {
          tela: 'Serviços',
          label: 'Serviços',
          icon: 'heart-outline',
          activeIcon: 'heart',
        },
        {
          tela: 'Agenda',
          label: 'Agenda',
          icon: 'calendar-outline',
          activeIcon: 'calendar',
        },
        {
          tela: 'Sobre',
          label: 'Sobre',
          icon: 'information-circle-outline',
          activeIcon: 'information-circle',
        },
        {
          tela: paginaFinal,
          label: paginaFinal,
          icon: 'person-outline',
          activeIcon: 'person',
        },
      ];
    },
    [paginaFinal, usuarioEhProfissional, usuarioEhAdmin]
  );

  const indiceTelaAtual = paginasPrincipais.findIndex(
    (pagina) => pagina.tela === telaAtual
  );

  const estaEmPaginaPrincipal = indiceTelaAtual !== -1;

  // Página em que o pager deve nascer. Quando ele remonta ao voltar de uma
  // tela de detalhe, precisa abrir na aba certa, e não na primeira.
  const indiceInicial =
    indiceTelaAtual === -1 ? 0 : indiceTelaAtual;

useEffect(() => {
  const indice = paginasPrincipais.findIndex(
    (pagina) => pagina.tela === telaAtual
  );

  if (indice === -1) {
    return;
  }

  ignorarSelecaoPager.current = true;

  pagerRef.current?.setPageWithoutAnimation(indice);

  const liberarSelecao = setTimeout(() => {
    ignorarSelecaoPager.current = false;
  }, 300);

  return () => clearTimeout(liberarSelecao);
}, [telaAtual, paginasPrincipais]);


  const navegarParaPagina = (destino) => {
    if (destino === 'Agenda') {
      setServicoParaAgendamento(null);
    }

    const indiceDestino = paginasPrincipais.findIndex(
      (pagina) => pagina.tela === destino
    );

    if (indiceDestino === -1) {
      setTelaAtual(destino);
      return;
    }

    if (destino === telaAtual && estaEmPaginaPrincipal) {
      return;
    }

    if (!estaEmPaginaPrincipal) {
      // Ao sair de uma tela de detalhe, troca a tela primeiro. O efeito
      // que sincroniza o pager roda depois e move para o índice certo.
      setTelaAtual(destino);
      return;
    }

    pagerRef.current?.setPage(indiceDestino);
  };

 const aoSelecionarPagina = (evento) => {
  if (ignorarSelecaoPager.current) {
    return;
  }

  const indice = evento.nativeEvent.position;
  const paginaSelecionada = paginasPrincipais[indice];

  if (paginaSelecionada) {
    setTelaAtual(paginaSelecionada.tela);
  }
};

  // =====================================================
  // BUSCAR PACIENTES NO SUPABASE
  // =====================================================

 useEffect(() => {
  let ativo = true;

  async function buscarPacientes() {
    if (!sessaoCarregada) {
      if (ativo) setCarregandoPacientes(false);
      return;
    }

    if (
      !usuarioLogado ||
      (telaAtual !== 'Inicio' &&
        telaAtual !== 'Pacientes' &&
        telaAtual !== 'CadastrarDependenteAgenda')
    ) {
      if (ativo) setCarregandoPacientes(false);
      return;
    }

    setCarregandoPacientes(true);

    try {
      const { data, error } = await supabase
        .from('pacientes')
        .select(`
          id,
          nome,
          data_nascimento,
          foto_perfil,
          criado_em,
          cpf,
          sexo,
          endereco_proprio,
          diagnosticos_condicoes_saude,
          alergias,
          medicamentos_em_uso,
          restricoes_cuidados_especiais
        `)
        .eq('usuario_id', usuarioLogado.id)
        .is('excluido_em', null)
        .order('criado_em', { ascending: false });

      if (!ativo) return;

      if (error) {
       console.error('Erro ao buscar pacientes:', error);
        Alert.alert('Erro', 'Não foi possível carregar os pacientes.');
      } else {
        setPacientes(data || []);
      }
    } catch (error) {
      console.error('Erro inesperado ao buscar pacientes:', error);

      if (ativo) {
        Alert.alert('Erro', 'Ocorreu um problema ao carregar os pacientes.');
      }
    } finally {
      if (ativo) setCarregandoPacientes(false);
    }
  }

  buscarPacientes();

  return () => {
    ativo = false;
  };
}, [telaAtual, usuarioLogado, sessaoCarregada]);

  // =====================================================
  // BUSCAR AGENDAMENTOS DO RESPONSÁVEL
  // =====================================================

  useEffect(() => {
    let ativo = true;

    async function carregarAgendamentos() {
      if (
        !usuarioLogado ||
        (telaAtual !== 'Inicio' && telaAtual !== 'MeusAgendamentos')
      ) {
        if (ativo) setCarregandoAgendamentos(false);
        return;
      }

      try {
        setCarregandoAgendamentos(true);

        const { data, error } = await supabase.rpc(
          'listar_meus_agendamentos'
        );

        if (error) throw error;

console.log(
  'AGENDAMENTOS RECEBIDOS:',
  JSON.stringify(data, null, 2)
);

if (ativo) {
  setAgendamentos(data || []);
}
      } catch (error) {
        console.error('Erro ao carregar agendamentos:', error);
        Alert.alert('Erro', 'Não foi possível carregar seus agendamentos.');      } finally {
        if (ativo) {
          setCarregandoAgendamentos(false);
        }
      }
    }

    carregarAgendamentos();

    return () => {
      ativo = false;
    };
  }, [usuarioLogado, telaAtual]);

  // =====================================================
  // CONFIGURA A BARRA DE NAVEGAÇÃO DO ANDROID
  // =====================================================

  useEffect(() => {
    NavigationBar.setVisibilityAsync('hidden').catch((error) => {
      console.error('Erro ao ocultar barra de navegação:', error);
    });
  }, []);

  // =====================================================
  // BUSCAR NOTÍCIAS E EVENTOS NO SUPABASE
  // =====================================================


useEffect(() => {
  let ativo = true;

  async function carregarConteudos() {
    try {
      setCarregandoConteudos(true);
      setErroConteudos(null);

      const [resultadoNoticias, resultadoEventos] = await Promise.all([
        supabase
          .from('noticias')
          .select('*')
          .eq('ativo', true)
          .order('data_publicacao', { ascending: false }),

        supabase
          .from('eventos')
          .select('*')
          .eq('ativo', true)
          .order('data_evento', { ascending: true }),
      ]);

      if (!ativo) return;

      let erroNoticias = resultadoNoticias.error;
      let erroEventos = resultadoEventos.error;

      if (erroNoticias) {
        console.error('Erro ao buscar notícias:', erroNoticias);
      } else {
        const noticiasFormatadas = (resultadoNoticias.data || []).map(
          (noticia) => ({
            ...noticia,
            categoria: noticia.categoria,
            titulo: noticia.titulo,
            descricao: noticia.descricao,
            data: noticia.data_publicacao
              ? new Date(noticia.data_publicacao).toLocaleDateString(
                  'pt-BR',
                  {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                  }
                )
              : '',
            imagem: noticia.imagem_url,
            tipo: 'noticia',
          })
        );

        setNoticiasBanco(noticiasFormatadas);
      }

      if (erroEventos) {
        console.error('Erro ao buscar eventos:', erroEventos);
      } else {
        const eventosFormatados = (resultadoEventos.data || []).map(
          (evento) => {
            const dataEvento = evento.data_evento
              ? new Date(evento.data_evento)
              : null;

            return {
              ...evento,
              categoria: evento.categoria || 'EVENTO',
              titulo: evento.titulo,
              descricao: evento.descricao,
              data:
                dataEvento && !isNaN(dataEvento.getTime())
                  ? dataEvento.toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric',
                    })
                  : '',
              hora:
                dataEvento && !isNaN(dataEvento.getTime())
                  ? dataEvento.toLocaleTimeString('pt-BR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : '',
              imagem: evento.imagem_url,
              local: evento.local,
              tipo: 'evento',
            };
          }
        );

        setEventosBanco(eventosFormatados);
      }

      if (erroNoticias || erroEventos) {
        setErroConteudos(
          erroNoticias && erroEventos
            ? 'Não foi possível carregar as notícias e os eventos.'
            : erroNoticias
              ? 'Não foi possível carregar as notícias.'
              : 'Não foi possível carregar os eventos.'
        );
      }
    } catch (error) {
      console.error('Erro ao carregar notícias e eventos:', error);

      if (ativo) {
        setErroConteudos(
          'Ocorreu um problema ao carregar as notícias e os eventos.'
        );
      }
    } finally {
      if (ativo) {
        setCarregandoConteudos(false);
      }
    }
  }

  carregarConteudos();

  return () => {
    ativo = false;
  };
}, [tentativaCarregamentoConteudos]);


  // =====================================================
  // VERIFICA A SESSÃO E ACOMPANHA LOGIN/LOGOUT
  // =====================================================

 useEffect(() => {
  let ativo = true;

  async function carregarSessao() {
    try {
      const { data, error } = await supabase.auth.getSession();

      if (error) throw error;

      if (ativo) {
        setUsuarioLogado(data.session?.user ?? null);
      }
    } catch (error) {
      console.error('Erro ao recuperar sessão:', error);
    } finally {
      if (ativo) {
        setSessaoCarregada(true);
      }
    }
  }

  carregarSessao();

  const { data: listener } = supabase.auth.onAuthStateChange(
    (_evento, session) => {
      setUsuarioLogado(session?.user ?? null);
    }
  );

  return () => {
    ativo = false;
    listener.subscription.unsubscribe();
  };
}, []);
  // =====================================================
  // CARREGAR CONFIGURAÇÕES DO USUÁRIO
  // =====================================================

  useEffect(() => {
    let ativo = true;

    async function carregarConfiguracoes() {
      if (!usuarioLogado?.id) {
        setConfiguracoesUsuario({ ...CONFIGURACOES_PADRAO });
        setCarregandoConfiguracoes(false);
        return;
      }

      setConfiguracoesUsuario({ ...CONFIGURACOES_PADRAO });
      setCarregandoConfiguracoes(true);

      try {
        const { data, error } = await supabase
          .from('configuracoes_usuario')
          .select('tamanho_texto, alto_contraste, leitura_em_voz_alta, tema')
          .eq('user_id', usuarioLogado.id)
          .maybeSingle();

        if (error) throw error;

        if (!ativo) return;

        if (!data) {
          const { data: novaConfiguracao, error: erroCadastro } =
            await supabase
              .from('configuracoes_usuario')
              .insert({
                user_id: usuarioLogado.id,
                ...CONFIGURACOES_PADRAO,
              })
              .select('tamanho_texto, alto_contraste, leitura_em_voz_alta, tema')
              .single();

          if (erroCadastro) throw erroCadastro;

          if (!ativo) return;

          setConfiguracoesUsuario(novaConfiguracao);
        } else {
          setConfiguracoesUsuario(data);
        }
      } catch (error) {
        console.error('Erro ao carregar configurações:', error);

        if (ativo) {
          setConfiguracoesUsuario({ ...CONFIGURACOES_PADRAO });
        }
      } finally {
        if (ativo) {
          setCarregandoConfiguracoes(false);
        }
      }
    }

    carregarConfiguracoes();

    return () => {
      ativo = false;
    };
  }, [usuarioLogado?.id]);

  // =====================================================
  // SALVAR CONFIGURAÇÕES DO USUÁRIO
  // =====================================================

  const salvarConfiguracoes = async (alteracoes) => {
    if (!usuarioLogado?.id) {
      Alert.alert(
        'Atenção',
        'Você precisa estar conectado para salvar suas configurações.'
      );
      return false;
    }

    const novasConfiguracoes = {
      ...configuracoesUsuario,
      ...alteracoes,
    };

    try {
      const { data, error } = await supabase
        .from('configuracoes_usuario')
        .upsert(
          {
            user_id: usuarioLogado.id,
            ...novasConfiguracoes,
            atualizado_em: new Date().toISOString(),
          },
          { onConflict: 'user_id' }
        )
        .select('tamanho_texto, alto_contraste, leitura_em_voz_alta, tema')
        .single();

      if (error) throw error;

      setConfiguracoesUsuario(data);

      return true;
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);

      Alert.alert(
        'Erro',
        'Não foi possível salvar suas configurações. Tente novamente.'
      );

      return false;
    }
  };

  // =====================================================
  // VERIFICA SE O USUÁRIO CONECTADO É ADMINISTRADOR
  // =====================================================

    useEffect(() => {
    let ativo = true;

    async function verificarPerfis() {
      if (!usuarioLogado?.id) {
        setUsuarioEhAdmin(false);
        setUsuarioEhProfissional(false);
        return;
      }

      try {
        const [resultadoAdmin, resultadoProfissional] =
          await Promise.all([
            supabase.rpc('verificar_administrador'),
            supabase.rpc('verificar_profissional'),
          ]);

        if (resultadoAdmin.error) throw resultadoAdmin.error;
        if (resultadoProfissional.error) {
          throw resultadoProfissional.error;
        }

        if (!ativo) return;

        const ehAdmin = resultadoAdmin.data === true;
        const ehProfissional = resultadoProfissional.data === true;

        setUsuarioEhAdmin(ehAdmin);
        setUsuarioEhProfissional(ehProfissional);

        if (!recuperacaoSenhaAtiva.current) {
          if (ehAdmin) {
  setTelaAtual('PainelAdmin');
} else if (ehProfissional) {
  setTelaAtual('AreaProfissional');
}
        }
      } catch (error) {
        console.error('Erro ao verificar perfis:', error);

        if (ativo) {
          setUsuarioEhAdmin(false);
          setUsuarioEhProfissional(false);
        }
      }
    }

    verificarPerfis();

    return () => {
      ativo = false;
    };
  }, [usuarioLogado?.id]);

  // =====================================================
  // CARREGA A FOTO DE PERFIL DO USUÁRIO
  // =====================================================

useEffect(() => {
  let ativo = true;

  async function carregarFotoPerfil() {
    if (!sessaoCarregada) return;

    if (!usuarioLogado?.id) {
      setFotoPerfil(null);
      setFotoPerfilUsuarioId(null);
      setNomePerfil(null);
      setDadosPerfil(null);
      return;
    }

    setFotoPerfil(null);
    setFotoPerfilUsuarioId(null);
    setNomePerfil(null);
    setDadosPerfil(null);

    const tentativasMaximas = 3;

    for (let tentativa = 1; tentativa <= tentativasMaximas; tentativa++) {
      try {
        const { data, error } = await supabase
  .from('usuarios')
  .select(`
    nome,
    foto_perfil,
    telefone,
    data_nascimento,
    rg,
    endereco_completo,
    telefone_secundario,
    contato_emergencia_nome,
    contato_emergencia_telefone,
    preferencia_contato,
    observacoes_administrativas
  `)
  .eq('id', usuarioLogado.id)
  .single();

        if (!ativo) return;

        if (error) throw error;

        setNomePerfil(data?.nome || null);
        setDadosPerfil(data || null);

        if (data?.foto_perfil) {
          const urlFoto = await obterUrlFoto(data.foto_perfil);

          if (!urlFoto) {
            throw new Error('Não foi possível gerar a URL da foto.');
          }

          if (!ativo) return;

          setFotoPerfil(urlFoto);
          setFotoPerfilUsuarioId(usuarioLogado.id);
        } else {
          setFotoPerfil(null);
          setFotoPerfilUsuarioId(null);
        }

        return;
      } catch (error) {
        if (!ativo) return;

        if (tentativa === tentativasMaximas) {
          console.error('Erro ao carregar foto:', error);

          setFotoPerfil(null);
          setFotoPerfilUsuarioId(null);
          setNomePerfil(null);
          setDadosPerfil(null);
          return;
        }

        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }
  }

  carregarFotoPerfil();

  return () => {
    ativo = false;
  };
}, [usuarioLogado?.id, sessaoCarregada]);
  // =====================================================
  // CADASTRO DE USUÁRIO
  // =====================================================

  const cadastrarUsuario = async () => {
    if (!nome.trim() || !telefone.trim() || !email.trim() || !senha) {
      setMensagem('Preencha todos os campos.');
      return;
    }

    if (senha !== confirmarSenha) {
      setMensagem('As senhas não coincidem.');
      return;
    }

    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

    if (!emailValido) {
      setMensagem('Informe um endereço de e-mail válido.');
      return;
    }

    if (senha.length < 6) {
      setMensagem('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    try {
      setCarregando(true);
      setMensagem('');

      const emailCadastro = email.trim();

      const { error } = await supabase.auth.signUp({
        email: emailCadastro,
        password: senha,
        options: {
          emailRedirectTo: URL_REDIRECT_AUTENTICACAO,
          data: {
            nome: nome.trim(),
            telefone: telefone.trim(),
          },
        },
      });

      if (error) {
        setMensagem(error.message);
        return;
      }

      const { error: erroSaida } = await supabase.auth.signOut();

      if (erroSaida) {
       console.error('Erro ao encerrar sessão após cadastro:', erroSaida);
      }

      setModoCadastro(false);
      setNome('');
      setTelefone('');
      setEmail(emailCadastro);
      setSenha('');
      setConfirmarSenha('');
      setMensagem('');

      setAvisoPopup('Cadastro realizado com sucesso! Você já pode entrar.');
      setTimeout(() => setAvisoPopup(''), 3500);
    } catch (error) {
      console.error('Erro no cadastro:', error);
      setMensagem('Não foi possível realizar o cadastro.');
    } finally {
      setCarregando(false);
    }
  };

  // =====================================================
  // CADASTRAR PACIENTE NO SUPABASE
  // =====================================================


const salvarPaciente = async (novoPaciente) => {
  if (!usuarioLogado) {
    Alert.alert(
      'Atenção',
      'Você precisa estar conectado para cadastrar um paciente.'
    );
    return false;
  }

  const nomeLimpo = novoPaciente.nome.trim();
  const dataBrasileira = novoPaciente.data_nascimento.trim();

  if (!nomeLimpo) {
    Alert.alert('Atenção', 'Informe o nome do paciente.');
    return false;
  }

  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(dataBrasileira)) {
    Alert.alert('Data inválida', 'Informe a data no formato DD/MM/AAAA.');
    return false;
  }

  const [dia, mes, ano] = dataBrasileira.split('/').map(Number);
  const dataConvertida = new Date(Date.UTC(ano, mes - 1, dia));  const dataExiste =
    dataConvertida.getUTCFullYear() === ano &&
    dataConvertida.getUTCMonth() === mes - 1 &&
    dataConvertida.getUTCDate() === dia;

  const hoje = new Date();

  const hojeFormatado =
    `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;

  const dataBanco =
    `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;

  if (!dataExiste || dataBanco > hojeFormatado) {
    Alert.alert('Data inválida', 'Confira a data de nascimento informada.');
    return false;
  }

  const camposAdicionais = {
    cpf: novoPaciente.cpf?.trim() || null,
    sexo: novoPaciente.sexo?.trim() || null,
    endereco_proprio: novoPaciente.endereco_proprio?.trim() || null,
    diagnosticos_condicoes_saude:
      novoPaciente.diagnosticos_condicoes_saude?.trim() || null,
    alergias: novoPaciente.alergias?.trim() || null,
    medicamentos_em_uso:
      novoPaciente.medicamentos_em_uso?.trim() || null,
    restricoes_cuidados_especiais:
      novoPaciente.restricoes_cuidados_especiais?.trim() || null,
  };

  try {
    const { data: pacienteCriado, error } = await supabase
      .from('pacientes')
      .insert({
        usuario_id: usuarioLogado.id,
        nome: nomeLimpo,
        data_nascimento: dataBanco,
        ...camposAdicionais,
      })
      .select()
      .single();

    if (error) {
      console.error('Erro ao cadastrar paciente:', error);
      Alert.alert('Erro', 'Não foi possível cadastrar o paciente.');
      return false;
    }

    setPacientes((listaAtual) => [pacienteCriado, ...listaAtual]);

    if (origemPacientes === 'Agenda') {
      setAvisoPopup('Dependente cadastrado com sucesso!');
      setTimeout(() => setAvisoPopup(''), 3500);
    } else {
      Alert.alert('Sucesso', 'Paciente cadastrado com sucesso!');
    }

    return true;
  } catch (error) {
    console.error('Erro inesperado ao cadastrar paciente:', error);
    Alert.alert('Erro', 'Ocorreu um problema ao cadastrar o paciente.');
    return false;
  }
};


// =====================================================
// ATUALIZAR DADOS DO PACIENTE NO SUPABASE
// =====================================================

const atualizarPaciente = async (dadosAtualizados) => {
  if (!usuarioLogado || !pacienteSelecionado?.id) {
    Alert.alert('Erro', 'Usuário ou paciente não identificado.');
    return false;
  }

  const nomeLimpo = dadosAtualizados.nome.trim();
  const dataBrasileira = dadosAtualizados.data_nascimento.trim();

  if (!nomeLimpo) {
    Alert.alert('Atenção', 'Informe o nome do paciente.');
    return false;
  }

  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(dataBrasileira)) {
    Alert.alert('Data inválida', 'Informe a data no formato DD/MM/AAAA.');
    return false;
  }

  const [dia, mes, ano] = dataBrasileira.split('/').map(Number);
  const dataConvertida = new Date(Date.UTC(ano, mes - 1, dia));

  const dataExiste =
    dataConvertida.getUTCFullYear() === ano &&
    dataConvertida.getUTCMonth() === mes - 1 &&
    dataConvertida.getUTCDate() === dia;

  const hoje = new Date();

  const hojeFormatado =
    `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;

  const dataBanco =
    `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;

  if (!dataExiste || dataBanco > hojeFormatado) {
    Alert.alert('Data inválida', 'Confira a data de nascimento informada.');
    return false;
  }

  const camposAdicionais = {
    cpf: dadosAtualizados.cpf?.trim() || null,
    sexo: dadosAtualizados.sexo?.trim() || null,
    endereco_proprio: dadosAtualizados.endereco_proprio?.trim() || null,
    diagnosticos_condicoes_saude:
      dadosAtualizados.diagnosticos_condicoes_saude?.trim() || null,
    alergias: dadosAtualizados.alergias?.trim() || null,
    medicamentos_em_uso:
      dadosAtualizados.medicamentos_em_uso?.trim() || null,
    restricoes_cuidados_especiais:
      dadosAtualizados.restricoes_cuidados_especiais?.trim() || null,
  };

  try {
    const { data, error } = await supabase
      .from('pacientes')
      .update({
        nome: nomeLimpo,
        data_nascimento: dataBanco,
        ...camposAdicionais,
      })
      .eq('id', pacienteSelecionado.id)
      .eq('usuario_id', usuarioLogado.id)
      .select()
      .single();

    if (error) throw error;

    setPacienteSelecionado((atual) => ({
      ...atual,
      ...data,
    }));

    setPacientes((listaAtual) =>
      listaAtual.map((paciente) =>
        paciente.id === data.id ? data : paciente
      )
    );

    Alert.alert('Sucesso', 'Dados do paciente atualizados!');
    setTelaAtual('DetalhesPaciente');

    return true;
  } catch (error) {
    console.error('Erro ao atualizar paciente:', error);

    Alert.alert(
      'Erro',
      error?.message || 'Não foi possível atualizar os dados.'
    );

    return false;
  }
};


// =====================================================
// EXCLUIR PACIENTE NO SUPABASE
// =====================================================

const excluirPaciente = async (paciente) => {
  if (!usuarioLogado || !paciente?.id) {
    Alert.alert('Erro', 'Usuário ou paciente não identificado.');
    return false;
  }

  try {
    const { error } = await supabase
      .from('pacientes')
      .update({
        excluido_em: new Date().toISOString(),
      })
      .eq('id', paciente.id)
      .eq('usuario_id', usuarioLogado.id);

    if (error) throw error;

    setPacientes((listaAtual) =>
      listaAtual.filter((item) => item.id !== paciente.id)
    );

    if (pacienteSelecionado?.id === paciente.id) {
      setPacienteSelecionado(null);
    }

    Alert.alert('Sucesso', 'Paciente excluído com sucesso!');

    return true;
  } catch (error) {
    console.error('Erro ao excluir paciente:', error);

    Alert.alert(
      'Erro',
      error?.message || 'Não foi possível excluir o paciente.'
    );

    return false;
  }
};


// =====================================================
// NAVEGAÇÃO DE PACIENTES
// =====================================================

const abrirPaciente = (paciente) => {
  setPacienteSelecionado(paciente);
  setTelaAtual('DetalhesPaciente');
};

const voltarParaServicos = () => {
  setServicoSelecionado(null);
  setTelaAtual('Serviços');
};

const agendarServicoSelecionado = () => {
  if (!servicoSelecionado) return;

  setServicoParaAgendamento(servicoSelecionado);
  setTelaAtual('Agenda');
};

const voltarParaPacientes = () => {
  setPacienteSelecionado(null);
  setTelaAtual('Pacientes');
};

const abrirCadastroDependenteAgenda = () => {
  setOrigemPacientes('Agenda');
  setTelaAtual('CadastrarDependenteAgenda');
};

const retornarAgendaAposCadastro = () => {
  setAtualizacaoDependentes((valor) => valor + 1);
  setOrigemPacientes('Agenda');
  setTelaAtual('Agenda');
};

const abrirEdicaoPaciente = () => {
  setTelaAtual('EditarPaciente');
};

const voltarParaDetalhesPaciente = () => {
  setTelaAtual('DetalhesPaciente');
};

// =====================================================
// SOLICITAR RECUPERAÇÃO DE SENHA
// =====================================================

const solicitarRecuperacaoSenha = async () => {
  if (!email.trim()) {
    setMensagem('Informe seu e-mail para recuperar a senha.');
    return;
  }

  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  if (!emailValido) {
    setMensagem('Informe um endereço de e-mail válido.');
    return;
  }

  try {
    setCarregando(true);
    setMensagem('');

    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      { redirectTo: URL_REDIRECT_RECUPERACAO }
    );

    if (error) throw error;

    Alert.alert(
      'Verifique seu e-mail',
      'Se o endereço informado estiver cadastrado, você receberá um link para redefinir sua senha.'
    );
  } catch (error) {
    console.error('Erro ao solicitar recuperação de senha:', error);
    setMensagem('Não foi possível solicitar a recuperação. Tente novamente.');
  } finally {
    setCarregando(false);
  }
};


// =====================================================
// LOGIN DE USUÁRIO
// =====================================================

const solicitarLoginParaAgendamento = (dados) => {
  setAgendamentoPendente(dados);
  setTelaAtual('Entrar');
};

const entrarUsuario = async () => {
  if (!email.trim() || !senha) {
    setMensagem('Preencha o usuário ou e-mail e a senha.');
    return;
  }

  try {
    setCarregando(true);
    setMensagem('');

    const emailLogin = email.trim();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: emailLogin,
      password: senha,
    });

    if (error) {
      console.error('Erro detalhado no login:', error);
      setMensagem('E-mail ou senha incorretos.');
      return;
    }

    const [
      { data: ehAdmin, error: erroAdmin },
      { data: ehProfissional, error: erroProfissional },
    ] = await Promise.all([
      supabase.rpc('verificar_administrador'),
      supabase.rpc('verificar_profissional'),
    ]);

    if (erroAdmin || erroProfissional) {
      console.error('Erro ao verificar perfil:', erroAdmin || erroProfissional);
      setMensagem('Não foi possível verificar o perfil da conta.');
      return;
    }

    setUsuarioLogado(data.user);
    setUsuarioEhAdmin(!!ehAdmin);
    setUsuarioEhProfissional(!!ehProfissional);

    setFotoPerfil(null);
    setFotoPerfilUsuarioId(null);
    setNomePerfil(null);

    setSenha('');
    setMensagem('');

    if (ehAdmin) {
      setAgendamentoPendente(null);
      setTelaAtual('PainelAdmin');
    } else if (ehProfissional) {
      setAgendamentoPendente(null);
      setTelaAtual('AreaProfissional');
    } else {
      setTelaAtual(agendamentoPendente ? 'Agenda' : 'Perfil');
    }

    setAvisoPopup('Login realizado com sucesso!');
    setTimeout(() => setAvisoPopup(''), 3500);
  } catch (error) {
    console.error('Erro no login:', error);
    setMensagem('Não foi possível entrar na conta.');
  } finally {
    setCarregando(false);
  }
};

// =====================================================
// CANCELAR AGENDAMENTO
// =====================================================

const cancelarAgendamento = async (agendamentoId) => {
  try {
    setCancelandoAgendamentoId(agendamentoId);

    const { error } = await supabase.rpc('cancelar_agendamento', {
      p_agendamento_id: agendamentoId,
    });

    if (error) {
      Alert.alert(
        'Não foi possível cancelar',
        error.message || 'Ocorreu um erro ao cancelar o agendamento.'
      );
      return;
    }

    setAgendamentos((listaAtual) =>
      listaAtual.map((agendamento) =>
        agendamento.id === agendamentoId
          ? { ...agendamento, status: 'cancelado' }
          : agendamento
      )
    );

    Alert.alert('Sucesso', 'Agendamento cancelado com sucesso.');
  } catch (error) {
    console.error('Erro ao cancelar agendamento:', error);
    Alert.alert('Erro', 'Não foi possível cancelar o agendamento.');
  } finally {
    setCancelandoAgendamentoId(null);
  }
};

const carregarNotificacoesNaoLidas = async () => {
  if (!usuarioLogado?.id) {
    setNotificacoesNaoLidas(0);
    return;
  }

  const { count, error } = await supabase
    .from('notificacoes')
    .select('id', { count: 'exact', head: true })
    .eq('usuarios_id', usuarioLogado.id)
    .eq('lida', false);

  if (!error) {
    setNotificacoesNaoLidas(count || 0);
  }
};

useEffect(() => {
  carregarNotificacoesNaoLidas();
}, [usuarioLogado?.id]);

// =====================================================
// ORIENTAÇÃO INICIAL
// =====================================================

const carregarOrientacao = async () => {
  if (!usuarioLogado?.id || usuarioEhAdmin) {
    setOrientacaoVista(true);
    return;
  }

  const { data, error } = await supabase
    .from('configuracoes_usuario')
    .select('orientacao_vista')
    .eq('user_id', usuarioLogado.id)
    .maybeSingle();

  if (error) {
    setOrientacaoVista(true);
    return;
  }

  setOrientacaoVista(data?.orientacao_vista === true);
};

const marcarOrientacaoVista = async () => {
  setOrientacaoVista(true);

  if (!usuarioLogado?.id) return;

  await supabase
    .from('configuracoes_usuario')
    .upsert(
      { user_id: usuarioLogado.id, orientacao_vista: true },
      { onConflict: 'user_id' }
    );
};

useEffect(() => {
  carregarOrientacao();
}, [usuarioLogado?.id, usuarioEhAdmin]);

// =====================================================
// REAGENDAR UM ATENDIMENTO
// =====================================================

const reagendarAgendamento = (agendamento) => {
  if (!agendamento?.id) {
    Alert.alert(
      'Não foi possível reagendar',
      'Não foi possível identificar este atendimento.'
    );
    return;
  }

  const servico = agendamento.servico_id
    ? servicosBanco.find((item) => item.id === agendamento.servico_id)
    : null;

  if (!servico) {
    Alert.alert(
      'Serviço indisponível',
      'Este serviço não está mais ativo. Escolha outro na Agenda.'
    );
    setServicoParaAgendamento(null);
    setTelaAtual('Agenda');
    return;
  }

  setServicoParaAgendamento(servico);
  setTelaAtual('Agenda');
};

// =====================================================
// CONFIRMAR PRESENÇA NO ATENDIMENTO
// =====================================================

const confirmarPresenca = async (agendamentoId) => {
  try {
    setConfirmandoPresencaId(agendamentoId);

    const { error } = await supabase.rpc('confirmar_presenca', {
      p_agendamento_id: agendamentoId,
    });

    if (error) {
      Alert.alert('Não foi possível confirmar', error.message);
      return;
    }

    setAgendamentos((listaAtual) =>
      listaAtual.map((item) =>
        item.id === agendamentoId
          ? { ...item, presenca_confirmada_em: new Date().toISOString() }
          : item
      )
    );

    Alert.alert('Sucesso', 'Sua presença foi confirmada.');
  } catch (error) {
    Alert.alert('Erro', 'Não foi possível confirmar sua presença.');
  } finally {
    setConfirmandoPresencaId(null);
  }
};

// =====================================================
// SAIR DA CONTA
// =====================================================

const sairUsuario = async () => {
  try {
    setCarregando(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      Alert.alert('Erro', 'Não foi possível sair da conta: ' + error.message);
      return;
    }

    setUsuarioLogado(null);
    setFotoPerfil(null);
    setFotoPerfilUsuarioId(null);
    setNomePerfil(null);
    setConfiguracoesUsuario({ ...CONFIGURACOES_PADRAO });
    setCarregandoConfiguracoes(false);
    setUsuarioEhAdmin(false);
    setPacientes([]);
    setAgendamentos([]);
    setCarregandoPacientes(false);
    setCarregandoAgendamentos(false);
    setPacienteSelecionado(null);

    setOrigemPacientes('Perfil');
    setAtualizacaoDependentes(0);

    setTelaAtual('Inicio');
    setAgendamentoPendente(null);

    setEmail('');
    setSenha('');
    setMensagem('');

    setAvisoPopup('Você saiu da sua conta.');
    setTimeout(() => setAvisoPopup(''), 3500);
  } catch (error) {
    Alert.alert('Erro', 'Não foi possível sair da conta.');
    console.error('Erro no logout:', error);
  } finally {
    setCarregando(false);
  }
};

// =====================================================
// ATUALIZAR DADOS DO RESPONSÁVEL
// =====================================================

const atualizarPerfil = async (dadosAtualizados) => {
  if (!usuarioLogado) {
    Alert.alert('Erro', 'Nenhum usuário está conectado.');
    return false;
  }

  const nomeLimpo = dadosAtualizados.nome.trim();
  const telefoneLimpo = dadosAtualizados.telefone.replace(/\D/g, '');
  const emailLimpo = dadosAtualizados.email.trim();

  if (!nomeLimpo || !telefoneLimpo || !emailLimpo) {
    Alert.alert('Atenção', 'Preencha todos os campos obrigatórios.');
    return false;
  }

  const camposAdicionais = {
    data_nascimento:
      dadosAtualizados.data_nascimento?.trim() || null,
    rg:
      dadosAtualizados.rg?.trim() || null,
    endereco_completo:
      dadosAtualizados.endereco_completo?.trim() || null,
    telefone_secundario:
      dadosAtualizados.telefone_secundario?.replace(/\D/g, '') || null,
    contato_emergencia_nome:
      dadosAtualizados.contato_emergencia_nome?.trim() || null,
    contato_emergencia_telefone:
      dadosAtualizados.contato_emergencia_telefone?.replace(/\D/g, '') || null,
    preferencia_contato:
      dadosAtualizados.preferencia_contato?.trim() || null,
    observacoes_administrativas:
      dadosAtualizados.observacoes_administrativas?.trim() || null,
  };

  if (
    camposAdicionais.data_nascimento &&
    !/^\d{4}-\d{2}-\d{2}$/.test(camposAdicionais.data_nascimento)
  ) {
    Alert.alert(
      'Data inválida',
      'Informe uma data de nascimento válida.'
    );
    return false;
  }

  try {
    setCarregando(true);

    const { data, error } = await supabase.auth.updateUser({
      email: emailLimpo,
      data: {
        nome: nomeLimpo,
        telefone: telefoneLimpo,
        ...camposAdicionais,
      },
    });

    if (error) throw error;

    const { data: perfilAtualizado, error: erroPerfil } = await supabase
      .from('usuarios')
      .update({
        nome: nomeLimpo,
        telefone: telefoneLimpo,
        email: emailLimpo,
        ...camposAdicionais,
      })
      .eq('id', usuarioLogado.id)
      .select('id')
      .maybeSingle();

    if (erroPerfil) throw erroPerfil;

    if (!perfilAtualizado) {
      throw new Error(
        'Não foi possível localizar seu cadastro na tabela de usuários.'
      );
    }

setDadosPerfil({
  id: usuarioLogado.id,
  nome: nomeLimpo,
  telefone: telefoneLimpo,
  email: emailLimpo,
  ...camposAdicionais,
});

setNomePerfil(nomeLimpo);

    if (data.user) {
      setUsuarioLogado(data.user);
    }

    Alert.alert(
      'Sucesso',
      'Seus dados foram atualizados. Caso tenha alterado o e-mail, confira sua caixa de entrada para realizar a confirmação, se solicitada.'
    );

    return true;
  } catch (error) {
    console.error('Erro ao atualizar perfil:', error);

    Alert.alert(
      'Erro',
      error?.message || 'Não foi possível atualizar seus dados.'
    );

    return false;
  } finally {
    setCarregando(false);
  }
};

// =====================================================
// SALVAR FOTO DE PERFIL DO RESPONSÁVEL
// =====================================================


const salvarFotoPerfil = async (imagem) => {
  let novoCaminho = null;

  try {
    if (!usuarioLogado?.id) {
      throw new Error('Nenhum usuário está conectado.');
    }

    if (!imagem.uri) {
      throw new Error('Não foi possível localizar o arquivo da imagem.');
    }

    const { data: perfilAtual, error: erroConsulta } = await supabase
      .from('usuarios')
      .select('foto_perfil')
      .eq('id', usuarioLogado.id)
      .single();

    if (erroConsulta) throw erroConsulta;

    const fotoAntiga = perfilAtual.foto_perfil;
    const tipoImagem = imagem.mimeType || 'image/jpeg';

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(tipoImagem)) {
      throw new Error('Formato de imagem não permitido.');
    }

    const extensao = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    }[tipoImagem];

    if (!imagem.base64) {
      throw new Error('Não foi possível ler os dados da imagem.');
    }

    const arquivo = decode(imagem.base64);

    if (arquivo.byteLength === 0) {
      throw new Error('A imagem está vazia.');
    }

    novoCaminho = `${usuarioLogado.id}/perfil-${Date.now()}.${extensao}`;

    const { error: erroUpload } = await supabase.storage
      .from('fotos-perfil')
      .upload(novoCaminho, arquivo, {
        contentType: tipoImagem,
        upsert: false,
      });

    if (erroUpload) throw erroUpload;

    const { error: erroAtualizacao } = await supabase
      .from('usuarios')
      .update({ foto_perfil: novoCaminho })
      .eq('id', usuarioLogado.id);

    if (erroAtualizacao) throw erroAtualizacao;

    const urlFoto = await obterUrlFoto(novoCaminho);

    if (!urlFoto) {
      throw new Error(
        'A foto foi atualizada, mas não foi possível carregá-la no dispositivo.'
      );
    }

    setFotoPerfil(urlFoto);
    setFotoPerfilUsuarioId(usuarioLogado.id);

    if (fotoAntiga && fotoAntiga !== novoCaminho) {
      await invalidarCacheFoto(fotoAntiga);

      const { error: erroExclusao } = await supabase.storage
        .from('fotos-perfil')
        .remove([fotoAntiga]);

      if (erroExclusao) {
        console.error('Erro ao excluir foto antiga do Supabase:', erroExclusao);
      }
    }

    Alert.alert('Sucesso', 'Sua foto de perfil foi atualizada!');
  } catch (error) {
    if (novoCaminho) {
      try {
        const { data: perfilAtual } = await supabase
          .from('usuarios')
          .select('foto_perfil')
          .eq('id', usuarioLogado.id)
          .single();

        // Só exclui a nova imagem se ela não estiver sendo
        // utilizada pelo cadastro.
        if (perfilAtual?.foto_perfil !== novoCaminho) {
          await supabase.storage
            .from('fotos-perfil')
            .remove([novoCaminho]);

          await invalidarCacheFoto(novoCaminho);
        }
      } catch (erroLimpeza) {
        console.error('Erro ao limpar imagem:', erroLimpeza);
      }
    }

    console.error('Erro ao salvar foto:', error);

    Alert.alert(
      'Erro ao salvar foto',
      error?.message || 'Ocorreu um erro inesperado.'
    );
  }
};

// =====================================================
// SALVAR FOTO DE PERFIL DO PACIENTE
// =====================================================


const salvarFotoPaciente = async (imagem) => {
  let novoCaminho = null;

  try {
    if (!usuarioLogado?.id || !pacienteSelecionado?.id) {
      throw new Error('Usuário ou paciente não identificado.');
    }

    if (!imagem.uri) {
      throw new Error('Não foi possível localizar o arquivo da imagem.');
    }

    const { data: pacienteAtual, error: erroConsulta } = await supabase
      .from('pacientes')
      .select('foto_perfil')
      .eq('id', pacienteSelecionado.id)
      .eq('usuario_id', usuarioLogado.id)
      .single();

    if (erroConsulta) throw erroConsulta;

    const fotoAntiga = pacienteAtual.foto_perfil;
    const tipoImagem = imagem.mimeType || 'image/jpeg';

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(tipoImagem)) {
      throw new Error('Formato de imagem não permitido.');
    }

    const extensao = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    }[tipoImagem];

    const arquivoLocal = new File(imagem.uri);
    const arquivo = await arquivoLocal.arrayBuffer();

    if (arquivo.byteLength === 0) {
      throw new Error('A imagem está vazia.');
    }

    novoCaminho =
      `${usuarioLogado.id}/pacientes/${pacienteSelecionado.id}/perfil-${Date.now()}.${extensao}`;

    const { error: erroUpload } = await supabase.storage
      .from('fotos-perfil')
      .upload(novoCaminho, arquivo, {
        contentType: tipoImagem,
        upsert: false,
      });

    if (erroUpload) throw erroUpload;

    const { data: pacienteAtualizadoBanco, error: erroAtualizacao } =
      await supabase
        .from('pacientes')
        .update({ foto_perfil: novoCaminho })
        .eq('id', pacienteSelecionado.id)
        .eq('usuario_id', usuarioLogado.id)
        .select('id')
        .single();

    if (erroAtualizacao) throw erroAtualizacao;

    if (!pacienteAtualizadoBanco) {
      throw new Error('Não foi possível confirmar a atualização da foto.');
    }

    const urlFoto = await obterUrlFoto(novoCaminho);

    if (!urlFoto) {
      throw new Error(
        'A foto foi atualizada, mas não foi possível armazená-la no dispositivo.'
      );
    }

    const pacienteAtualizado = {
      ...pacienteSelecionado,
      foto_perfil: novoCaminho,
    };

    setPacienteSelecionado(pacienteAtualizado);

    setPacientes((listaAtual) =>
      listaAtual.map((paciente) =>
        paciente.id === pacienteAtualizado.id
          ? pacienteAtualizado
          : paciente
      )
    );

    if (fotoAntiga && fotoAntiga !== novoCaminho) {
      await invalidarCacheFoto(fotoAntiga);

      const { error: erroExclusao } = await supabase.storage
        .from('fotos-perfil')
        .remove([fotoAntiga]);

      if (erroExclusao) {
        console.error('Erro ao excluir foto antiga do Supabase:', erroExclusao);
      }
    }

    Alert.alert('Sucesso', 'Foto do paciente atualizada!');
  } catch (error) {
    if (novoCaminho) {
      try {
        const { data: pacienteAtual } = await supabase
          .from('pacientes')
          .select('foto_perfil')
          .eq('id', pacienteSelecionado.id)
          .eq('usuario_id', usuarioLogado.id)
          .single();

        if (pacienteAtual?.foto_perfil !== novoCaminho) {
          await supabase.storage
            .from('fotos-perfil')
            .remove([novoCaminho]);

          await invalidarCacheFoto(novoCaminho);
        }
      } catch (erroLimpeza) {
        console.error('Erro ao limpar imagem:', erroLimpeza);
      }
    }

    console.error('Erro ao salvar foto do paciente:', error);

    Alert.alert(
      'Erro ao salvar foto',
      error?.message || 'Ocorreu um erro inesperado.'
    );
  }
};

// =====================================================
// SELECIONAR FOTO DO RESPONSÁVEL
// =====================================================

const selecionarFoto = async (origem) => {
  try {
    let resultado;

    if (origem === 'galeria') {
      const permissao =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissao.granted) {
        Alert.alert(
          'Permissão necessária',
          'Precisamos acessar sua galeria para escolher uma foto.'
        );
        return;
      }

      resultado = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true,
      });
    } else {
      const permissao =
        await ImagePicker.requestCameraPermissionsAsync();

      if (!permissao.granted) {
        Alert.alert(
          'Permissão necessária',
          'Precisamos acessar sua câmera para tirar uma foto.'
        );
        return;
      }

      resultado = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true,
      });
    }

    if (!resultado.canceled) {
      await salvarFotoPerfil(resultado.assets[0]);
    }
  } catch (error) {
    console.error('Erro ao selecionar foto:', error);

    Alert.alert(
      'Erro ao selecionar imagem',
      error?.message || String(error)
    );
  }
};

// =====================================================
// SELECIONAR FOTO DO PACIENTE
// =====================================================

const selecionarFotoPaciente = async (origem) => {
  try {
    let resultado;

    if (origem === 'galeria') {
      const permissao =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissao.granted) {
        Alert.alert(
          'Permissão necessária',
          'Precisamos acessar sua galeria para escolher uma foto.'
        );
        return;
      }

      resultado = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true,
      });
    } else {
      const permissao =
        await ImagePicker.requestCameraPermissionsAsync();

      if (!permissao.granted) {
        Alert.alert(
          'Permissão necessária',
          'Precisamos acessar sua câmera para tirar uma foto.'
        );
        return;
      }

      resultado = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true,
      });
    }

    if (!resultado.canceled) {
      await salvarFotoPaciente(resultado.assets[0]);
    }
  } catch (error) {
    console.error('Erro ao selecionar foto do paciente:', error);

    Alert.alert(
      'Erro ao selecionar imagem',
      error?.message || String(error)
    );
  }
};

function renderizarConteudo(telaRenderizada = telaAtual) {
  switch (telaRenderizada) {
    case 'Inicio':
      return (
        <Inicio
          {...propsLeitura}
          altoContraste={configuracoesUsuario.alto_contraste}
          tamanhoTexto={configuracoesUsuario.tamanho_texto}
          noticias={noticiasBanco}
          eventos={eventosBanco}
          logoPlaneta={logoPlaneta}
          usuarioLogado={usuarioLogado}
          saudacaoVisivel={saudacaoVisivel}
          onFecharSaudacao={() => setSaudacaoVisivel(false)}
          pacientes={pacientes}
          onConfirmarPresenca={confirmarPresenca}
          confirmandoPresencaId={confirmandoPresencaId}
          temaEscuro={configuracoesUsuario.tema === 'escuro'}
          carregandoPacientes={carregandoPacientes}
          agendamentos={agendamentos}
          carregandoAgendamentos={carregandoAgendamentos}
          carregandoConteudos={carregandoConteudos}
          erroConteudos={erroConteudos}
          onTentarCarregarConteudos={() =>
            setTentativaCarregamentoConteudos((atual) => atual + 1)
          }
          notificacoesNaoLidas={notificacoesNaoLidas}
          onAbrirNotificacoes={() => setTelaAtual('Notificacoes')}
          onAbrirLogin={() => {
            setModoCadastro(false);
            setMensagem('');
            navegarParaPagina('Entrar');
          }}
          onAbrirCadastro={() => {
            setModoCadastro(true);
            setMensagem('');
            navegarParaPagina('Entrar');
          }}
          onAbrirAgenda={() => navegarParaPagina('Agenda')}
          onAbrirPacientes={() => {
            setOrigemPacientes('Inicio');
            setTelaAtual('Pacientes');
          }}
          onAbrirAgendamentos={() => {
            setOrigemAgendamentos('Inicio');
            setTelaAtual('MeusAgendamentos');
          }}
          onAbrirNoticia={abrirNoticia}
        />
      );

    case 'Serviços':
      return (
        <Servicos
          {...propsLeitura}
          servicos={servicosBanco}
          carregando={carregandoServicos}
          onSelecionarServico={abrirDetalhesServico}
          temaEscuro={configuracoesUsuario.tema === 'escuro'}
          tamanhoTexto={configuracoesUsuario.tamanho_texto}
          altoContraste={configuracoesUsuario.alto_contraste}
        />
      );

    case 'DetalhesServico':
      return (
        <DetalhesServico
          {...propsLeitura}
          servico={servicoSelecionado}
          onVoltar={voltarParaServicos}
          onAgendar={agendarServicoSelecionado}
          tamanhoTexto={configuracoesUsuario.tamanho_texto}
          temaEscuro={configuracoesUsuario.tema === 'escuro'}
          altoContraste={configuracoesUsuario.alto_contraste}
        />
      );

    case 'Agenda':
      return (
        <Agenda
          {...propsLeitura}
          usuarioLogado={usuarioLogado}
          ehAdministrador={usuarioEhAdmin}
          agendamentoPendente={agendamentoPendente}
          setAgendamentoPendente={setAgendamentoPendente}
          onSolicitarLogin={solicitarLoginParaAgendamento}
          onCadastrarDependente={abrirCadastroDependenteAgenda}
          atualizacaoDependentes={atualizacaoDependentes}
          servicoInicial={servicoParaAgendamento}
          tamanhoTexto={configuracoesUsuario.tamanho_texto}
          temaEscuro={configuracoesUsuario.tema === 'escuro'}
          altoContraste={configuracoesUsuario.alto_contraste}
        />
      );

    case 'AreaProfissional':
      return (
        <AreaProfissional
          temaEscuro={configuracoesUsuario.tema === 'escuro'}
          tamanhoTexto={configuracoesUsuario.tamanho_texto}
          altoContraste={configuracoesUsuario.alto_contraste}
          nomeProfissional={nomePerfil || 'Profissional'}
          fotoPerfil={fotoPerfil}
          onAbrirAgenda={() => setTelaAtual('AgendaProfissional')}
          onAbrirPacientes={() => setTelaAtual('PacientesProfissional')}
          onSair={sairUsuario}
          carregandoSair={carregando}
        />
      );

    case 'PacientesProfissional':
      return (
        <PacientesProfissional
          temaEscuro={configuracoesUsuario.tema === 'escuro'}
          tamanhoTexto={configuracoesUsuario.tamanho_texto}
          altoContraste={configuracoesUsuario.alto_contraste}
        />
      );

    case 'AgendaProfissional':
      return (
        <AgendaProfissional
          temaEscuro={configuracoesUsuario.tema === 'escuro'}
          tamanhoTexto={configuracoesUsuario.tamanho_texto}
          altoContraste={configuracoesUsuario.alto_contraste}
          onSair={sairUsuario}
          carregandoSair={carregando}
        />
      );

    case 'CadastrarDependenteAgenda':
      return (
        <Pacientes
          pacientes={pacientes}
          carregando={carregandoPacientes}
          onSalvarPaciente={salvarPaciente}
          onAbrirPaciente={abrirPaciente}
          onExcluirPaciente={excluirPaciente}
          origem="Agenda"
          onCadastroConcluido={retornarAgendaAposCadastro}
          onVoltar={retornarAgendaAposCadastro}
          tamanhoTexto={configuracoesUsuario.tamanho_texto}
        />
      );

    case 'Sobre':
      return (
        <Sobre
          {...propsLeitura}
          onAbrirServicos={() => setTelaAtual('Serviços')}
          onAbrirAgenda={() => setTelaAtual('Agenda')}
          tamanhoTexto={configuracoesUsuario.tamanho_texto}
          temaEscuro={configuracoesUsuario.tema === 'escuro'}
          altoContraste={configuracoesUsuario.alto_contraste}
        />
      );

    case 'PainelAdmin':
      return (
        <PainelAdmin
          sairUsuario={sairUsuario}
          carregando={carregando}
          onAlternarParaProfissional={
            usuarioEhAdmin && usuarioEhProfissional
              ? () => setTelaAtual('AgendaProfissional')
              : null
          }
        />
      );

    case 'Notificacoes':
      return (
        <Notificacoes
          usuarioLogado={usuarioLogado}
          temaEscuro={configuracoesUsuario.tema === 'escuro'}
          altoContraste={configuracoesUsuario.alto_contraste}
          onVoltar={() => {
            setTelaAtual('Inicio');
            carregarNotificacoesNaoLidas();
          }}
          onAtualizarContador={setNotificacoesNaoLidas}
        />
      );

    case 'Perfil':
      return (
        <Perfil
          {...propsLeitura}
          altoContraste={configuracoesUsuario.alto_contraste}
          temaEscuro={configuracoesUsuario.tema === 'escuro'}
          tamanhoTexto={configuracoesUsuario.tamanho_texto}
          usuarioLogado={usuarioLogado}
          dadosPerfil={dadosPerfil}
          fotoPerfil={fotoPerfil}
          fotoPerfilUsuarioId={fotoPerfilUsuarioId}
          sairUsuario={sairUsuario}
          carregando={carregando}
          onAbrirPacientes={() => {
            setOrigemPacientes('Perfil');
            setTelaAtual('Pacientes');
          }}
          onAbrirEdicaoPerfil={() => setTelaAtual('EditarPerfil')}
          onAbrirAgendamentos={() => {
            setOrigemAgendamentos('Perfil');
            setTelaAtual('MeusAgendamentos');
          }}
          onAbrirConfiguracoes={() => setTelaAtual('Configuracoes')}
        />
      );

    case 'TrocarSenha':
      return (
        <TrocarSenha
          usuarioLogado={usuarioLogado}
          temaEscuro={configuracoesUsuario.tema === 'escuro'}
          altoContraste={configuracoesUsuario.alto_contraste}
          onVoltar={() => setTelaAtual(origemTrocarSenha)}
          onSucesso={() => {
            setAvisoPopup('Senha alterada com sucesso!');
            setTimeout(() => setAvisoPopup(''), 3500);
            setTelaAtual(origemTrocarSenha);
          }}
        />
      );

    case 'Configuracoes':
      return (
        <Configuracoes
          {...propsLeitura}
          onVoltar={() => setTelaAtual('Perfil')}
          configuracoes={configuracoesUsuario}
          onSalvarConfiguracoes={salvarConfiguracoes}
          carregando={carregandoConfiguracoes}
          temaEscuro={configuracoesUsuario.tema === 'escuro'}
          onAbrirTrocarSenha={() => {
            setOrigemTrocarSenha('Configuracoes');
            setTelaAtual('TrocarSenha');
          }}
        />
      );

    case 'EditarPerfil':
      return (
        <EditarPerfil
          usuarioLogado={usuarioLogado}
          dadosPerfil={dadosPerfil}
          fotoPerfil={fotoPerfil}
          selecionarFoto={selecionarFoto}
          onVoltar={() => setTelaAtual('Perfil')}
          onSalvar={atualizarPerfil}
          carregando={carregando}
          tamanhoTexto={configuracoesUsuario.tamanho_texto}
          altoContraste={configuracoesUsuario.alto_contraste}
          temaEscuro={configuracoesUsuario.tema === 'escuro'}
          {...propsLeitura}
        />
      );

    case 'Pacientes':
      return (
        <Pacientes
          {...propsLeitura}
          pacientes={pacientes}
          carregando={carregandoPacientes}
          onSalvarPaciente={salvarPaciente}
          onAbrirPaciente={abrirPaciente}
          onExcluirPaciente={excluirPaciente}
          origem={origemPacientes}
          onVoltar={() => setTelaAtual(origemPacientes)}
          tamanhoTexto={configuracoesUsuario.tamanho_texto}
          altoContraste={configuracoesUsuario.alto_contraste}
          temaEscuro={configuracoesUsuario.tema === 'escuro'}
        />
      );

    case 'MeusAgendamentos':
      return (
        <MeusAgendamentos
          {...propsLeitura}
          agendamentos={agendamentos}
          carregando={carregandoAgendamentos}
          onCancelar={cancelarAgendamento}
          cancelandoId={cancelandoAgendamentoId}
          onVoltar={() => setTelaAtual(origemAgendamentos)}
          tamanhoTexto={configuracoesUsuario.tamanho_texto}
          altoContraste={configuracoesUsuario.alto_contraste}
          temaEscuro={configuracoesUsuario.tema === 'escuro'}
          onReagendar={reagendarAgendamento}
        />
      );

    case 'DetalhesPaciente':
      return (
        <DetalhesPaciente
          {...propsLeitura}
          paciente={pacienteSelecionado}
          onVoltar={voltarParaPacientes}
          onEditar={abrirEdicaoPaciente}
          tamanhoTexto={configuracoesUsuario.tamanho_texto}
          temaEscuro={configuracoesUsuario.tema === 'escuro'}
          altoContraste={configuracoesUsuario.alto_contraste}
        />
      );

    case 'EditarPaciente':
      return (
        <EditarPaciente
          {...propsLeitura}
          paciente={pacienteSelecionado}
          onVoltar={voltarParaDetalhesPaciente}
          onSalvar={atualizarPaciente}
          selecionarFotoPaciente={selecionarFotoPaciente}
          tamanhoTexto={configuracoesUsuario.tamanho_texto}
          altoContraste={configuracoesUsuario.alto_contraste}
          temaEscuro={configuracoesUsuario.tema === 'escuro'}
        />
      );

    case 'Entrar':
      return (
        <Entrar
          {...propsLeitura}
          modoCadastro={modoCadastro}
          setModoCadastro={setModoCadastro}
          nome={nome}
          setNome={setNome}
          telefone={telefone}
          setTelefone={setTelefone}
          email={email}
          setEmail={setEmail}
          senha={senha}
          setSenha={setSenha}
          confirmarSenha={confirmarSenha}
          setConfirmarSenha={setConfirmarSenha}
          mensagem={mensagem}
          setMensagem={setMensagem}
          carregando={carregando}
          cadastrarUsuario={cadastrarUsuario}
          entrarUsuario={entrarUsuario}
          solicitarRecuperacaoSenha={solicitarRecuperacaoSenha}
          tamanhoTexto={configuracoesUsuario.tamanho_texto}
          altoContraste={configuracoesUsuario.alto_contraste}
        />
      );

    case 'RedefinirSenha':
      return (
        <RedefinirSenha
          onSucesso={() => {
            recuperacaoSenhaAtiva.current = false;
            setSenha('');
            setTelaAtual(usuarioEhAdmin ? 'PainelAdmin' : 'Perfil');
            setAvisoPopup('Senha redefinida com sucesso!');
            setTimeout(() => setAvisoPopup(''), 3500);
          }}
        />
      );

    case 'DetalhesNoticia':
      return (
        <DetalhesNoticia
          {...propsLeitura}
          noticia={noticiaSelecionada}
          onVoltar={() => setTelaAtual(telaAnterior)}
          temaEscuro={configuracoesUsuario.tema === 'escuro'}
          tamanhoTexto={configuracoesUsuario.tamanho_texto}
          altoContraste={configuracoesUsuario.alto_contraste}
        />
      );

    default:
      return null;
  }
}

// =====================================================
// RENDERIZA UMA PÁGINA COM ROLAGEM
// =====================================================

const renderizarPagina = (tela) => (
  <ScrollView
    style={styles.content}
    showsVerticalScrollIndicator={false}
    keyboardShouldPersistTaps="handled"
  >
    {renderizarConteudo(tela)}

    <View style={styles.footer}>
      <Text style={texto(styles.footerText)}>
        PLANETA REABILITAR SAÚDE
      </Text>
    </View>
  </ScrollView>
);

// =====================================================
// ESTRUTURA PRINCIPAL DO APLICATIVO
// =====================================================

const corDeFundo = fundoDoTema(
  configuracoesUsuario.tema === 'escuro',
  configuracoesUsuario.alto_contraste
);

// =====================================================
// ORIENTAÇÃO INICIAL
// =====================================================

if (
  usuarioLogado &&
  !usuarioEhAdmin &&
  !usuarioEhProfissional &&
  !orientacaoVista
) {
  return (
    <SafeAreaView
      style={[
        styles.container,
        {
          backgroundColor:
            configuracoesUsuario.tema === 'escuro'
              ? configuracoesUsuario.alto_contraste
                ? '#050B09'
                : '#16211E'
              : configuracoesUsuario.alto_contraste
                ? '#FFFFFF'
                : '#F5F9F7',
        },
      ]}
      edges={['top']}
    >
      <OrientacaoInicial
        onComecar={marcarOrientacaoVista}
        temaEscuro={configuracoesUsuario.tema === 'escuro'}
        altoContraste={configuracoesUsuario.alto_contraste}
      />
    </SafeAreaView>
  );
}

return (
  <SafeAreaView
    style={[styles.container, { backgroundColor: corDeFundo }]}
    edges={['top']}
  >
    <StatusBar
      backgroundColor={corDeFundo}
      barStyle={
        configuracoesUsuario.tema === 'escuro'
          ? 'light-content'
          : 'dark-content'
      }
    />

    {/* NAVEGAÇÃO DO ADMINISTRADOR */}
    {usuarioEhAdmin ? (
      <View style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>
          {estaEmPaginaPrincipal ? (
            <PagerView
              ref={pagerRef}
              style={{ flex: 1 }}
              initialPage={indiceInicial}
              scrollEnabled={true}
              onPageSelected={aoSelecionarPagina}
              offscreenPageLimit={paginasPrincipais.length}
            >
              {paginasPrincipais.map((pagina) => (
                <View
                  key={pagina.tela}
                  collapsable={false}
                  style={{ flex: 1 }}
                >
                  {renderizarPagina(pagina.tela)}
                </View>
              ))}
            </PagerView>
          ) : (
            renderizarConteudo(telaAtual)
          )}
        </View>

        {/* NAVEGAÇÃO INFERIOR DO ADMINISTRADOR */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: corDeFundo,
            borderTopWidth: 1,
            borderTopColor:
              configuracoesUsuario.tema === 'escuro'
                ? '#40534C'
                : '#DCE7E2',
            paddingHorizontal: 8,
            paddingVertical: 8,
          }}
        >
          <TabButton
            label="Administração"
            icon="settings-outline"
            activeIcon="settings"
            active={telaAtual === 'PainelAdmin'}
            onPress={() => navegarParaPagina('PainelAdmin')}
            tamanhoTexto={configuracoesUsuario.tamanho_texto}
            altoContraste={configuracoesUsuario.alto_contraste}
            temaEscuro={configuracoesUsuario.tema === 'escuro'}
          />

          <TabButton
            label="Área profissional"
            icon="person-outline"
            activeIcon="person"
            active={[
  'AreaProfissional',
  'AgendaProfissional',
  'PacientesProfissional',
].includes(telaAtual)}
            onPress={() => navegarParaPagina('AreaProfissional')}
            tamanhoTexto={configuracoesUsuario.tamanho_texto}
            altoContraste={configuracoesUsuario.alto_contraste}
            temaEscuro={configuracoesUsuario.tema === 'escuro'}
          />
        </View>
      </View>
    ) : usuarioEhProfissional ? (
      <View style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>
          {renderizarConteudo(telaAtual)}
        </View>

        {/* NAVEGAÇÃO INFERIOR DO PROFISSIONAL */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: corDeFundo,
            borderTopWidth: 1,
            borderTopColor:
              configuracoesUsuario.tema === 'escuro'
                ? '#40534C'
                : '#DCE7E2',
            paddingHorizontal: 8,
            paddingVertical: 8,
          }}
        >
          <TabButton
            label="Área profissional"
            icon="person-outline"
            activeIcon="person"
            active={telaAtual === 'AreaProfissional'}
            onPress={() => navegarParaPagina('AreaProfissional')}
            tamanhoTexto={configuracoesUsuario.tamanho_texto}
            altoContraste={configuracoesUsuario.alto_contraste}
            temaEscuro={configuracoesUsuario.tema === 'escuro'}
          />
        </View>
      </View>
    ) : (
      <View style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>
          {estaEmPaginaPrincipal ? (
            <PagerView
              ref={pagerRef}
              style={{ flex: 1 }}
              initialPage={indiceInicial}
              scrollEnabled={true}
              onPageSelected={aoSelecionarPagina}
              offscreenPageLimit={paginasPrincipais.length}
            >
              {paginasPrincipais.map((pagina) => (
                <View
                  key={pagina.tela}
                  collapsable={false}
                  style={{ flex: 1 }}
                >
                  {renderizarPagina(pagina.tela)}
                </View>
              ))}
            </PagerView>
          ) : (
            renderizarConteudo(telaAtual)
          )}
        </View>

        {/* NAVEGAÇÃO INFERIOR DO USUÁRIO */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-evenly',
            backgroundColor: corDeFundo,
            borderTopWidth: 1,
            borderTopColor:
              configuracoesUsuario.tema === 'escuro'
                ? '#40534C'
                : '#DCE7E2',
            paddingHorizontal: 8,
            paddingVertical: 8,
          }}
        >
          {paginasPrincipais.map((pagina) => (
  <TabButton
    key={pagina.tela}
    label={pagina.label}
    icon={pagina.icon}
    activeIcon={pagina.activeIcon}
    active={telaAtual === pagina.tela}
    onPress={() => navegarParaPagina(pagina.tela)}
    fotoPerfil={
      pagina.tela === 'Perfil' &&
      fotoPerfilUsuarioId === usuarioLogado?.id
        ? fotoPerfil
        : null
    }
    tamanhoTexto={configuracoesUsuario.tamanho_texto}
    altoContraste={configuracoesUsuario.alto_contraste}
    temaEscuro={configuracoesUsuario.tema === 'escuro'}
  />
))}
        </View>
      </View>
    )}

    {/* AVISO DE SUCESSO */}
    {avisoPopup !== '' && (
      <View
        style={styles.popupSucesso}
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
      >
        <Ionicons
          name="checkmark-circle"
          size={23}
          color="#FFFFFF"
        />

        <Text style={texto(styles.popupTexto)}>
          {avisoPopup}
        </Text>
      </View>
    )}
  </SafeAreaView>
);
}
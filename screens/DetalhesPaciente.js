import React, {
  useEffect,
  useState,
  useContext,
} from 'react';

import {
  View as ViewNativo,
  Text as TextoNativo,
  TouchableOpacity as TouchableOpacityNativo,
  ScrollView as ScrollViewNativo,
  Image,
  ActivityIndicator as ActivityIndicatorNativo,
  Modal,
  StyleSheet,
} from 'react-native';

import { Ionicons as IoniconsNativo } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import { encode } from 'base64-arraybuffer';

import { supabase } from '../supabase';
import { useUrlFoto } from '../utils/fotos';
import DocumentosPorCategoria, {
  normalizarCategoria,
} from '../components/DocumentosPorCategoria';

import styles from '../styles/estilos';

// =====================================================
// PALETAS DE CORES
// =====================================================

const CORES_ALTO_CONTRASTE = {
  '#EAF6F3': '#FFFFFF',
  '#EAF2F0': '#FFFFFF',
  '#F2F4F3': '#FFFFFF',
  '#FFF5E5': '#FFFFFF',
  '#FFFFFF': '#FFFFFF',
  '#E5ECE9': '#333333',
  '#E3ECE8': '#333333',
  '#E9EEF3': '#FFFFFF',
  '#F0F3F2': '#FFFFFF',
  '#9AAEAA': '#333333',
  '#DCE5E1': '#333333',
  '#397F78': '#003F3A',
  '#27836F': '#003F3A',
  '#244B43': '#002B27',
  '#B7791F': '#6B3B00',
  '#237A4B': '#005000',
  '#B83232': '#9B1C1C',
  '#B42318': '#9B1C1C',
  '#555555': '#222222',
  '#777777': '#333333',
  '#999999': '#333333',
  '#333333': '#000000',
  '#713333': '#5A1010',
  '#E2F5E9': '#FFFFFF',
  '#64748B': '#333333',
};

const CORES_TEMA_ESCURO = {
  '#FFFFFF': '#2B3B36',
  '#F2F4F3': '#16211E',
  '#F5F9F7': '#16211E',
  '#EAF6F3': '#22302C',
  '#EAF2F0': '#22302C',
  '#FFF5E5': '#493B25',
  '#E2F5E9': '#244B3B',
  '#E5ECE9': '#40534C',
  '#E3ECE8': '#40534C',
  '#DCE5E1': '#40534C',
  '#E9EEF3': '#22302C',
  '#F0F3F2': '#22302C',
  '#9AAEAA': '#A9B6B2',
  '#397F78': '#7FC1B4',
  '#27836F': '#7FC1B4',
  '#237A4B': '#7FC1B4',
  '#244B43': '#7FC1B4',
  '#333333': '#EDF3F1',
  '#555555': '#C5D0CC',
  '#777777': '#A9B6B2',
  '#999999': '#A9B6B2',
  '#64748B': '#A9B6B2',
  '#B7791F': '#E5B96A',
  '#B83232': '#F08B8B',
  '#B42318': '#F08B8B',
  '#713333': '#F08B8B',
};

const CORES_ALTO_CONTRASTE_ESCURO = {
  '#1C2724': '#08110E',
  '#16211E': '#050B09',
  '#22302C': '#111F1A',
  '#2B3B36': '#111F1A',
  '#493B25': '#30230F',
  '#244B3B': '#14271E',
  '#40534C': '#C5DED4',
  '#A9B6B2': '#E0ECE7',
  '#7FC1B4': '#A8FFE8',
  '#7FC1A0': '#A8FFE8',
  '#EDF3F1': '#FFFFFF',
  '#C5D0CC': '#E0ECE7',
  '#E5B96A': '#FFE09A',
  '#F08B8B': '#FFAAAA',
  '#64748B': '#E0ECE7',
  '#555555': '#E0ECE7',
  '#777777': '#C5D8D0',
  '#999999': '#C5D8D0',
  '#333333': '#FFFFFF',
  '#FFFFFF': '#FFFFFF',
};

// =====================================================
// CONTEXTO DE ACESSIBILIDADE E TEMA
// =====================================================

const ContextoAcessibilidade = React.createContext({
  tamanhoTexto: 'normal',
  altoContraste: false,
  temaEscuro: false,
});

// =====================================================
// AJUSTE DE CORES
// =====================================================

function ajustarCor(cor, altoContraste, temaEscuro, propriedade) {
  if (typeof cor !== 'string') return cor;

  const original = cor.toUpperCase();

  if (temaEscuro) {
    if (propriedade === 'color' && original === '#FFFFFF') {
      return altoContraste ? '#FFFFFF' : '#EDF3F1';
    }

    const corEscura = CORES_TEMA_ESCURO[original] || original;

    if (altoContraste) {
      return CORES_ALTO_CONTRASTE_ESCURO[corEscura] || corEscura;
    }

    return corEscura;
  }

  if (altoContraste) {
    return CORES_ALTO_CONTRASTE[original] || original;
  }

  return original;
}

function obterFundoTela(temaEscuro, altoContraste) {
  if (temaEscuro) {
    return altoContraste ? '#050B09' : '#16211E';
  }

  return altoContraste ? '#FFFFFF' : '#F5F9F7';
}

function ajustarEstiloVisual(estilo, altoContraste, temaEscuro) {
  const estiloBase = StyleSheet.flatten(estilo) || {};
  const estiloAjustado = { ...estiloBase };

  if (estiloAjustado.color) {
    estiloAjustado.color = ajustarCor(
      estiloAjustado.color,
      altoContraste,
      temaEscuro,
      'color'
    );
  }

  if (estiloAjustado.backgroundColor) {
    estiloAjustado.backgroundColor = ajustarCor(
      estiloAjustado.backgroundColor,
      altoContraste,
      temaEscuro,
      'backgroundColor'
    );
  }

  if (estiloAjustado.borderColor) {
    estiloAjustado.borderColor = ajustarCor(
      estiloAjustado.borderColor,
      altoContraste,
      temaEscuro,
      'borderColor'
    );
  }

  if (altoContraste) {
    if (
      typeof estiloBase.backgroundColor === 'string' &&
      typeof estiloBase.borderRadius === 'number' &&
      estiloBase.borderRadius >= 8 &&
      estiloBase.borderRadius <= 16 &&
      estiloBase.padding !== undefined
    ) {
      estiloAjustado.borderWidth = 2;
      estiloAjustado.borderColor = temaEscuro
        ? '#C5DED4'
        : '#333333';
    }
  }

  return estiloAjustado;
}

// =====================================================
// COMPONENTE DE TEXTO
// =====================================================

function Text({ style, ...props }) {
  const {
    tamanhoTexto,
    altoContraste,
    temaEscuro,
  } = useContext(ContextoAcessibilidade);

  const estiloBase = StyleSheet.flatten(style) || {};

  const estiloVisual = ajustarEstiloVisual(
    estiloBase,
    altoContraste,
    temaEscuro
  );

  const estiloAjustado =
    tamanhoTexto === 'aumentado' &&
    typeof estiloBase.fontSize === 'number'
      ? {
          ...estiloVisual,
          fontSize: Math.round(estiloBase.fontSize * 1.2),
          ...(typeof estiloBase.lineHeight === 'number'
            ? {
                lineHeight: Math.round(
                  estiloBase.lineHeight * 1.2
                ),
              }
            : {}),
        }
      : estiloVisual;

  return (
    <TextoNativo
      {...props}
      style={estiloAjustado}
    />
  );
}

// =====================================================
// COMPONENTE VIEW
// =====================================================

function View({ style, ...props }) {
  const { altoContraste, temaEscuro } = useContext(
    ContextoAcessibilidade
  );

  return (
    <ViewNativo
      {...props}
      style={ajustarEstiloVisual(
        style,
        altoContraste,
        temaEscuro
      )}
    />
  );
}

// =====================================================
// COMPONENTE TOUCHABLE OPACITY
// =====================================================

function TouchableOpacity({ style, ...props }) {
  const { altoContraste, temaEscuro } = useContext(
    ContextoAcessibilidade
  );

  return (
    <TouchableOpacityNativo
      {...props}
      style={ajustarEstiloVisual(
        style,
        altoContraste,
        temaEscuro
      )}
    />
  );
}

// =====================================================
// COMPONENTE SCROLLVIEW
// =====================================================

function ScrollView({ style, ...props }) {
  const { altoContraste, temaEscuro } = useContext(
    ContextoAcessibilidade
  );

  return (
    <ScrollViewNativo
      {...props}
      style={ajustarEstiloVisual(
        style,
        altoContraste,
        temaEscuro
      )}
    />
  );
}

// =====================================================
// ÍCONES ADAPTADOS
// =====================================================

function Ionicons({ color, ...props }) {
  const { altoContraste, temaEscuro } = useContext(
    ContextoAcessibilidade
  );

  const corAjustada = color
    ? ajustarCor(color, altoContraste, temaEscuro, 'color')
    : color;

  return (
    <IoniconsNativo
      {...props}
      color={corAjustada}
    />
  );
}

// =====================================================
// INDICADOR DE CARREGAMENTO
// =====================================================

function ActivityIndicator({ color, ...props }) {
  const { altoContraste, temaEscuro } = useContext(
    ContextoAcessibilidade
  );

  const corAjustada = color
    ? ajustarCor(color, altoContraste, temaEscuro, 'color')
    : color;

  return (
    <ActivityIndicatorNativo
      {...props}
      color={corAjustada}
    />
  );
}

// =====================================================
// VISUALIZADOR DE PDF
// =====================================================

function gerarHtmlPdf(
  pdfBase64,
  temaEscuro = false,
  altoContraste = false
) {
  const fundo = obterFundoTela(temaEscuro, altoContraste);
  const fundoPagina = '#FFFFFF';

  const corTexto = temaEscuro
    ? '#FFFFFF'
    : altoContraste
      ? '#222222'
      : '#555555';

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta charset="UTF-8">

        <style>
          * {
            box-sizing: border-box;
          }

          body {
            margin: 0;
            padding: 12px;
            background: ${fundo};
            font-family: Arial, sans-serif;
          }

          .pagina {
            margin-bottom: 14px;
            background: ${fundoPagina};
            box-shadow: 0 2px 5px rgba(0,0,0,0.12);
          }

          canvas {
            display: block;
            width: 100%;
            height: auto;
          }

          #mensagem {
            text-align: center;
            color: ${corTexto};
            padding: 20px;
          }
        </style>
      </head>

      <body>
        <div id="mensagem">Carregando documento...</div>
        <div id="documento"></div>

        <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>

        <script>
          async function carregarPdf() {
            try {
              const pdfBase64 = "${pdfBase64}";

              const dados = atob(pdfBase64);
              const bytes = new Uint8Array(dados.length);

              for (let i = 0; i < dados.length; i++) {
                bytes[i] = dados.charCodeAt(i);
              }

              const pdf = await pdfjsLib.getDocument({
                data: bytes,
                disableWorker: true,
              }).promise;

              document.getElementById('mensagem').remove();

              const documento = document.getElementById('documento');

              for (let numero = 1; numero <= pdf.numPages; numero++) {
                const pagina = await pdf.getPage(numero);

                const escala = 1.5;
                const viewport = pagina.getViewport({ scale: escala });

                const canvas = document.createElement('canvas');
                const contexto = canvas.getContext('2d');

                canvas.width = viewport.width;
                canvas.height = viewport.height;

                const container = document.createElement('div');
                container.className = 'pagina';
                container.appendChild(canvas);

                documento.appendChild(container);

                await pagina.render({
                  canvasContext: contexto,
                  viewport: viewport,
                }).promise;
              }

              window.ReactNativeWebView.postMessage('pdf_carregado');

            } catch (erro) {
              document.getElementById('mensagem').innerText =
                'Não foi possível abrir este PDF.';

              window.ReactNativeWebView.postMessage('pdf_erro');
            }
          }

          carregarPdf();
        </script>
      </body>
    </html>
  `;
}

// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================

export default function DetalhesPaciente({
  paciente,
  onVoltar,
  onEditar,
  tamanhoTexto = 'normal',
  altoContraste = false,
  temaEscuro = false,
  leituraEmVozAlta = false,
  onLerTexto,
  onPararLeitura,
}) {
  const [agendamentos, setAgendamentos] = useState([]);
  const [carregandoAgendamentos, setCarregandoAgendamentos] = useState(true);
  const [erroAgendamentos, setErroAgendamentos] = useState(null);

  // NOVO: controla a lista completa aberta
  const [visualizacaoLista, setVisualizacaoLista] = useState(null);

  const [documentos, setDocumentos] = useState([]);
  const [carregandoDocumentos, setCarregandoDocumentos] = useState(true);
  const [erroDocumentos, setErroDocumentos] = useState(null);
  const [atualizacaoDocumentos, setAtualizacaoDocumentos] = useState(0);

  const [documentoVisualizado, setDocumentoVisualizado] = useState(null);
  const [carregandoVisualizacao, setCarregandoVisualizacao] = useState(false);
  const [erroVisualizacao, setErroVisualizacao] = useState('');
  const [conteudoPdf, setConteudoPdf] = useState(null);

  const [agora, setAgora] = useState(new Date());

  const pacienteId = paciente?.id;
  const fotoPaciente = useUrlFoto(paciente?.foto_perfil);

  const contexto = {
    tamanhoTexto,
    altoContraste,
    temaEscuro,
  };

  // =====================================================
  // ATUALIZA O HORÁRIO ATUAL
  // =====================================================

  useEffect(() => {
    const intervalo = setInterval(() => {
      setAgora(new Date());
    }, 30000);

    return () => clearInterval(intervalo);
  }, []);

  // =====================================================
  // CONTROLES DE LEITURA EM VOZ ALTA
  // =====================================================

  function ControlesLeitura({ conteudo }) {
    if (!leituraEmVozAlta || !conteudo || !onLerTexto) {
      return null;
    }

    return (
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          marginTop: 9,
          marginBottom: 5,
        }}
      >
        <TouchableOpacity
          onPress={() => onLerTexto(conteudo)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingVertical: 7,
            paddingHorizontal: 12,
            borderRadius: 8,
            backgroundColor: '#EAF6F3',
            borderWidth: altoContraste ? 1 : 0,
            borderColor: '#003F3A',
          }}
          accessibilityRole="button"
          accessibilityLabel="Ouvir conteúdo"
        >
          <Ionicons
            name="volume-high-outline"
            size={17}
            color="#003F3A"
          />

          <Text
            style={{
              fontSize: 12,
              fontWeight: '600',
              color: '#003F3A',
            }}
          >
            Ouvir
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onPararLeitura}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingVertical: 7,
            paddingHorizontal: 12,
            borderRadius: 8,
            backgroundColor: '#EAF6F3',
            borderWidth: altoContraste ? 1 : 0,
            borderColor: '#003F3A',
          }}
          accessibilityRole="button"
          accessibilityLabel="Parar leitura"
        >
          <Ionicons
            name="stop-circle-outline"
            size={17}
            color="#003F3A"
          />

          <Text
            style={{
              fontSize: 12,
              fontWeight: '600',
              color: '#003F3A',
            }}
          >
            Parar
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // =====================================================
  // CARREGA OS AGENDAMENTOS DO DEPENDENTE
  // =====================================================

  useEffect(() => {
    async function carregarAgendamentos() {
      if (!pacienteId) {
        setAgendamentos([]);
        setCarregandoAgendamentos(false);
        return;
      }

      setCarregandoAgendamentos(true);
      setErroAgendamentos(null);

      const { data, error } = await supabase
        .from('agendamento_dependentes')
        .select(`
          agendamento_id,
          agendamentos (
            id,
            data,
            hora_inicio,
            hora_fim,
            local_atendimento,
            endereco,
            status,
            servicos (
              nome
            )
          )
        `)
        .eq('paciente_id', pacienteId);

      if (error) {
        console.error('Erro ao carregar atendimentos:', error);

        setErroAgendamentos(`Erro: ${error.message}`);
        setAgendamentos([]);
      } else {
        const lista = (data || [])
          .map((item) => item.agendamentos)
          .filter((item) => item !== null);

        setAgendamentos(lista);
      }

      setCarregandoAgendamentos(false);
    }

    carregarAgendamentos();
  }, [pacienteId]);

  // =====================================================
  // CARREGA OS DOCUMENTOS DO DEPENDENTE
  // =====================================================

  useEffect(() => {
    let ativo = true;

    async function carregarDocumentos() {
      if (!pacienteId) {
        setDocumentos([]);
        setCarregandoDocumentos(false);
        return;
      }

      setCarregandoDocumentos(true);
      setErroDocumentos(null);

      const { data, error } = await supabase
        .from('documentos_dependentes')
        .select(`
          id,
          nome_arquivo,
          caminho_arquivo,
          mime_type,
          tamanho_bytes,
          versao,
          criado_em,
          categoria,
          observacao
        `)
        .eq('paciente_id', pacienteId)
        .eq('atual', true)
        .is('excluido_em', null)
        .order('criado_em', { ascending: false });

      if (!ativo) return;

      if (error) {
        console.error('Erro ao carregar documentos:', error);

        setErroDocumentos(
          'Não foi possível carregar os documentos.'
        );

        setDocumentos([]);
      } else {
        setDocumentos(data || []);
      }

      setCarregandoDocumentos(false);
    }

    carregarDocumentos();

    return () => {
      ativo = false;
    };
  }, [pacienteId, atualizacaoDocumentos]);

  // =====================================================
  // FORMATAÇÕES
  // =====================================================

  function formatarData(data) {
    if (!data) return 'Não informada';

    const partes = data.split('-');

    if (partes.length !== 3) return data;

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }

  function formatarCPFExibicao(valor) {
    if (!valor) return '';

    const numeros = String(valor).replace(/\D/g, '');

    if (numeros.length !== 11) return valor;

    return numeros.replace(
      /(\d{3})(\d{3})(\d{3})(\d{2})/,
      '$1.$2.$3-$4'
    );
  }

  function renderInformacao(titulo, valor) {
    if (!valor || !String(valor).trim()) {
      return null;
    }

    return (
      <View style={{ marginBottom: 16 }}>
        <Text
          style={{
            fontSize: 12,
            color: '#777777',
            marginBottom: 5,
          }}
        >
          {titulo}
        </Text>

        <Text
          style={{
            fontSize: 15,
            color: '#333333',
            fontWeight: '600',
            lineHeight: 22,
          }}
        >
          {String(valor).trim()}
        </Text>
      </View>
    );
  }

  function formatarHora(hora) {
    if (!hora) return '';

    return hora.substring(0, 5);
  }

  function obterDataHora(agendamento, campoHorario = 'hora_inicio') {
    if (!agendamento?.data || !agendamento?.[campoHorario]) {
      return null;
    }

    const [ano, mes, dia] = agendamento.data.split('-').map(Number);

    const [hora, minuto] = agendamento[campoHorario]
      .split(':')
      .map(Number);

    if (
      !ano ||
      !mes ||
      !dia ||
      Number.isNaN(hora) ||
      Number.isNaN(minuto)
    ) {
      return null;
    }

    const dataHora = new Date(
      ano,
      mes - 1,
      dia,
      hora,
      minuto,
      0
    );

    return Number.isNaN(dataHora.getTime()) ? null : dataHora;
  }

  function atendimentoEmAndamento(agendamento) {
    if (
      !['confirmado', 'aguardando_confirmacao'].includes(
        agendamento.status
      )
    ) {
      return false;
    }

    const inicio = obterDataHora(agendamento, 'hora_inicio');
    const fim = obterDataHora(agendamento, 'hora_fim');

    if (!inicio || !fim || fim <= inicio) {
      return false;
    }

    return agora >= inicio && agora < fim;
  }

  function obterServico(agendamento) {
    if (!agendamento.servicos) {
      return 'Serviço não informado';
    }

    if (Array.isArray(agendamento.servicos)) {
      return agendamento.servicos[0]?.nome || 'Serviço não informado';
    }

    return agendamento.servicos.nome || 'Serviço não informado';
  }

  function formatarTamanho(bytes) {
    if (bytes === null || bytes === undefined) {
      return 'Tamanho não informado';
    }

    if (bytes < 1024) {
      return `${bytes} bytes`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function formatarDataDocumento(data) {
    if (!data) return 'Data não informada';

    const dataObjeto = new Date(data);

    if (Number.isNaN(dataObjeto.getTime())) {
      return 'Data não informada';
    }

    return dataObjeto.toLocaleDateString('pt-BR');
  }

  function documentoEhPdf(documento) {
    return (
      documento.mime_type === 'application/pdf' ||
      documento.nome_arquivo?.toLowerCase().endsWith('.pdf')
    );
  }

  // =====================================================
  // ABRE DOCUMENTO DO STORAGE
  // =====================================================

  async function abrirDocumento(documento) {
    setDocumentoVisualizado(documento);
    setCarregandoVisualizacao(true);
    setErroVisualizacao('');
    setConteudoPdf(null);

    try {
      const { data, error } = await supabase.storage
        .from('documentos-dependentes')
        .createSignedUrl(documento.caminho_arquivo, 300);

      if (error) {
        throw error;
      }

      if (!data?.signedUrl) {
        throw new Error('Não foi possível gerar o acesso ao documento.');
      }

      if (documentoEhPdf(documento)) {
        const resposta = await fetch(data.signedUrl);

        if (!resposta.ok) {
          throw new Error('Não foi possível baixar o PDF.');
        }

        const arquivo = await resposta.arrayBuffer();
        const base64 = encode(arquivo);

        setConteudoPdf(base64);
      } else {
        const resposta = await fetch(data.signedUrl);

        if (!resposta.ok) {
          throw new Error('Não foi possível baixar a imagem.');
        }

        const arquivo = await resposta.arrayBuffer();

        const imagemBase64 = encode(arquivo);

        setDocumentoVisualizado({
          ...documento,
          imageDataUri: `data:${documento.mime_type};base64,${imagemBase64}`,
        });

        setCarregandoVisualizacao(false);
      }
    } catch (error) {
      console.error('Erro ao abrir documento:', error);

      setErroVisualizacao(
        'Não foi possível abrir este documento. Tente novamente.'
      );

      setCarregandoVisualizacao(false);
    }
  }

  function fecharVisualizacao() {
    setDocumentoVisualizado(null);
    setConteudoPdf(null);
    setCarregandoVisualizacao(false);
    setErroVisualizacao('');
  }

  // =====================================================
  // SEÇÃO VAZIA
  // =====================================================

  function SecaoVazia({ icone, titulo, descricao }) {
    return (
      <View
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 12,
          padding: 18,
          marginBottom: 14,
          borderWidth: 1,
          borderColor: '#E5ECE9',
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            marginBottom: 12,
          }}
        >
          <Ionicons name={icone} size={23} color="#397F78" />

          <Text
            style={{
              fontSize: 16,
              fontWeight: '600',
              color: '#397F78',
            }}
          >
            {titulo}
          </Text>
        </View>

        <View
          style={{
            alignItems: 'center',
            paddingVertical: 16,
          }}
        >
          <Ionicons
            name="document-text-outline"
            size={34}
            color="#9AAEAA"
          />

          <Text
            style={{
              fontSize: 14,
              fontWeight: '600',
              color: '#555555',
              marginTop: 10,
              textAlign: 'center',
            }}
          >
            Nenhum registro disponível
          </Text>

          <Text
            style={{
              fontSize: 12,
              color: '#777777',
              textAlign: 'center',
              marginTop: 6,
              lineHeight: 19,
            }}
          >
            {descricao}
          </Text>

          <ControlesLeitura
            conteudo={`${titulo}. Nenhum registro disponível. ${descricao}`}
          />
        </View>
      </View>
    );
  }

  // =====================================================
  // CARTÃO DE AGENDAMENTO
  // =====================================================

  function CartaoAgendamento({
    agendamento,
    historico = false,
    emAndamento = false,
  }) {
    const status = agendamento.status;

    const statusTexto = {
      aguardando_confirmacao: 'Aguardando confirmação',
      confirmado: 'Confirmado',
      realizado: 'Realizado',
      faltou: 'Faltou',
      cancelado: 'Cancelado',
      recusado: 'Recusado',
    };

    const statusCor = {
      aguardando_confirmacao: '#B7791F',
      confirmado: '#397F78',
      realizado: '#397F78',
      faltou: '#B83232',
      cancelado: '#64748B',
      recusado: '#B83232',
    };

    const textoExibido = emAndamento
      ? 'Em andamento'
      : statusTexto[status] || status;

    const corExibida = emAndamento
      ? '#27836F'
      : statusCor[status] || '#777777';

    const fundoExibido = emAndamento
      ? '#E2F5E9'
      : historico
        ? '#EAF6F3'
        : '#FFF5E5';

    const servico = obterServico(agendamento);
    const dataFormatada = formatarData(agendamento.data);

    const horaFormatada =
      `${formatarHora(agendamento.hora_inicio)}` +
      (agendamento.hora_fim
        ? ` às ${formatarHora(agendamento.hora_fim)}`
        : '');

    const local = agendamento.local_atendimento || 'Local não informado';
    const endereco = agendamento.endereco || '';

    const resumoLeitura = [
      servico,
      `Status: ${textoExibido}`,
      `Data: ${dataFormatada}`,
      `Horário: ${horaFormatada}`,
      `Local: ${local}`,
      endereco ? `Endereço: ${endereco}` : '',
    ].filter(Boolean).join('. ');

    return (
      <View
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 12,
          padding: 16,
          marginBottom: 12,
          borderWidth: 1,
          borderColor: '#E5ECE9',
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 12,
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: '700',
              color: '#397F78',
              flex: 1,
            }}
          >
            {servico}
          </Text>

          <View
            style={{
              backgroundColor: fundoExibido,
              paddingHorizontal: 9,
              paddingVertical: 5,
              borderRadius: 20,
            }}
          >
            <Text
              style={{
                fontSize: 11,
                fontWeight: '600',
                color: corExibida,
              }}
            >
              {textoExibido}
            </Text>
          </View>
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 9,
          }}
        >
          <Ionicons
            name="calendar-outline"
            size={17}
            color="#777777"
          />

          <Text
            style={{
              fontSize: 13,
              color: '#555555',
              marginLeft: 8,
            }}
          >
            {dataFormatada}
          </Text>
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 9,
          }}
        >
          <Ionicons
            name="time-outline"
            size={17}
            color="#777777"
          />

          <Text
            style={{
              fontSize: 13,
              color: '#555555',
              marginLeft: 8,
            }}
          >
            {horaFormatada}
          </Text>
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'flex-start',
          }}
        >
          <Ionicons
            name="location-outline"
            size={17}
            color="#777777"
          />

          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text
              style={{
                fontSize: 13,
                color: '#555555',
              }}
            >
              {local}
            </Text>

            {endereco ? (
              <Text
                style={{
                  fontSize: 12,
                  color: '#777777',
                  marginTop: 3,
                }}
              >
                {endereco}
              </Text>
            ) : null}
          </View>
        </View>

        <ControlesLeitura conteudo={resumoLeitura} />
      </View>
    );
  }

  // =====================================================
  // CARTÃO DE DOCUMENTO
  // =====================================================

  function CartaoDocumento({ documento }) {
    const ehPdf = documentoEhPdf(documento);

    return (
      <TouchableOpacity
        onPress={() => abrirDocumento(documento)}
        activeOpacity={0.75}
        style={{
          backgroundColor: '#FFFFFF',
          borderWidth: 1,
          borderColor: '#E5ECE9',
          borderRadius: 10,
          padding: 13,
          marginBottom: 10,
          flexDirection: 'row',
          alignItems: 'center',
        }}
      >
        <View
          style={{
            width: 43,
            height: 43,
            borderRadius: 9,
            backgroundColor: '#EAF6F3',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 12,
          }}
        >
          <Ionicons
            name={ehPdf ? 'document-text-outline' : 'image-outline'}
            size={24}
            color="#397F78"
          />
        </View>

        <View style={{ flex: 1 }}>
          <Text
            numberOfLines={2}
            style={{
              fontSize: 13,
              fontWeight: '600',
              color: '#333333',
            }}
          >
            {documento.nome_arquivo || 'Documento sem nome'}
          </Text>

          <Text
            style={{
              fontSize: 11,
              color: '#999999',
              marginTop: 3,
            }}
          >
            Enviado em {formatarDataDocumento(documento.criado_em)}
          </Text>

          {documento.observacao ? (
            <Text
              style={{
                fontSize: 11,
                color: '#555555',
                fontStyle: 'italic',
                marginTop: 4,
              }}
            >
              {documento.observacao}
            </Text>
          ) : null}
        </View>

        <Ionicons
          name="eye-outline"
          size={22}
          color="#397F78"
          style={{ marginLeft: 8 }}
        />
      </TouchableOpacity>
    );
  }

  // =====================================================
  // DEPENDENTE NÃO ENCONTRADO
  // =====================================================

  if (!paciente) {
    return (
      <ContextoAcessibilidade.Provider value={contexto}>
        <View
          style={[
            styles.page,
            {
              backgroundColor: obterFundoTela(
                temaEscuro,
                altoContraste
              ),
            },
          ]}
        >
          <Text style={styles.pageTitle}>
            Dependente não encontrado
          </Text>

          <TouchableOpacity
            onPress={onVoltar}
            style={{
              marginTop: 20,
              padding: 14,
              backgroundColor: '#397F78',
              borderRadius: 8,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: '#FFFFFF', fontWeight: '600' }}>
              Voltar
            </Text>
          </TouchableOpacity>
        </View>
      </ContextoAcessibilidade.Provider>
    );
  }

  // =====================================================
  // ORGANIZAÇÃO DOS ATENDIMENTOS
  // =====================================================

  const atendimentosEmAndamento = agendamentos
    .filter((agendamento) => atendimentoEmAndamento(agendamento))
    .sort((a, b) => obterDataHora(a) - obterDataHora(b));

  const proximasConsultas = agendamentos
    .filter((agendamento) => {
      const dataHora = obterDataHora(agendamento);

      return (
        dataHora &&
        dataHora > agora &&
        ['aguardando_confirmacao', 'confirmado'].includes(
          agendamento.status
        )
      );
    })
    .sort((a, b) => obterDataHora(a) - obterDataHora(b));

  const historicoAtendimentos = agendamentos
    .filter((agendamento) => agendamento.status === 'realizado')
    .sort((a, b) => obterDataHora(b) - obterDataHora(a));

  const linhaDoTempo = historicoAtendimentos.map((agendamento) => ({
    tipo: 'atendimento',
    id: `atendimento-${agendamento.id}`,
    data: agendamento.data,
    agendamento,
  }));

  // =====================================================
  // TELA PRINCIPAL
  // =====================================================

  return (
    <ContextoAcessibilidade.Provider value={contexto}>
      <>
        <ScrollView
  style={[
    styles.page,
    {
      backgroundColor: obterFundoTela(
        temaEscuro,
        altoContraste
      ),
    },
  ]}
  contentContainerStyle={{
    paddingBottom: 110,
  }}
  showsVerticalScrollIndicator={false}
>
          {/* VOLTAR */}
          <TouchableOpacity
            onPress={onVoltar}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 7,
              marginBottom: 20,
              paddingVertical: 8,
            }}
          >
            <Ionicons name="arrow-back" size={21} color="#397F78" />

            <Text
              style={{
                fontSize: 14,
                fontWeight: '600',
                color: '#397F78',
              }}
            >
              Voltar para meus dependentes
            </Text>
          </TouchableOpacity>

          <Text style={styles.pageTitle}>
            Detalhes do dependente
          </Text>

          {/* PERFIL DO DEPENDENTE */}
          <View
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 14,
              padding: 20,
              marginTop: 18,
              marginBottom: 24,
              borderWidth: 1,
              borderColor: '#E5ECE9',
              alignItems: 'center',
            }}
          >
            <View
              style={{
                width: 110,
                height: 110,
                borderRadius: 55,
                backgroundColor: '#EAF6F3',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 12,
                overflow: 'hidden',
              }}
            >
              {fotoPaciente ? (
                <Image
                  source={{ uri: fotoPaciente }}
                  style={{ width: 110, height: 110 }}
                />
              ) : (
                <Ionicons
                  name="person-outline"
                  size={55}
                  color="#397F78"
                />
              )}
            </View>

            <Text
              style={{
                fontSize: 20,
                fontWeight: '700',
                color: '#397F78',
                textAlign: 'center',
              }}
            >
              {paciente.nome}
            </Text>

            <Text
              style={{
                fontSize: 13,
                color: '#777777',
                marginTop: 6,
              }}
            >
              Dependente cadastrado
            </Text>

            <ControlesLeitura
              conteudo={`${paciente.nome}. Dependente cadastrado.`}
            />

            <TouchableOpacity
              onPress={onEditar}
              style={{
                width: '100%',
                backgroundColor: '#397F78',
                padding: 14,
                borderRadius: 8,
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'row',
                gap: 8,
                marginTop: 18,
              }}
            >
              <Ionicons
                name="create-outline"
                size={19}
                color="#FFFFFF"
              />

              <Text
                style={{
                  color: '#FFFFFF',
                  fontSize: 14,
                  fontWeight: '600',
                }}
              >
                Editar perfil
              </Text>
            </TouchableOpacity>
          </View>

          {/* INFORMAÇÕES PESSOAIS */}
          <Text
            style={{
              fontSize: 17,
              fontWeight: '700',
              color: '#397F78',
              marginBottom: 12,
            }}
          >
            Informações pessoais
          </Text>

          <View
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 14,
              padding: 16,
              marginBottom: 24,
              borderWidth: 1,
              borderColor: '#E5ECE9',
            }}
          >
            {/* NOME EM DESTAQUE */}
            <View
              style={{
                backgroundColor: '#EAF6F3',
                borderRadius: 10,
                padding: 14,
                marginBottom: 12,
                borderLeftWidth: 4,
                borderLeftColor: '#397F78',
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginBottom: 7,
                }}
              >
                <Ionicons
                  name="person-outline"
                  size={18}
                  color="#397F78"
                />

                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '600',
                    color: '#397F78',
                    marginLeft: 7,
                  }}
                >
                  NOME COMPLETO
                </Text>
              </View>

              <Text
                style={{
                  fontSize: 17,
                  fontWeight: '700',
                  color: '#244B43',
                  lineHeight: 23,
                }}
              >
                {paciente.nome || 'Não informado'}
              </Text>
            </View>

            {/* DADOS PESSOAIS */}
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              {/* DATA DE NASCIMENTO */}
              <View
                style={{
                  flexBasis: '47%',
                  flexGrow: 1,
                  backgroundColor: '#F2F4F3',
                  borderRadius: 10,
                  padding: 12,
                  borderWidth: 1,
                  borderColor: '#E5ECE9',
                }}
              >
                <Ionicons
                  name="calendar-outline"
                  size={19}
                  color="#397F78"
                />

                <Text
                  style={{
                    fontSize: 11,
                    color: '#777777',
                    marginTop: 8,
                    marginBottom: 5,
                  }}
                >
                  DATA DE NASCIMENTO
                </Text>

                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: '700',
                    color: '#333333',
                  }}
                >
                  {formatarData(paciente.data_nascimento)}
                </Text>
              </View>

              {/* CPF */}
              {paciente.cpf ? (
                <View
                  style={{
                    flexBasis: '47%',
                    flexGrow: 1,
                    backgroundColor: '#F2F4F3',
                    borderRadius: 10,
                    padding: 12,
                    borderWidth: 1,
                    borderColor: '#E5ECE9',
                  }}
                >
                  <Ionicons
                    name="card-outline"
                    size={19}
                    color="#397F78"
                  />

                  <Text
                    style={{
                      fontSize: 11,
                      color: '#777777',
                      marginTop: 8,
                      marginBottom: 5,
                    }}
                  >
                    CPF
                  </Text>

                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: '700',
                      color: '#333333',
                    }}
                  >
                    {formatarCPFExibicao(paciente.cpf)}
                  </Text>
                </View>
              ) : null}

              {/* SEXO */}
              {paciente.sexo ? (
                <View
                  style={{
                    flexBasis: '47%',
                    flexGrow: 1,
                    backgroundColor: '#F2F4F3',
                    borderRadius: 10,
                    padding: 12,
                    borderWidth: 1,
                    borderColor: '#E5ECE9',
                  }}
                >
                  <Ionicons
                    name="people-outline"
                    size={19}
                    color="#397F78"
                  />

                  <Text
                    style={{
                      fontSize: 11,
                      color: '#777777',
                      marginTop: 8,
                      marginBottom: 5,
                    }}
                  >
                    SEXO
                  </Text>

                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: '700',
                      color: '#333333',
                    }}
                  >
                    {paciente.sexo}
                  </Text>
                </View>
              ) : null}
            </View>

            {/* ENDEREÇO */}
            {paciente.endereco_proprio ? (
              <View
                style={{
                  backgroundColor: '#F2F4F3',
                  borderRadius: 10,
                  padding: 12,
                  marginTop: 12,
                  borderWidth: 1,
                  borderColor: '#E5ECE9',
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginBottom: 7,
                  }}
                >
                  <Ionicons
                    name="location-outline"
                    size={19}
                    color="#397F78"
                  />

                  <Text
                    style={{
                      fontSize: 11,
                      color: '#777777',
                      fontWeight: '600',
                      marginLeft: 7,
                    }}
                  >
                    ENDEREÇO
                  </Text>
                </View>

                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: '600',
                    color: '#333333',
                    lineHeight: 21,
                  }}
                >
                  {paciente.endereco_proprio}
                </Text>
              </View>
            ) : null}

            <ControlesLeitura
              conteudo={[
                `Nome completo: ${paciente.nome}`,
                `Data de nascimento: ${formatarData(paciente.data_nascimento)}`,
                paciente.cpf
                  ? `CPF: ${formatarCPFExibicao(paciente.cpf)}`
                  : '',
                paciente.sexo ? `Sexo: ${paciente.sexo}` : '',
                paciente.endereco_proprio
                  ? `Endereço: ${paciente.endereco_proprio}`
                  : '',
              ].filter(Boolean).join('. ')}
            />
          </View>

          {/* ATENDIMENTOS */}
          <Text
            style={{
              fontSize: 17,
              fontWeight: '700',
              color: '#397F78',
              marginBottom: 12,
            }}
          >
            Atendimentos
          </Text>

          {carregandoAgendamentos ? (
            <View
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 12,
                padding: 24,
                alignItems: 'center',
                marginBottom: 14,
              }}
            >
              <ActivityIndicator size="small" color="#397F78" />

              <Text
                style={{
                  fontSize: 13,
                  color: '#777777',
                  marginTop: 10,
                }}
              >
                Carregando atendimentos...
              </Text>

              <ControlesLeitura conteudo="Carregando atendimentos." />
            </View>
          ) : erroAgendamentos ? (
            <View
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 12,
                padding: 18,
                marginBottom: 14,
                borderWidth: 1,
                borderColor: '#E5ECE9',
              }}
            >
              <Text
                style={{
                  fontSize: 13,
                  color: '#B42318',
                  textAlign: 'center',
                }}
              >
                {erroAgendamentos}
              </Text>

              <ControlesLeitura conteudo={erroAgendamentos} />
            </View>
          ) : null}

          {!carregandoAgendamentos && !erroAgendamentos && (
            <>
              {/* ATENDIMENTO EM ANDAMENTO */}
              {atendimentosEmAndamento.length > 0 && (
                <View style={{ marginBottom: 14 }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 10,
                      marginBottom: 12,
                    }}
                  >
                    <Ionicons
                      name="time-outline"
                      size={23}
                      color="#27836F"
                    />

                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: '600',
                        color: '#27836F',
                      }}
                    >
                      Atendimento em andamento
                    </Text>
                  </View>

                  {atendimentosEmAndamento.map((agendamento) => (
                    <CartaoAgendamento
                      key={agendamento.id}
                      agendamento={agendamento}
                      emAndamento
                    />
                  ))}
                </View>
              )}

              {/* PRÓXIMAS CONSULTAS */}
              {proximasConsultas.length > 0 ? (
                <View style={{ marginBottom: 14 }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 10,
                      marginBottom: 12,
                    }}
                  >
                    <Ionicons
                      name="calendar-outline"
                      size={23}
                      color="#397F78"
                    />

                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: '600',
                        color: '#397F78',
                      }}
                    >
                      Próximas consultas
                    </Text>
                  </View>

                  {proximasConsultas.slice(0, 3).map((agendamento) => (
                    <CartaoAgendamento
                      key={agendamento.id}
                      agendamento={agendamento}
                    />
                  ))}

                  {proximasConsultas.length > 0 && (
                    <TouchableOpacity
                      onPress={() => setVisualizacaoLista('proximas')}
                      activeOpacity={0.75}
                      accessibilityRole="button"
                      accessibilityLabel={`Ver todas as ${proximasConsultas.length} próximas consultas`}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 14,
                        marginBottom: 10,
                        borderRadius: 10,
                        backgroundColor: '#EAF6F3',
                        gap: 8,
                      }}
                    >
                      <Text
                        style={{
                          color: '#397F78',
                          fontSize: 13,
                          fontWeight: '700',
                        }}
                      >
                        Ver todas as próximas consultas ({proximasConsultas.length})
                      </Text>

                      <Ionicons
                        name="arrow-forward"
                        size={17}
                        color="#397F78"
                      />
                    </TouchableOpacity>
                  )}
                </View>
              ) : atendimentosEmAndamento.length === 0 ? (
                <SecaoVazia
                  icone="calendar-outline"
                  titulo="Próximas consultas"
                  descricao="Os agendamentos futuros deste dependente aparecerão aqui."
                />
              ) : null}

              {/* HISTÓRICO */}
              {linhaDoTempo.length > 0 ? (
                <View style={{ marginBottom: 14 }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 10,
                      marginBottom: 12,
                    }}
                  >
                    <Ionicons
                      name="time-outline"
                      size={23}
                      color="#397F78"
                    />

                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: '600',
                        color: '#397F78',
                      }}
                    >
                      Histórico de atendimentos
                    </Text>
                  </View>

                  {linhaDoTempo.slice(0, 3).map((item) => (
                    <CartaoAgendamento
                      key={item.id}
                      agendamento={item.agendamento}
                      historico
                    />
                  ))}

                  {linhaDoTempo.length > 0 && (
                    <TouchableOpacity
                      onPress={() => setVisualizacaoLista('historico')}
                      activeOpacity={0.75}
                      accessibilityRole="button"
                      accessibilityLabel={`Ver histórico completo com ${linhaDoTempo.length} atendimentos`}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 14,
                        marginBottom: 10,
                        borderRadius: 10,
                        backgroundColor: '#EAF6F3',
                        gap: 8,
                      }}
                    >
                      <Text
                        style={{
                          color: '#397F78',
                          fontSize: 13,
                          fontWeight: '700',
                        }}
                      >
                        Ver histórico completo ({linhaDoTempo.length})
                      </Text>

                      <Ionicons
                        name="arrow-forward"
                        size={17}
                        color="#397F78"
                      />
                    </TouchableOpacity>
                  )}
                </View>
              ) : (
                <SecaoVazia
                  icone="time-outline"
                  titulo="Histórico de atendimentos"
                  descricao="Os atendimentos realizados anteriormente poderão ser consultados nesta área."
                />
              )}
            </>
          )}

          {/* DOCUMENTOS */}
          <View
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 12,
              padding: 18,
              marginBottom: 14,
              borderWidth: 1,
              borderColor: '#E5ECE9',
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
                marginBottom: 8,
              }}
            >
              <Ionicons
                name="folder-outline"
                size={23}
                color="#397F78"
              />

              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '600',
                  color: '#397F78',
                  flex: 1,
                }}
              >
                Documentos e relatórios
              </Text>

              <View
                style={{
                  backgroundColor: '#EAF6F3',
                  borderRadius: 20,
                  paddingHorizontal: 9,
                  paddingVertical: 4,
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '600',
                    color: '#397F78',
                  }}
                >
                  {documentos.length}
                </Text>
              </View>
            </View>

            <Text
              style={{
                fontSize: 12,
                color: '#777777',
                lineHeight: 18,
                marginBottom: 14,
              }}
            >
              Consulte os documentos e relatórios disponibilizados pela clínica.
            </Text>

            <ControlesLeitura
              conteudo={`Documentos e relatórios. Consulte os documentos e relatórios disponibilizados pela clínica. ${documentos.length} documento(s).`}
            />

            {carregandoDocumentos ? (
              <View
                style={{
                  alignItems: 'center',
                  paddingVertical: 20,
                }}
              >
                <ActivityIndicator
                  size="small"
                  color="#397F78"
                />

                <Text
                  style={{
                    fontSize: 12,
                    color: '#777777',
                    marginTop: 9,
                  }}
                >
                  Carregando documentos...
                </Text>
              </View>
            ) : erroDocumentos ? (
              <View
                style={{
                  alignItems: 'center',
                  paddingVertical: 12,
                }}
              >
                <Ionicons
                  name="alert-circle-outline"
                  size={30}
                  color="#B42318"
                />

                <Text
                  style={{
                    fontSize: 13,
                    color: '#B42318',
                    textAlign: 'center',
                    marginTop: 8,
                  }}
                >
                  {erroDocumentos}
                </Text>

                <ControlesLeitura conteudo={erroDocumentos} />

                <TouchableOpacity
                  onPress={() => setAtualizacaoDocumentos((valor) => valor + 1)}
                  style={{
                    marginTop: 12,
                    paddingHorizontal: 16,
                    paddingVertical: 9,
                    borderRadius: 8,
                    backgroundColor: '#EAF6F3',
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 7,
                  }}
                >
                  <Ionicons
                    name="refresh-outline"
                    size={17}
                    color="#397F78"
                  />

                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '600',
                      color: '#397F78',
                    }}
                  >
                    Tentar novamente
                  </Text>
                </TouchableOpacity>
              </View>
            ) : documentos.length > 0 ? (
              <DocumentosPorCategoria
                documentos={documentos}
                renderDocumento={(documento) => (
                  <CartaoDocumento
                    key={documento.id}
                    documento={documento}
                  />
                )}
              />
            ) : (
              <View
                style={{
                  alignItems: 'center',
                  paddingVertical: 18,
                }}
              >
                <Ionicons
                  name="document-text-outline"
                  size={34}
                  color="#9AAEAA"
                />

                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: '600',
                    color: '#555555',
                    marginTop: 10,
                    textAlign: 'center',
                  }}
                >
                  Nenhum documento disponível
                </Text>

                <Text
                  style={{
                    fontSize: 12,
                    color: '#777777',
                    textAlign: 'center',
                    marginTop: 6,
                    lineHeight: 19,
                  }}
                >
                  Os documentos enviados pela clínica aparecerão aqui.
                </Text>

                <ControlesLeitura
                  conteudo="Nenhum documento disponível. Os documentos enviados pela clínica aparecerão aqui."
                />
              </View>
            )}
          </View>
        </ScrollView>

        {/* =====================================================
            TELA DE LISTAGEM COMPLETA DE ATENDIMENTOS
        ===================================================== */}

        <Modal
          visible={visualizacaoLista !== null}
          animationType="slide"
          onRequestClose={() => setVisualizacaoLista(null)}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: obterFundoTela(
                temaEscuro,
                altoContraste
              ),
            }}
          >
            {/* CABEÇALHO */}
            <View
              style={{
                paddingHorizontal: 18,
                paddingTop: 45,
                paddingBottom: 18,
                backgroundColor: temaEscuro ? '#2B3B36' : '#FFFFFF',
                borderBottomWidth: 1,
                borderBottomColor: '#E5ECE9',
              }}
            >
              <TouchableOpacity
                onPress={() => setVisualizacaoLista(null)}
                accessibilityRole="button"
                accessibilityLabel="Voltar aos detalhes do dependente"
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 18,
                  paddingVertical: 5,
                }}
              >
                <Ionicons
                  name="arrow-back"
                  size={21}
                  color="#397F78"
                />

                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: '600',
                    color: '#397F78',
                  }}
                >
                  Voltar aos detalhes
                </Text>
              </TouchableOpacity>

              <Text
                style={{
                  fontSize: 21,
                  fontWeight: '700',
                  color: temaEscuro ? '#EDF3F1' : '#397F78',
                }}
              >
                {visualizacaoLista === 'proximas'
                  ? 'Todas as próximas consultas'
                  : 'Histórico completo de atendimentos'}
              </Text>

              <Text
                style={{
                  fontSize: 13,
                  color: temaEscuro ? '#A9B6B2' : '#777777',
                  marginTop: 6,
                }}
              >
                {visualizacaoLista === 'proximas'
                  ? `${proximasConsultas.length} consulta(s) agendada(s)`
                  : `${historicoAtendimentos.length} atendimento(s) realizado(s)`}
              </Text>
            </View>

            {/* LISTA COMPLETA */}
            <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={{
                padding: 16,
                paddingBottom: 30,
              }}
              showsVerticalScrollIndicator={false}
            >
              {visualizacaoLista === 'proximas'
                ? proximasConsultas.map((agendamento) => (
                    <CartaoAgendamento
                      key={agendamento.id}
                      agendamento={agendamento}
                    />
                  ))
                : historicoAtendimentos.map((agendamento) => (
                    <CartaoAgendamento
                      key={agendamento.id}
                      agendamento={agendamento}
                      historico
                    />
                  ))}
            </ScrollView>
          </View>
        </Modal>

        {/* =====================================================
            MODAL DE VISUALIZAÇÃO DE DOCUMENTOS
        ===================================================== */}

        <Modal
          visible={!!documentoVisualizado}
          animationType="slide"
          onRequestClose={fecharVisualizacao}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: obterFundoTela(
                temaEscuro,
                altoContraste
              ),
            }}
          >
            {/* CABEÇALHO DO MODAL */}
            <View
              style={{
                backgroundColor: '#FFFFFF',
                paddingHorizontal: 16,
                paddingVertical: 14,
                paddingTop: 45,
                flexDirection: 'row',
                alignItems: 'center',
                borderBottomWidth: 1,
                borderBottomColor: '#E5ECE9',
              }}
            >
              <View style={{ flex: 1 }}>
                <Text
                  numberOfLines={2}
                  style={{
                    fontSize: 15,
                    fontWeight: '600',
                    color: '#397F78',
                  }}
                >
                  {documentoVisualizado?.nome_arquivo || 'Documento'}
                </Text>
              </View>

              <TouchableOpacity
                onPress={fecharVisualizacao}
                style={{
                  padding: 7,
                  marginLeft: 10,
                }}
              >
                <Ionicons
                  name="close"
                  size={27}
                  color="#397F78"
                />
              </TouchableOpacity>
            </View>

            <View style={{ flex: 1 }}>
              {carregandoVisualizacao ? (
                <View
                  style={{
                    flex: 1,
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 24,
                  }}
                >
                  <ActivityIndicator
                    size="large"
                    color="#397F78"
                  />

                  <Text
                    style={{
                      fontSize: 13,
                      color: '#777777',
                      marginTop: 12,
                    }}
                  >
                    Abrindo documento...
                  </Text>
                </View>
              ) : erroVisualizacao ? (
                <View
                  style={{
                    flex: 1,
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 24,
                  }}
                >
                  <Ionicons
                    name="alert-circle-outline"
                    size={45}
                    color="#B42318"
                  />

                  <Text
                    style={{
                      fontSize: 14,
                      color: '#B42318',
                      textAlign: 'center',
                      marginTop: 12,
                    }}
                  >
                    {erroVisualizacao}
                  </Text>

                  <TouchableOpacity
                    onPress={fecharVisualizacao}
                    style={{
                      marginTop: 18,
                      paddingHorizontal: 20,
                      paddingVertical: 11,
                      borderRadius: 8,
                      backgroundColor: '#397F78',
                    }}
                  >
                    <Text
                      style={{
                        color: '#FFFFFF',
                        fontWeight: '600',
                      }}
                    >
                      Fechar
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : documentoVisualizado &&
                documentoEhPdf(documentoVisualizado) &&
                conteudoPdf ? (
                <WebView
                  originWhitelist={['*']}
                  source={{
                    html: gerarHtmlPdf(
                      conteudoPdf,
                      temaEscuro,
                      altoContraste
                    ),
                  }}
                  javaScriptEnabled
                  domStorageEnabled
                  onMessage={(event) => {
                    const mensagem = event.nativeEvent.data;

                    if (mensagem === 'pdf_carregado') {
                      setCarregandoVisualizacao(false);
                    }

                    if (mensagem === 'pdf_erro') {
                      setCarregandoVisualizacao(false);
                      setErroVisualizacao(
                        'Não foi possível exibir o conteúdo deste PDF.'
                      );
                    }
                  }}
                  style={{
                    flex: 1,
                    backgroundColor: obterFundoTela(
                      temaEscuro,
                      altoContraste
                    ),
                  }}
                />
              ) : documentoVisualizado?.imageDataUri ? (
                <ScrollView
                  contentContainerStyle={{
                    flexGrow: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                    padding: 12,
                    backgroundColor: obterFundoTela(
                      temaEscuro,
                      altoContraste
                    ),
                  }}
                >
                  <Image
                    source={{ uri: documentoVisualizado.imageDataUri }}
                    resizeMode="contain"
                    style={{
                      width: '100%',
                      height: 500,
                    }}
                    onLoadEnd={() => {
                      setCarregandoVisualizacao(false);
                    }}
                    onError={() => {
                      setCarregandoVisualizacao(false);

                      setErroVisualizacao(
                        'Não foi possível carregar esta imagem.'
                      );
                    }}
                  />
                </ScrollView>
              ) : null}
            </View>
          </View>
        </Modal>
      </>
    </ContextoAcessibilidade.Provider>
  );
}
import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Pressable,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
  Image,
  Modal,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { WebView } from 'react-native-webview';
import { encode } from 'base64-arraybuffer';
import { supabase } from '../supabase';
import { decode } from 'base64-arraybuffer';
import { obterUrlFoto } from '../utils/fotos';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import DocumentosPorCategoria, {
  CATEGORIAS_DOCUMENTOS,
  normalizarCategoria,
} from '../components/DocumentosPorCategoria';

// =========================================
// VISUALIZADOR DE PDF
// =========================================

function gerarHtmlPdf(pdfBase64) {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=3.0">
        <style>
          * {
            box-sizing: border-box;
          }

          body {
            margin: 0;
            padding: 12px;
            background: #E2E8F0;
            font-family: Arial, sans-serif;
          }

          #mensagem {
            text-align: center;
            color: #475569;
            padding: 25px;
            font-size: 14px;
          }

          #paginas {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 12px;
          }

          canvas {
            display: block;
            max-width: 100%;
            height: auto;
            background: white;
            box-shadow: 0 2px 8px rgba(0,0,0,0.12);
          }
        </style>
      </head>

      <body>
        <div id="mensagem">Carregando documento...</div>
        <div id="paginas"></div>

        <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>

        <script>
          async function carregarPDF() {
            try {
              if (!window.pdfjsLib) {
                throw new Error('Não foi possível carregar o visualizador de PDF.');
              }

              pdfjsLib.GlobalWorkerOptions.workerSrc =
                'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

              const base64 = '${pdfBase64}';
              const binario = atob(base64);
              const dados = new Uint8Array(binario.length);

              for (let i = 0; i < binario.length; i++) {
                dados[i] = binario.charCodeAt(i);
              }

              const documento = await pdfjsLib.getDocument({
                data: dados
              }).promise;

              const container = document.getElementById('paginas');
              const mensagem = document.getElementById('mensagem');

              mensagem.style.display = 'none';

              for (let numero = 1; numero <= documento.numPages; numero++) {
                const pagina = await documento.getPage(numero);

                const larguraDisponivel =
                  document.documentElement.clientWidth - 24;

                const viewportOriginal = pagina.getViewport({ scale: 1 });

                const escala = Math.min(
                  larguraDisponivel / viewportOriginal.width,
                  2
                );

                const viewport = pagina.getViewport({ scale: escala });
                const proporcao = Math.min(window.devicePixelRatio || 1, 2);

                const canvas = document.createElement('canvas');
                const contexto = canvas.getContext('2d');

                canvas.width = Math.floor(viewport.width * proporcao);
                canvas.height = Math.floor(viewport.height * proporcao);

                canvas.style.width = viewport.width + 'px';
                canvas.style.height = viewport.height + 'px';

                contexto.scale(proporcao, proporcao);

                container.appendChild(canvas);

                await pagina.render({
                  canvasContext: contexto,
                  viewport: viewport
                }).promise;
              }

              window.ReactNativeWebView.postMessage('pdf_carregado');

            } catch (erro) {
              document.getElementById('mensagem').innerText =
                'Não foi possível exibir este PDF.';

              window.ReactNativeWebView.postMessage(
                'erro_pdf:' + erro.message
              );
            }
          }

          carregarPDF();
        </script>
      </body>
    </html>
  `;
}

// =========================================
// AVATAR
// =========================================

function AvatarPerfil({ caminho, estilo, icone, tamanhoIcone, corIcone }) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    let ativo = true;

    obterUrlFoto(caminho).then((u) => {
      if (ativo) setUrl(u);
    });

    return () => {
      ativo = false;
    };
  }, [caminho]);

  if (!url) {
    return (
      <View style={estilo}>
        <Ionicons
          name={icone}
          size={tamanhoIcone}
          color={corIcone}
        />
      </View>
    );
  }

  return (
  <Image
    source={{ uri: url }}
    style={estilo}
    onLoad={() => {
      console.log('FOTO CARREGADA COM SUCESSO:', caminho);
    }}
    onError={(erro) => {
      console.log('ERRO AO RENDERIZAR FOTO:', {
        caminho,
        url,
        erro: erro.nativeEvent,
      });
    }}
  />
);
}

// =========================================
// CAMPO DE INFORMAÇÃO DA FICHA
// =========================================

function CampoDetalhe({ rotulo, valor }) {
  const valorExibido =
    valor !== null && valor !== undefined && String(valor).trim() !== ''
      ? String(valor)
      : 'Não informado';

  return (
    <View>
      <Text style={styles.detalheRotulo}>
        {rotulo}
      </Text>

      <Text style={styles.detalheValor}>
        {valorExibido}
      </Text>
    </View>
  );
}

// =========================================
// FUNÇÕES AUXILIARES
// =========================================

function gerarUuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(
    /[xy]/g,
    (caractere) => {
      const aleatorio = Math.random() * 16 | 0;

      const valor =
        caractere === 'x'
          ? aleatorio
          : (aleatorio & 0x3) | 0x8;

     return valor.toString(16);
    }
  );
}

function formatarTamanho(bytes) {
  if (!bytes) return 'Tamanho não informado';

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(0)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}


// =========================================
// ESTILOS
// =========================================

const styles = StyleSheet.create({
  rotuloCampoModal: {
    fontSize: 12,
    fontWeight: '700',
    color: '#244B43',
    marginTop: 12,
    marginBottom: 6,
  },
  listaCategoriasModal: {
    gap: 6,
  },
  categoriaOpcaoModal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  categoriaOpcaoModalAtiva: {
    borderColor: '#397F78',
    backgroundColor: '#EAF6F3',
  },
  textoCategoriaOpcaoModal: {
    fontSize: 13,
    color: '#475569',
    flex: 1,
  },
  textoCategoriaOpcaoModalAtiva: {
    color: '#244B43',
    fontWeight: '700',
  },
  campoObservacaoModal: {
    minHeight: 76,
  },
  erroFormularioModal: {
    fontSize: 12,
    color: '#DC2626',
    marginTop: 10,
  },
  documentoObservacao: {
    fontSize: 11,
    color: '#475569',
    fontStyle: 'italic',
    marginTop: 4,
  },
  container: {
    flex: 1,
    backgroundColor: '#F4F7F6',
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  botaoVoltar: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#E8F3F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cabecalhoTexto: {
    flex: 1,
  },
  titulo: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#244B43',
  },
  subtitulo: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 3,
  },
  resumo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 18,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  resumoIcone: {
    width: 48,
    height: 48,
    borderRadius: 13,
    backgroundColor: '#E8F3F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },
  resumoNumero: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#244B43',
  },
  resumoTexto: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  areaBusca: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 16,
    paddingHorizontal: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE5E2',
    height: 48,
  },
  inputBusca: {
    flex: 1,
    marginLeft: 9,
    fontSize: 14,
    color: '#244B43',
  },
  lista: {
    flex: 1,
    marginTop: 8,
  },
  listaConteudo: {
    padding: 16,
    paddingBottom: 30,
  },
  card: {
    backgroundColor: '#397F78',
    borderRadius: 20,
    padding: 22,
    marginBottom: 18,
    elevation: 3,
  },
  marcaCard: {
    marginBottom: 20,
  },
  marcaPlaneta: {
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 2,
    color: '#FFFFFF',
  },
  marcaReabilitar: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1.5,
    color: '#D1EAE3',
    marginTop: 2,
  },
  responsavelCabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarResponsavel: {
    width: 55,
    height: 55,
    borderRadius: 28,
    backgroundColor: '#EAF6F3',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    overflow: 'hidden',
  },
  responsavelInformacoes: {
    flex: 1,
  },
  labelResponsavel: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    color: '#D1EAE3',
    marginBottom: 5,
  },
  nomeResponsavel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  linhaInformacao: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 7,
  },
  textoInformacao: {
    fontSize: 13,
    color: '#FFFFFF',
    marginLeft: 9,
    flexShrink: 1,
  },
  divisor: {
    height: 1,
    backgroundColor: '#75B9A9',
    marginVertical: 16,
  },
  dependentesCabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  tituloDependentes: {
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.3,
    color: '#D1EAE3',
  },
  contadorDependentes: {
    backgroundColor: '#EAF6F3',
    borderRadius: 20,
    minWidth: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 9,
    paddingHorizontal: 7,
  },
  textoContador: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#397F78',
  },
  dependente: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1EAE3',
    borderRadius: 13,
    padding: 13,
    marginTop: 8,
  },
  avatarDependente: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#EAF6F3',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
    overflow: 'hidden',
  },
  dependenteInformacoes: {
    flex: 1,
  },
  nomeDependente: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#244B43',
  },
  dataDependente: {
    fontSize: 12,
    color: '#397F78',
    marginTop: 5,
  },
  badgeExcluido: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 7,
  },
  textoBadgeExcluido: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#B91C1C',
    marginLeft: 4,
  },
  semDependentes: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
  },
  textoSemDependentes: {
    fontSize: 12,
    color: '#FFFFFF',
    marginLeft: 7,
  },
  estado: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 25,
  },
  textoEstado: {
    color: '#64748B',
    marginTop: 12,
    fontSize: 14,
  },
  textoErro: {
    color: '#DC2626',
    textAlign: 'center',
    marginTop: 12,
    fontSize: 14,
  },
  botaoTentar: {
    backgroundColor: '#397F78',
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 9,
    marginTop: 16,
  },
  textoBotaoTentar: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  estadoVazio: {
    alignItems: 'center',
    padding: 35,
    marginTop: 30,
  },
  tituloVazio: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#334155',
    marginTop: 12,
  },
  textoVazio: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 19,
  },
  detalheConteudo: {
    padding: 16,
    paddingBottom: 30,
  },
  detalheCard: {
    backgroundColor: '#397F78',
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarDetalhe: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#EAF6F3',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 14,
  },
  detalheNome: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  detalheLegenda: {
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
    color: '#D1EAE3',
    marginTop: 7,
  },
  badgeExcluidoDetalhe: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#7F1D1D',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 8,
    marginTop: 12,
  },
  textoBadgeExcluidoDetalhe: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
    color: '#FECACA',
    marginLeft: 6,
  },
  detalheSecao: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  detalheTituloSecao: {
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
    color: '#397F78',
    marginBottom: 17,
  },
  detalheRotulo: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 5,
  },
  detalheValor: {
    fontSize: 15,
    fontWeight: '600',
    color: '#244B43',
  },
  detalheDivisor: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 15,
  },
  responsavelDetalhe: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarResponsavelDetalhe: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EAF6F3',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginRight: 12,
  },
  detalheContato: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 5,
  },
  historicoEstado: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  historicoMensagem: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 10,
  },
  historicoErro: {
    fontSize: 13,
    color: '#DC2626',
    textAlign: 'center',
    marginTop: 10,
  },
  agendamentoCard: {
    backgroundColor: '#F4F7F6',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  agendamentoCabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 12,
    gap: 8,
  },
  agendamentoData: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#244B43',
  },
  agendamentoStatus: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#397F78',
    backgroundColor: '#D1EAE3',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 20,
  },
  agendamentoLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 7,
  },
  agendamentoTexto: {
    fontSize: 13,
    color: '#475569',
    marginLeft: 8,
    flexShrink: 1,
  },
  agendamentoComplemento: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 9,
  },
  agendamentoRecusa: {
    fontSize: 12,
    color: '#DC2626',
    marginTop: 9,
  },

  // DOCUMENTOS

  documentosCabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  documentosContador: {
    backgroundColor: '#D1EAE3',
    borderRadius: 20,
    minWidth: 23,
    height: 23,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 9,
    paddingHorizontal: 6,
  },
  documentosContadorTexto: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#397F78',
  },
  documentosDescricao: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 15,
  },
  botaoEnviarDocumento: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#397F78',
    borderRadius: 10,
    paddingVertical: 13,
    paddingHorizontal: 15,
    marginBottom: 15,
  },
  botaoDocumentoDesabilitado: {
    opacity: 0.65,
  },
  textoBotaoEnviar: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
    marginLeft: 9,
  },
  documentosErro: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: 9,
    padding: 11,
    marginBottom: 12,
  },
  documentosErroTexto: {
    flex: 1,
    fontSize: 12,
    color: '#DC2626',
    marginLeft: 8,
  },
  documentosEstado: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  documentosMensagem: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 9,
  },
  documentoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F4F7F6',
    borderRadius: 11,
    padding: 11,
    marginTop: 9,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  documentoIcone: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: '#D1EAE3',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  documentoInformacoes: {
    flex: 1,
  },
  documentoNome: {
    fontSize: 13,
    fontWeight: '600',
    color: '#244B43',
  },
  documentoDetalhes: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 5,
  },
  botaoAbrirDocumento: {
    width: 38,
    height: 38,
    borderRadius: 9,
    backgroundColor: '#D1EAE3',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },

  // VISUALIZADOR DE DOCUMENTOS

  modalVisualizador: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  modalCabecalho: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#244B43',
  },
  modalTituloArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  modalTitulo: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 10,
  },
  modalBotaoFechar: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#397F78',
  },
  modalConteudo: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    alignItems: 'stretch',
    justifyContent: 'center',
  },
  visualizadorImagem: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#0F172A',
  },
  visualizadorPdf: {
    flex: 1,
    backgroundColor: '#E2E8F0',
  },
  visualizacaoEstado: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 25,
  },
  visualizacaoMensagem: {
    color: '#64748B',
    fontSize: 14,
    marginTop: 13,
  },
  visualizacaoErro: {
    color: '#DC2626',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 21,
  },
  botaoFecharErro: {
    backgroundColor: '#397F78',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 9,
    marginTop: 20,
  },
  textoBotaoFecharErro: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  documentoAcoes: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
    gap: 7,
  },
  botaoExcluirDocumento: {
    width: 38,
    height: 38,
    borderRadius: 9,
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalFundoNome: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },

  modalNome: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
  },

  tituloNomeModal: {
    fontSize: 16,
    fontWeight: '700',
    color: '#244B43',
  },

  descricaoNomeModal: {
    fontSize: 12,
    color: '#71847E',
    lineHeight: 18,
    marginTop: 6,
    marginBottom: 12,
  },

descricaoNomeModal: {
  fontSize: 12,
  color: '#71847E',
  lineHeight: 18,
  marginTop: 6,
  marginBottom: 12,
},

campoNomeModal: {
  borderWidth: 1,
  borderColor: '#DCE7E2',
  borderRadius: 10,
  paddingHorizontal: 12,
  paddingVertical: 10,
  fontSize: 14,
  color: '#333333',
},

botoesNomeModal: {
  flexDirection: 'row',
  justifyContent: 'flex-end',
  gap: 10,
  marginTop: 16,
},

botaoCancelarNome: {
  paddingVertical: 10,
  paddingHorizontal: 16,
  borderRadius: 9,
  borderWidth: 1,
  borderColor: '#DCE7E2',
},

textoCancelarNome: {
  fontSize: 14,
  fontWeight: '600',
  color: '#64748B',
},

botaoSalvarNome: {
  paddingVertical: 10,
  paddingHorizontal: 18,
  borderRadius: 9,
  backgroundColor: '#397F78',
},

textoSalvarNome: {
  fontSize: 14,
  fontWeight: '700',
  color: '#FFFFFF',
},

});

// =========================================
// COMPONENTE PRINCIPAL
// =========================================

export default function ResponsaveisAdmin({ onVoltar }) {
  const [registros, setRegistros] = useState([]);
  const [busca, setBusca] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState('');
  const [responsavelExpandido, setResponsavelExpandido] = useState(false);

  const [dependenteSelecionado, setDependenteSelecionado] = useState(null);

  const [agendamentos, setAgendamentos] = useState([]);
  const [carregandoAgendamentos, setCarregandoAgendamentos] = useState(false);
  const [erroAgendamentos, setErroAgendamentos] = useState('');

  const [documentos, setDocumentos] = useState([]);
  const [carregandoDocumentos, setCarregandoDocumentos] = useState(false);
  const [enviandoDocumento, setEnviandoDocumento] = useState(false);
  const [erroDocumentos, setErroDocumentos] = useState('');
  const [modalNomeVisivel, setModalNomeVisivel] = useState(false);
  const [nomeDocumento, setNomeDocumento] = useState('');
  const [fotoPendente, setFotoPendente] = useState(null);
  const [categoriaDocumento, setCategoriaDocumento] = useState('');
  const [observacaoDocumento, setObservacaoDocumento] = useState('');
  const [erroFormularioDocumento, setErroFormularioDocumento] = useState('');

  // =========================================
  // ESTADOS DA VISUALIZAÇÃO DE DOCUMENTOS
  // =========================================

  const [documentoVisualizado, setDocumentoVisualizado] = useState(null);
  const [carregandoVisualizacao, setCarregandoVisualizacao] = useState(false);
  const [erroVisualizacao, setErroVisualizacao] = useState('');
  const [conteudoPdf, setConteudoPdf] = useState(null);

  const fecharVisualizacao = () => {
    setDocumentoVisualizado(null);
    setCarregandoVisualizacao(false);
    setErroVisualizacao('');
    setConteudoPdf(null);
  };

  // =========================================
  // CARREGAR RESPONSÁVEIS
  // =========================================

  const carregarResponsaveis = async (atualizacao = false) => {
    if (atualizacao) {
      setAtualizando(true);
    } else {
      setCarregando(true);
    }

    setErro('');

    const { data, error } = await supabase.rpc(
      'listar_responsaveis_admin'
    );

    if (error) {
      console.error('Erro ao carregar responsáveis:', error);
      setErro('Não foi possível carregar os responsáveis. Tente novamente.');
      setRegistros([]);
    } else {
      setRegistros(data || []);
    }

    setCarregando(false);
    setAtualizando(false);
  };

  // =========================================
  // CARREGAR AGENDAMENTOS DO DEPENDENTE
  // =========================================

  const carregarAgendamentosDependente = async (pacienteId) => {
    setCarregandoAgendamentos(true);
    setErroAgendamentos('');
    setAgendamentos([]);

    const { data, error } = await supabase.rpc(
      'listar_agendamentos_dependente_admin',
      {
        p_paciente_id: pacienteId,
      }
    );

    if (error) {
      console.error('Erro ao carregar agendamentos:', error);
      setErroAgendamentos('Não foi possível carregar o histórico.');
    } else {
      setAgendamentos(data || []);
    }

    setCarregandoAgendamentos(false);
  };

  // =========================================
  // CARREGAR DOCUMENTOS DO DEPENDENTE
  // =========================================

  const carregarDocumentosDependente = async (pacienteId) => {
    setCarregandoDocumentos(true);
    setErroDocumentos('');
    setDocumentos([]);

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

    if (error) {
      console.error('Erro ao carregar documentos:', error);
      setErroDocumentos('Não foi possível carregar os documentos.');
    } else {
      setDocumentos(data || []);
    }

    setCarregandoDocumentos(false);
  };

  // =========================================
  // SELECIONAR E ENVIAR DOCUMENTO
  // =========================================

  const abrirFormularioDocumento = (pendente) => {
    const nomeSemExtensao = pendente.ehFoto
      ? ''
      : (pendente.nome || '').replace(/\.[^.]+$/, '');

    setFotoPendente(pendente);
    setNomeDocumento(nomeSemExtensao);
    setCategoriaDocumento('');
    setObservacaoDocumento('');
    setErroFormularioDocumento('');
    setModalNomeVisivel(true);
  };

  const selecionarEEnviarDocumento = async (pacienteId) => {
    try {
      setErroDocumentos('');

      const resultado = await DocumentPicker.getDocumentAsync({
        type: [
          'application/pdf',
          'image/jpeg',
          'image/png',
        ],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (resultado.canceled) return;

      const arquivo = resultado.assets?.[0];

      if (!arquivo) {
        setErroDocumentos('Não foi possível selecionar o arquivo.');
        return;
      }

      const nomeArquivo = arquivo.name || 'documento';

      const extensao = nomeArquivo
        .split('.')
        .pop()
        .toLowerCase();

      const tiposPermitidos = {
        pdf: 'application/pdf',
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        png: 'image/png',
      };

      const mimeType = tiposPermitidos[extensao];

      if (!mimeType) {
        setErroDocumentos(
          'Formato não permitido. Utilize PDF, JPG, JPEG ou PNG.'
        );
        return;
      }

      const limiteArquivo = 20 * 1024 * 1024;

      if (arquivo.size && arquivo.size > limiteArquivo) {
        setErroDocumentos('O arquivo ultrapassa o limite de 20 MB.');
        return;
      }

      // Abre o formulário antes de enviar.
      abrirFormularioDocumento({
        uri: arquivo.uri,
        nome: nomeArquivo,
        mimeType,
        pacienteId,
        tamanho: arquivo.size,
        ehFoto: false,
      });
    } catch (error) {
      console.error('Erro ao selecionar documento:', error);

      setErroDocumentos(
        error.message || 'Não foi possível enviar o documento.'
      );
    }
  };

  // =========================================
  // ENVIAR ARQUIVO PARA O STORAGE
  // =========================================

  const enviarArquivoDoDocumento = async ({
    uri,
    nome,
    mimeType,
    pacienteId,
    tamanho,
    categoria,
    observacao,
    ehFoto,
  }) => {
    setErroDocumentos('');
    setEnviandoDocumento(true);

    try {
      const limiteArquivo = 20 * 1024 * 1024;

      if (tamanho && tamanho > limiteArquivo) {
        throw new Error('O arquivo ultrapassa o limite de 20 MB.');
      }

      const usuarioResultado = await supabase.auth.getUser();

      if (usuarioResultado.error || !usuarioResultado.data.user) {
        throw new Error('Não foi possível identificar o administrador.');
      }

      const usuarioId = usuarioResultado.data.user.id;

      let arquivoBuffer = null;

      // PRIMEIRA TENTATIVA: leitura com fetch (galeria e documentos)
      try {
        const respostaArquivo = await fetch(uri);

        if (respostaArquivo.ok) {
          arquivoBuffer = await respostaArquivo.arrayBuffer();
        }
      } catch (error) {
        // Mantém a tentativa alternativa de leitura.
      }

      // SEGUNDA TENTATIVA: leitura com FileSystem (câmera)
      if (!arquivoBuffer || arquivoBuffer.byteLength === 0) {
        try {
          const arquivoBase64 = await FileSystem.readAsStringAsync(uri, {
            encoding: FileSystem.EncodingType.Base64,
          });

          if (arquivoBase64) {
            arquivoBuffer = decode(arquivoBase64);
          }
        } catch (error) {
          // Mantém o tratamento de falha após as tentativas de leitura.
        }
      }

      if (!arquivoBuffer || arquivoBuffer.byteLength === 0) {
        throw new Error('Não foi possível ler o arquivo selecionado.');
      }

      if (arquivoBuffer.byteLength > limiteArquivo) {
        throw new Error('O arquivo ultrapassa o limite de 20 MB.');
      }

      const grupoId = gerarUuid();

      const nomeSeguro = nome.replace(/[^a-zA-Z0-9._-]/g, '_');

      const caminhoArquivo =
        `${pacienteId}/${grupoId}/${Date.now()}-${nomeSeguro}`;

      const { error: erroUpload } = await supabase.storage
        .from('documentos-dependentes')
        .upload(caminhoArquivo, arquivoBuffer, {
          contentType: mimeType,
          upsert: false,
        });

      if (erroUpload) throw erroUpload;

      const { error: erroCadastro } = await supabase
        .from('documentos_dependentes')
        .insert({
          grupo_id: grupoId,
          paciente_id: pacienteId,
          nome_arquivo: nome,
          caminho_arquivo: caminhoArquivo,
          mime_type: mimeType,
          tamanho_bytes: arquivoBuffer.byteLength,
          versao: 1,
          atual: true,
          enviado_por: usuarioId,
          categoria: normalizarCategoria(categoria),
          observacao: observacao ? observacao.trim() : null,
        });

      if (erroCadastro) {
        console.error('Erro ao registrar documento no banco:', erroCadastro);

        throw new Error(
          'O arquivo foi enviado, mas não foi possível registrar seus dados.'
        );
      }

      await carregarDocumentosDependente(pacienteId);
    } catch (error) {
      console.error('Erro ao enviar arquivo:', error);

      setErroDocumentos(
        error.message || 'Não foi possível enviar o arquivo.'
      );
    } finally {
      setEnviandoDocumento(false);
    }
  };

  // =========================================
  // TIRAR FOTO E ENVIAR COMO DOCUMENTO
  // =========================================

  const tirarFotoEEnviarDocumento = async (pacienteId) => {
    try {
      setErroDocumentos('');

      const permissao = await ImagePicker.requestCameraPermissionsAsync();

      if (!permissao.granted) {
        setErroDocumentos(
          'O acesso à câmera não foi autorizado. Autorize nas configurações do aparelho.'
        );
        return;
      }

      const resultado = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.8,
      });

      if (resultado.canceled) return;

      const foto = resultado.assets?.[0];

      if (!foto?.uri) {
        setErroDocumentos('Não foi possível capturar a foto.');
        return;
      }

      // Guarda a foto e abre a janela para nomear.
      abrirFormularioDocumento({
        uri: foto.uri,
        nome: null,
        mimeType: 'image/jpeg',
        pacienteId,
        tamanho: foto.fileSize,
        ehFoto: true,
      });

    } catch (error) {
      console.error('Erro ao tirar foto:', error);
      setErroDocumentos('Não foi possível enviar a foto.');
    }
  };

  // =========================================
  // CONFIRMAR O NOME DA FOTO
  // =========================================

  const confirmarNomeDocumento = async () => {
    const nomeDigitado = nomeDocumento.trim();

    if (!fotoPendente) return;

    if (!nomeDigitado) {
      setErroFormularioDocumento('Informe o nome do documento.');
      return;
    }

    if (!CATEGORIAS_DOCUMENTOS.includes(categoriaDocumento)) {
      setErroFormularioDocumento('Selecione uma categoria.');
      return;
    }

    const pendente = fotoPendente;
    const categoriaEscolhida = categoriaDocumento;
    const observacaoEscolhida = observacaoDocumento.trim();

    // Mantém a extensão original do arquivo.
    const extensaoOriginal = pendente.ehFoto
      ? 'jpg'
      : ((pendente.nome || '').split('.').pop() || '').toLowerCase();

    const nomeFinal = `${nomeDigitado}.${extensaoOriginal}`;

    setModalNomeVisivel(false);
    setFotoPendente(null);
    setErroFormularioDocumento('');

    await enviarArquivoDoDocumento({
      uri: pendente.uri,
      nome: nomeFinal,
      mimeType: pendente.mimeType,
      pacienteId: pendente.pacienteId,
      tamanho: pendente.tamanho,
      categoria: categoriaEscolhida,
      observacao: observacaoEscolhida,
      ehFoto: pendente.ehFoto,
    });
  };

  // =========================================
  // EXCLUIR DOCUMENTO
  // =========================================

  const excluirDocumento = (documento, pacienteId) => {
    Alert.alert(
      'Excluir documento',
      `Deseja realmente excluir "${documento.nome_arquivo}"?`,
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
              setErroDocumentos('');

              const { data, error } = await supabase
                .from('documentos_dependentes')
                .update({
                  excluido_em: new Date().toISOString(),
                  atual: false,
                })
                .eq('id', documento.id)
                .eq('paciente_id', pacienteId)
                .is('excluido_em', null)
                .select('id')
                .maybeSingle();

              if (error) throw error;

              if (!data) {
                throw new Error(
                  'O documento não foi encontrado ou já foi excluído.'
                );
              }

              setDocumentos((anteriores) =>
                anteriores.filter((item) => item.id !== documento.id)
              );
            } catch (error) {
              console.error('Erro ao excluir documento:', error);

              setErroDocumentos(
                error.message || 'Não foi possível excluir o documento.'
              );
            }
          },
        },
      ]
    );
  };

  // =========================================
  // ABRIR DOCUMENTO DENTRO DO APLICATIVO
  // =========================================

  const abrirDocumento = async (documento) => {
    try {
      setErroVisualizacao('');
      setConteudoPdf(null);
      setCarregandoVisualizacao(true);
      setDocumentoVisualizado(documento);

      const { data, error } = await supabase.storage
        .from('documentos-dependentes')
        .createSignedUrl(documento.caminho_arquivo, 300);

      if (error) throw error;

      if (!data?.signedUrl) {
        throw new Error('Não foi possível gerar o acesso ao documento.');
      }

      const documentoEhPdf =
        documento.mime_type === 'application/pdf' ||
        documento.nome_arquivo?.toLowerCase().endsWith('.pdf');

      if (documentoEhPdf) {
        const resposta = await fetch(data.signedUrl);

        if (!resposta.ok) {
          throw new Error('Não foi possível baixar o PDF.');
        }

        const arquivoBuffer = await resposta.arrayBuffer();
        const arquivoBase64 = encode(arquivoBuffer);

        setConteudoPdf(arquivoBase64);
      } else {
        setDocumentoVisualizado({
          ...documento,
          signedUrl: data.signedUrl,
        });

        setCarregandoVisualizacao(false);
      }
    } catch (error) {
      console.error('Erro ao abrir documento:', error);

      setErroVisualizacao(
        'Não foi possível abrir o documento. Tente novamente.'
      );

      setCarregandoVisualizacao(false);
    }
  };

  // =========================================
  // CARREGAMENTO INICIAL
  // =========================================

  useEffect(() => {
    carregarResponsaveis();
  }, []);

  // =========================================
  // AGRUPAR RESPONSÁVEIS E DEPENDENTES
  // =========================================

  const responsaveisAgrupados = useMemo(() => {
    const agrupados = new Map();

    registros.forEach((item) => {
      if (!agrupados.has(item.responsavel_id)) {
        agrupados.set(item.responsavel_id, {
          id: item.responsavel_id,
          nome: item.responsavel_nome,
          email: item.responsavel_email,
          telefone: item.responsavel_telefone,
          foto: item.responsavel_foto,

          // Dados adicionais do responsável
          nascimento: item.responsavel_data_nascimento,
          rg: item.responsavel_rg,
          endereco: item.responsavel_endereco_completo,
          telefoneSecundario: item.responsavel_telefone_secundario,
          contatoEmergenciaNome: item.responsavel_contato_emergencia_nome,
          contatoEmergenciaTelefone: item.responsavel_contato_emergencia_telefone,
          preferenciaContato: item.responsavel_preferencia_contato,
          observacoesAdministrativas: item.responsavel_observacoes_administrativas,

          dependentes: [],
        });
      }

      if (item.paciente_id) {
        agrupados.get(item.responsavel_id).dependentes.push({
          id: item.paciente_id,
          nome: item.paciente_nome,
          nascimento: item.paciente_data_nascimento,
          foto: item.paciente_foto,
          criadoEm: item.paciente_criado_em,
          excluidoEm: item.paciente_excluido_em,

          // Dados adicionais do dependente
          cpf: item.paciente_cpf,
          sexo: item.paciente_sexo,
          enderecoProprio: item.paciente_endereco_proprio,
          diagnosticos: item.paciente_diagnosticos_condicoes_saude,
          alergias: item.paciente_alergias,
          medicamentos: item.paciente_medicamentos_em_uso,
          restricoes: item.paciente_restricoes_cuidados_especiais,
        });
      }
    });

    return Array.from(agrupados.values());
  }, [registros]);

  // =========================================
  // FILTRAR RESPONSÁVEIS
  // =========================================

  const responsaveisFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();

    if (!termo) return responsaveisAgrupados;

    return responsaveisAgrupados.filter((responsavel) => {
      const dadosResponsavel = [
        responsavel.nome,
        responsavel.email,
        responsavel.telefone,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const encontrouResponsavel = dadosResponsavel.includes(termo);

      const encontrouDependente = responsavel.dependentes.some(
        (dependente) =>
          (dependente.nome || '').toLowerCase().includes(termo)
      );

      return encontrouResponsavel || encontrouDependente;
    });
  }, [responsaveisAgrupados, busca]);

  // =========================================
  // FORMATAR DATA
  // =========================================

  const formatarData = (data) => {
    if (!data) return 'Não informado';

    const partes = data.split('-');

    if (partes.length !== 3) return data;

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  };

  // =========================================
  // FORMATAR STATUS
  // =========================================

  const formatarStatus = (status) => {
    const statusMap = {
      aguardando_confirmacao: 'Aguardando confirmação',
      confirmado: 'Confirmado',
      recusado: 'Recusado',
      realizado: 'Realizado',
    };

    return statusMap[status] || status || 'Não informado';
  };

  // =========================================
  // CARD DO RESPONSÁVEL
  // =========================================

const formatarTelefone = (telefone) => {
  if (!telefone) return 'Telefone não informado';

  let numeros = String(telefone).replace(/\D/g, '');

  // Remove o código do país, caso exista
  if (numeros.length === 13 && numeros.startsWith('55')) {
    numeros = numeros.slice(2);
  }

  // Celular com DDD
  if (numeros.length === 11) {
    return numeros.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
  }

  // Fixo com DDD
  if (numeros.length === 10) {
    return numeros.replace(/^(\d{2})(\d{4})(\d{4})$/, '($1) $2-$3');
  }

  return telefone;
};

  const renderResponsavel = (responsavel) => {

  console.log('TELEFONE RESPONSÁVEL:', responsavel.telefone);
  console.log('TELEFONE FORMATADO:', formatarTelefone(responsavel.telefone));

  return (
      <View key={responsavel.id} style={styles.card}>
        <View style={styles.marcaCard}>
          <Text style={styles.marcaPlaneta}>PLANETA</Text>
          <Text style={styles.marcaReabilitar}>REABILITAR SAÚDE</Text>
        </View>

        <View style={styles.responsavelCabecalho}>
          <AvatarPerfil
            caminho={responsavel.foto}
            estilo={styles.avatarResponsavel}
            icone="person"
            tamanhoIcone={27}
            corIcone="#397F78"
          />

          <View style={styles.responsavelInformacoes}>
            <Text style={styles.labelResponsavel}>RESPONSÁVEL</Text>

            <Text style={styles.nomeResponsavel}>
              {responsavel.nome || 'Nome não informado'}
            </Text>
          </View>
        </View>

        <View style={styles.divisor} />

        <View style={styles.linhaInformacao}>
          <Ionicons name="mail-outline" size={17} color="#D1EAE3" />
          <Text style={styles.textoInformacao}>
            {responsavel.email || 'E-mail não informado'}
          </Text>
        </View>

        <View style={styles.linhaInformacao}>
          <Ionicons name="call-outline" size={17} color="#D1EAE3" />
          <Text style={styles.textoInformacao}>
            {formatarTelefone(responsavel.telefone)}
          </Text>
        </View>

        <View style={styles.divisor} />

        <View style={styles.dependentesCabecalho}>
          <Text style={styles.tituloDependentes}>
            DEPENDENTES
          </Text>

          <View style={styles.contadorDependentes}>
            <Text style={styles.textoContador}>
              {responsavel.dependentes.length}
            </Text>
          </View>
        </View>

        {responsavel.dependentes.length > 0 ? (
          responsavel.dependentes.map((dependente) => (
            <Pressable
              key={dependente.id}
              style={styles.dependente}
              onPress={() => {
                setResponsavelExpandido(false);

                setDependenteSelecionado({
                  ...dependente,
                  responsavel: {
                    nome: responsavel.nome,
                    email: responsavel.email,
                    telefone: responsavel.telefone,
                    foto: responsavel.foto,

                    nascimento: responsavel.nascimento,
                    rg: responsavel.rg,
                    endereco: responsavel.endereco,
                    telefoneSecundario: responsavel.telefoneSecundario,
                    contatoEmergenciaNome: responsavel.contatoEmergenciaNome,
                    contatoEmergenciaTelefone: responsavel.contatoEmergenciaTelefone,
                    preferenciaContato: responsavel.preferenciaContato,
                    observacoesAdministrativas: responsavel.observacoesAdministrativas,
                  },
                });

                carregarAgendamentosDependente(dependente.id);
                carregarDocumentosDependente(dependente.id);
              }}
            >
              <AvatarPerfil
                caminho={dependente.foto}
                estilo={styles.avatarDependente}
                icone="person-outline"
                tamanhoIcone={22}
                corIcone="#397F78"
              />

              <View style={styles.dependenteInformacoes}>
                <Text style={styles.nomeDependente}>
                  {dependente.nome || 'Nome não informado'}
                </Text>

                <Text style={styles.dataDependente}>
                  Nascimento: {formatarData(dependente.nascimento)}
                </Text>

                {dependente.excluidoEm ? (
                  <View style={styles.badgeExcluido}>
                    <Ionicons
                      name="alert-circle-outline"
                      size={13}
                      color="#B91C1C"
                    />
                    <Text style={styles.textoBadgeExcluido}>
                      Cadastro excluído
                    </Text>
                  </View>
                ) : null}
              </View>
            </Pressable>
          ))
        ) : (
          <View style={styles.semDependentes}>
            <Ionicons
              name="information-circle-outline"
              size={18}
              color="#D1EAE3"
            />
            <Text style={styles.textoSemDependentes}>
              Nenhum dependente cadastrado.
            </Text>
          </View>
        )}
      </View>
    );
  };

  // =========================================
  // FICHA DO DEPENDENTE
  // =========================================

  if (dependenteSelecionado) {
    const dependente = dependenteSelecionado;
    const responsavel = dependente.responsavel;

    return (
      <View style={styles.container}>
        <View style={styles.cabecalho}>
          <Pressable
            style={styles.botaoVoltar}
            onPress={() => {
              setResponsavelExpandido(false);
              setDependenteSelecionado(null);
            }}
          >
            <Ionicons name="arrow-back" size={23} color="#244B43" />
          </Pressable>

          <View style={styles.cabecalhoTexto}>
            <Text style={styles.titulo}>Ficha do dependente</Text>
            <Text style={styles.subtitulo}>
              Informações cadastrais
            </Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.detalheConteudo}>
          {/* DADOS PRINCIPAIS */}

          <View style={styles.detalheCard}>
            <AvatarPerfil
              caminho={dependente.foto}
              estilo={styles.avatarDetalhe}
              icone="person"
              tamanhoIcone={42}
              corIcone="#397F78"
            />

            <Text style={styles.detalheNome}>
              {dependente.nome || 'Nome não informado'}
            </Text>

            <Text style={styles.detalheLegenda}>
              DEPENDENTE
            </Text>

            {dependente.excluidoEm ? (
              <View style={styles.badgeExcluidoDetalhe}>
                <Ionicons
                  name="alert-circle-outline"
                  size={16}
                  color="#FECACA"
                />
                <Text style={styles.textoBadgeExcluidoDetalhe}>
                  CADASTRO EXCLUÍDO
                </Text>
              </View>
            ) : null}
          </View>

          {/* DADOS PESSOAIS */}

          <View style={styles.detalheSecao}>
            <Text style={styles.detalheTituloSecao}>
              DADOS PESSOAIS
            </Text>

            <CampoDetalhe rotulo="Nome completo" valor={dependente.nome} />

            <View style={styles.detalheDivisor} />

            <CampoDetalhe
              rotulo="Data de nascimento"
              valor={formatarData(dependente.nascimento)}
            />

            <View style={styles.detalheDivisor} />

            <CampoDetalhe rotulo="CPF" valor={dependente.cpf} />

            <View style={styles.detalheDivisor} />

            <CampoDetalhe rotulo="Sexo" valor={dependente.sexo} />

            <View style={styles.detalheDivisor} />

            <CampoDetalhe
              rotulo="Endereço próprio"
              valor={dependente.enderecoProprio}
            />

            <View style={styles.detalheDivisor} />

            <CampoDetalhe
              rotulo="Data de cadastro"
              valor={
                dependente.criadoEm
                  ? formatarData(dependente.criadoEm.slice(0, 10))
                  : null
              }
            />
          </View>

          {/* INFORMAÇÕES DE SAÚDE */}

          <View style={styles.detalheSecao}>
            <Text style={styles.detalheTituloSecao}>
              INFORMAÇÕES DE SAÚDE E CUIDADOS
            </Text>

            <CampoDetalhe
              rotulo="Diagnósticos e condições de saúde"
              valor={dependente.diagnosticos}
            />

            <View style={styles.detalheDivisor} />

            <CampoDetalhe
              rotulo="Alergias"
              valor={dependente.alergias}
            />

            <View style={styles.detalheDivisor} />

            <CampoDetalhe
              rotulo="Medicamentos em uso"
              valor={dependente.medicamentos}
            />

            <View style={styles.detalheDivisor} />

            <CampoDetalhe
              rotulo="Restrições e cuidados especiais"
              valor={dependente.restricoes}
            />
          </View>

          {/* RESPONSÁVEL VINCULADO EXPANSÍVEL */}

          <View style={styles.detalheSecao}>
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
              onPress={() =>
                setResponsavelExpandido((anterior) => !anterior)
              }
              activeOpacity={0.7}
            >
              <Text style={styles.detalheTituloSecao}>
                RESPONSÁVEL VINCULADO
              </Text>

              <Ionicons
                name={responsavelExpandido ? 'chevron-up' : 'chevron-down'}
                size={22}
                color="#397F78"
              />
            </TouchableOpacity>

            {responsavelExpandido && (
              <View style={{ marginTop: 18 }}>
                <View style={styles.responsavelDetalhe}>
                  <AvatarPerfil
                    caminho={responsavel.foto}
                    estilo={styles.avatarResponsavelDetalhe}
                    icone="person"
                    tamanhoIcone={22}
                    corIcone="#397F78"
                  />

                  <View style={{ flex: 1 }}>
                    <Text style={styles.detalheValor}>
                      {responsavel.nome || 'Nome não informado'}
                    </Text>
                    <Text style={styles.detalheContato}>
                      {responsavel.email || 'E-mail não informado'}
                    </Text>
                  </View>
                </View>

                <View style={styles.detalheDivisor} />

                <CampoDetalhe
  rotulo="Telefone principal"
  valor={formatarTelefone(responsavel.telefone)}
/>
                <View style={styles.detalheDivisor} />

                <CampoDetalhe
  rotulo="Telefone secundário"
  valor={formatarTelefone(responsavel.telefoneSecundario)}
/>
                <View style={styles.detalheDivisor} />

                <CampoDetalhe rotulo="Data de nascimento" valor={formatarData(responsavel.nascimento)} />
                <View style={styles.detalheDivisor} />

                <CampoDetalhe rotulo="RG" valor={responsavel.rg} />
                <View style={styles.detalheDivisor} />

                <CampoDetalhe rotulo="Endereço completo" valor={responsavel.endereco} />
                <View style={styles.detalheDivisor} />

                <Text style={styles.detalheTituloSecao}>
                  CONTATO DE EMERGÊNCIA
                </Text>

                <CampoDetalhe rotulo="Nome do contato" valor={responsavel.contatoEmergenciaNome} />
                <View style={styles.detalheDivisor} />

                <CampoDetalhe
  rotulo="Telefone de emergência"
  valor={formatarTelefone(responsavel.contatoEmergenciaTelefone)}
/>
                <View style={styles.detalheDivisor} />

                <CampoDetalhe rotulo="Preferência de contato" valor={responsavel.preferenciaContato} />
                <View style={styles.detalheDivisor} />

                <CampoDetalhe rotulo="Observações administrativas" valor={responsavel.observacoesAdministrativas} />
              </View>
            )}
          </View>

          {/* HISTÓRICO DE AGENDAMENTOS */}

          <View style={styles.detalheSecao}>
            <Text style={styles.detalheTituloSecao}>
              HISTÓRICO DE AGENDAMENTOS
            </Text>

            {carregandoAgendamentos ? (
              <View style={styles.historicoEstado}>
                <ActivityIndicator size="small" color="#397F78" />
                <Text style={styles.historicoMensagem}>
                  Carregando histórico...
                </Text>
              </View>
            ) : erroAgendamentos ? (
              <View style={styles.historicoEstado}>
                <Ionicons
                  name="alert-circle-outline"
                  size={24}
                  color="#DC2626"
                />
                <Text style={styles.historicoErro}>
                  {erroAgendamentos}
                </Text>
                <Pressable
                  style={styles.botaoTentar}
                  onPress={() =>
                    carregarAgendamentosDependente(dependente.id)
                  }
                >
                  <Text style={styles.textoBotaoTentar}>
                    Tentar novamente
                  </Text>
                </Pressable>
              </View>
            ) : agendamentos.length > 0 ? (
              agendamentos.map((item) => (
                <View
                  key={item.agendamento_id}
                  style={styles.agendamentoCard}
                >
                  <View style={styles.agendamentoCabecalho}>
                    <Text style={styles.agendamentoData}>
                      {formatarData(item.data)}
                    </Text>

                    <Text style={styles.agendamentoStatus}>
                      {formatarStatus(item.status)}
                    </Text>
                  </View>

                  <View style={styles.agendamentoLinha}>
                    <Ionicons
                      name="time-outline"
                      size={17}
                      color="#397F78"
                    />
                    <Text style={styles.agendamentoTexto}>
                      {item.hora_inicio?.slice(0, 5) || '--:--'}
                      {' às '}
                      {item.hora_fim?.slice(0, 5) || '--:--'}
                    </Text>
                  </View>

                  <View style={styles.agendamentoLinha}>
                    <Ionicons
                      name="location-outline"
                      size={17}
                      color="#397F78"
                    />
                    <Text style={styles.agendamentoTexto}>
                      {item.local_atendimento || 'Local não informado'}
                    </Text>
                  </View>

                  {item.endereco ? (
                    <Text style={styles.agendamentoComplemento}>
                      Endereço: {item.endereco}
                    </Text>
                  ) : null}

                  {item.motivo_recusa ? (
                    <Text style={styles.agendamentoRecusa}>
                      Motivo da recusa: {item.motivo_recusa}
                    </Text>
                  ) : null}
                </View>
              ))
            ) : (
              <View style={styles.historicoEstado}>
                <Ionicons
                  name="calendar-outline"
                  size={30}
                  color="#94A3B8"
                />
                <Text style={styles.historicoMensagem}>
                  Nenhum agendamento encontrado para este dependente.
                </Text>
              </View>
            )}
          </View>

          {/* DOCUMENTOS */}

          <View style={styles.detalheSecao}>
            <View style={styles.documentosCabecalho}>
              <Text style={styles.detalheTituloSecao}>
                DOCUMENTOS
              </Text>

              <View style={styles.documentosContador}>
                <Text style={styles.documentosContadorTexto}>
                  {documentos.length}
                </Text>
              </View>
            </View>

            <Text style={styles.documentosDescricao}>
              Arquivos cadastrados para este dependente.
            </Text>

            <Pressable
              style={[
                styles.botaoEnviarDocumento,
                enviandoDocumento && styles.botaoDocumentoDesabilitado,
              ]}
              onPress={() => selecionarEEnviarDocumento(dependente.id)}
              disabled={enviandoDocumento}
            >
              {enviandoDocumento ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Ionicons
                  name="cloud-upload-outline"
                  size={20}
                  color="#FFFFFF"
                />
              )}

              <Text style={styles.textoBotaoEnviar}>
                {enviandoDocumento
                  ? 'Enviando documento...'
                  : 'Adicionar documento'}
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.botaoEnviarDocumento,
                { backgroundColor: '#397F78' },
                enviandoDocumento && styles.botaoDocumentoDesabilitado,
              ]}
              onPress={() => tirarFotoEEnviarDocumento(dependente.id)}
              disabled={enviandoDocumento}
              accessibilityRole="button"
              accessibilityLabel="Tirar foto e anexar"
            >
              {enviandoDocumento ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Ionicons
                  name="camera-outline"
                  size={20}
                  color="#FFFFFF"
                />
              )}

              <Text style={styles.textoBotaoEnviar}>
                Tirar foto
              </Text>
            </Pressable>

            {erroDocumentos ? (
              <View style={styles.documentosErro}>
                <Ionicons
                  name="alert-circle-outline"
                  size={19}
                  color="#DC2626"
                />
                <Text style={styles.documentosErroTexto}>
                  {erroDocumentos}
                </Text>
              </View>
            ) : null}

            {carregandoDocumentos ? (
              <View style={styles.documentosEstado}>
                <ActivityIndicator size="small" color="#397F78" />
                <Text style={styles.documentosMensagem}>
                  Carregando documentos...
                </Text>
              </View>
            ) : documentos.length > 0 ? (
              <DocumentosPorCategoria
                documentos={documentos}
                renderDocumento={(documento) => (
                  <View
                    key={documento.id}
                    style={styles.documentoCard}
                  >
                    <View style={styles.documentoIcone}>
                      <Ionicons
                        name={
                          documento.mime_type === 'application/pdf'
                            ? 'document-text-outline'
                            : 'image-outline'
                        }
                        size={25}
                        color="#397F78"
                      />
                    </View>

                    <View style={styles.documentoInformacoes}>
                      <Text
                        style={styles.documentoNome}
                        numberOfLines={2}
                      >
                        {documento.nome_arquivo}
                      </Text>

                      <Text style={styles.documentoDetalhes}>
                        {normalizarCategoria(documento.categoria)}
                        {' · '}
                        {formatarTamanho(documento.tamanho_bytes)}
                        {' · '}
                        {formatarData(documento.criado_em?.slice(0, 10))}
                      </Text>

                      {documento.observacao ? (
                        <Text style={styles.documentoObservacao}>
                          {documento.observacao}
                        </Text>
                      ) : null}
                    </View>

                    <View style={styles.documentoAcoes}>
                      <Pressable
                        style={styles.botaoAbrirDocumento}
                        onPress={() => abrirDocumento(documento)}
                      >
                        <Ionicons
                          name="eye-outline"
                          size={21}
                          color="#397F78"
                        />
                      </Pressable>

                      <Pressable
                        style={styles.botaoExcluirDocumento}
                        onPress={() =>
                          excluirDocumento(documento, dependente.id)
                        }
                      >
                        <Ionicons
                          name="trash-outline"
                          size={21}
                          color="#DC2626"
                        />
                      </Pressable>
                    </View>
                  </View>
                )}
              />
            ) : (
              <View style={styles.documentosEstado}>
                <Ionicons
                  name="folder-open-outline"
                  size={30}
                  color="#94A3B8"
                />

                <Text style={styles.documentosMensagem}>
                  Nenhum documento cadastrado.
                </Text>
              </View>
            )}
          </View>
        </ScrollView>

        {/* =====================================
            MODAL DE VISUALIZAÇÃO DO DOCUMENTO
        ====================================== */}

        <Modal
          visible={!!documentoVisualizado}
          animationType="slide"
          presentationStyle="fullScreen"
          onRequestClose={fecharVisualizacao}
        >
          <View style={styles.modalVisualizador}>
            <View style={styles.modalCabecalho}>
              <View style={styles.modalTituloArea}>
                <Ionicons
                  name={
                    documentoVisualizado?.mime_type === 'application/pdf'
                      ? 'document-text-outline'
                      : 'image-outline'
                  }
                  size={22}
                  color="#FFFFFF"
                />

                <Text
                  style={styles.modalTitulo}
                  numberOfLines={1}
                >
                  {documentoVisualizado?.nome_arquivo || 'Documento'}
                </Text>
              </View>

              <Pressable
                style={styles.modalBotaoFechar}
                onPress={fecharVisualizacao}
              >
                <Ionicons
                  name="close"
                  size={25}
                  color="#FFFFFF"
                />
              </Pressable>
            </View>

            <View style={styles.modalConteudo}>
              {carregandoVisualizacao ? (
                <View style={styles.visualizacaoEstado}>
                  <ActivityIndicator size="large" color="#397F78" />
                  <Text style={styles.visualizacaoMensagem}>
                    Preparando documento...
                  </Text>
                </View>
              ) : erroVisualizacao ? (
                <View style={styles.visualizacaoEstado}>
                  <Ionicons
                    name="alert-circle-outline"
                    size={42}
                    color="#DC2626"
                  />

                  <Text style={styles.visualizacaoErro}>
                    {erroVisualizacao}
                  </Text>

                  <Pressable
                    style={styles.botaoFecharErro}
                    onPress={fecharVisualizacao}
                  >
                    <Text style={styles.textoBotaoFecharErro}>
                      Fechar
                    </Text>
                  </Pressable>
                </View>
              ) : documentoVisualizado?.mime_type === 'application/pdf' ||
                documentoVisualizado?.nome_arquivo?.toLowerCase().endsWith('.pdf') ? (
                conteudoPdf ? (
                  <WebView
                    key={documentoVisualizado?.id}
                    source={{
                      html: gerarHtmlPdf(conteudoPdf),
                    }}
                    style={styles.visualizadorPdf}
                    originWhitelist={['*']}
                    javaScriptEnabled
                    domStorageEnabled
                    onMessage={(evento) => {
                      const mensagem = evento.nativeEvent.data;

                      if (mensagem === 'pdf_carregado') {
                        setCarregandoVisualizacao(false);
                      } else if (mensagem.startsWith('erro_pdf:')) {
                        setErroVisualizacao(
                          'Não foi possível renderizar este PDF.'
                        );
                        setCarregandoVisualizacao(false);
                      }
                    }}
                    onError={() => {
                      setErroVisualizacao(
                        'Ocorreu um erro ao carregar o visualizador de PDF.'
                      );
                      setCarregandoVisualizacao(false);
                    }}
                  />
                ) : null
              ) : documentoVisualizado?.signedUrl ? (
                <Image
                  source={{ uri: documentoVisualizado.signedUrl }}
                  style={styles.visualizadorImagem}
                  resizeMode="contain"
                  onLoadEnd={() => setCarregandoVisualizacao(false)}
                  onError={() => {
                    setErroVisualizacao(
                      'Não foi possível carregar esta imagem.'
                    );
                    setCarregandoVisualizacao(false);
                  }}
                />
              ) : null}
            </View>
          </View>
        </Modal>

        {/* FORMULÁRIO DO DOCUMENTO */}

        <Modal
          visible={modalNomeVisivel}
          transparent
          animationType="fade"
          onRequestClose={() => {
            setModalNomeVisivel(false);
            setFotoPendente(null);
          }}
        >
          <View style={styles.modalFundoNome}>
            <View style={styles.modalNome}>
              <Text style={styles.tituloNomeModal}>
                Novo documento
              </Text>

              <ScrollView
                style={{ maxHeight: 440 }}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                <Text style={styles.rotuloCampoModal}>
                  Nome do documento *
                </Text>

                <TextInput
                  style={styles.campoNomeModal}
                  placeholder="Ex: RG, exame de sangue, laudo médico"
                  value={nomeDocumento}
                  onChangeText={setNomeDocumento}
                  maxLength={60}
                />

                <Text style={styles.rotuloCampoModal}>
                  Categoria *
                </Text>

                <View style={styles.listaCategoriasModal}>
                  {CATEGORIAS_DOCUMENTOS.map((item) => {
                    const ativa = categoriaDocumento === item;

                    return (
                      <Pressable
                        key={item}
                        style={[
                          styles.categoriaOpcaoModal,
                          ativa && styles.categoriaOpcaoModalAtiva,
                        ]}
                        onPress={() => {
                          setCategoriaDocumento(item);
                          setErroFormularioDocumento('');
                        }}
                      >
                        <Ionicons
                          name={ativa ? 'radio-button-on' : 'radio-button-off'}
                          size={18}
                          color={ativa ? '#397F78' : '#94A3B8'}
                        />
                        <Text
                          style={[
                            styles.textoCategoriaOpcaoModal,
                            ativa && styles.textoCategoriaOpcaoModalAtiva,
                          ]}
                        >
                          {item}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Text style={styles.rotuloCampoModal}>
                  Observação (opcional)
                </Text>

                <TextInput
                  style={[styles.campoNomeModal, styles.campoObservacaoModal]}
                  placeholder="Informações adicionais sobre o documento"
                  value={observacaoDocumento}
                  onChangeText={setObservacaoDocumento}
                  multiline
                  maxLength={300}
                  textAlignVertical="top"
                />

                {erroFormularioDocumento ? (
                  <Text style={styles.erroFormularioModal}>
                    {erroFormularioDocumento}
                  </Text>
                ) : null}
              </ScrollView>

              <View style={styles.botoesNomeModal}>
                <Pressable
                  style={styles.botaoCancelarNome}
                  onPress={() => {
                    setModalNomeVisivel(false);
                    setFotoPendente(null);
                    setErroFormularioDocumento('');
                  }}
                >
                  <Text style={styles.textoCancelarNome}>Cancelar</Text>
                </Pressable>

                <Pressable
                  style={styles.botaoSalvarNome}
                  onPress={confirmarNomeDocumento}
                >
                  <Text style={styles.textoSalvarNome}>Enviar</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  // =========================================
  // LISTAGEM PRINCIPAL
  // =========================================

  return (
    <View style={styles.container}>
      <View style={styles.cabecalho}>
        <Pressable
          style={styles.botaoVoltar}
          onPress={onVoltar}
        >
          <Ionicons name="arrow-back" size={23} color="#244B43" />
        </Pressable>

        <View style={styles.cabecalhoTexto}>
          <Text style={styles.titulo}>Responsáveis e Dependentes</Text>
          <Text style={styles.subtitulo}>
            Gerenciamento de cadastros
          </Text>
        </View>
      </View>

      <View style={styles.resumo}>
        <View style={styles.resumoIcone}>
          <Ionicons name="people-outline" size={25} color="#397F78" />
        </View>

        <View>
          <Text style={styles.resumoNumero}>
            {responsaveisAgrupados.length}
          </Text>
          <Text style={styles.resumoTexto}>
            Responsáveis cadastrados
          </Text>
        </View>
      </View>

      <View style={styles.areaBusca}>
        <Ionicons name="search-outline" size={20} color="#94A3B8" />

        <TextInput
          style={styles.inputBusca}
          placeholder="Buscar responsável ou dependente..."
          placeholderTextColor="#94A3B8"
          value={busca}
          onChangeText={setBusca}
        />

        {busca.length > 0 && (
          <Pressable onPress={() => setBusca('')}>
            <Ionicons name="close-circle" size={19} color="#94A3B8" />
          </Pressable>
        )}
      </View>

      {carregando ? (
        <View style={styles.estado}>
          <ActivityIndicator size="large" color="#397F78" />
          <Text style={styles.textoEstado}>
            Carregando responsáveis...
          </Text>
        </View>
      ) : erro ? (
        <View style={styles.estado}>
          <Ionicons
            name="alert-circle-outline"
            size={40}
            color="#DC2626"
          />
          <Text style={styles.textoErro}>{erro}</Text>

          <Pressable
            style={styles.botaoTentar}
            onPress={() => carregarResponsaveis()}
          >
            <Text style={styles.textoBotaoTentar}>Tentar novamente</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          style={styles.lista}
          contentContainerStyle={styles.listaConteudo}
          refreshControl={
            <RefreshControl
              refreshing={atualizando}
              onRefresh={() => carregarResponsaveis(true)}
              colors={['#397F78']}
              tintColor="#397F78"
            />
          }
        >
          {responsaveisFiltrados.length > 0 ? (
            responsaveisFiltrados.map(renderResponsavel)
          ) : (
            <View style={styles.estadoVazio}>
              <Ionicons
                name="search-outline"
                size={42}
                color="#94A3B8"
              />
              <Text style={styles.tituloVazio}>
                Nenhum resultado encontrado
              </Text>
              <Text style={styles.textoVazio}>
                Verifique o termo pesquisado ou tente outra busca.
              </Text>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}
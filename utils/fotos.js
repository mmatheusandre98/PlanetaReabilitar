
import { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import * as FileSystem from 'expo-file-system/legacy';

const DIRETORIO_FOTOS =
  `${FileSystem.documentDirectory}fotos-perfil/`;

const TEMPO_URL = 3600;
const MAX_TENTATIVAS = 3;

const cache = new Map();
const requisicoesEmAndamento = new Map();

const aguardar = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

// =====================================================
// IDENTIFICAÇÃO ESTÁVEL DA IMAGEM
// =====================================================

function gerarNomeArquivo(caminho) {
  let hash = 2166136261;

  for (let i = 0; i < caminho.length; i++) {
    hash ^= caminho.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const extensao =
    caminho.match(/\.(jpg|jpeg|png|webp)$/i)?.[0] || '.jpg';

  return `${(hash >>> 0).toString(16)}${extensao}`;
}

// =====================================================
// PREPARA O DIRETÓRIO PERSISTENTE
// =====================================================

async function prepararDiretorio() {
  if (!FileSystem.documentDirectory) {
    throw new Error('Diretório persistente indisponível.');
  }

  const info = await FileSystem.getInfoAsync(DIRETORIO_FOTOS);

  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(DIRETORIO_FOTOS, {
      intermediates: true,
    });
  }
}

// =====================================================
// VERIFICA SE A FOTO JÁ ESTÁ SALVA NO DISPOSITIVO
// =====================================================

async function obterFotoLocal(caminho) {
  const arquivo = DIRETORIO_FOTOS + gerarNomeArquivo(caminho);

  const info = await FileSystem.getInfoAsync(arquivo);

  if (info.exists && (!info.size || info.size > 0)) {
    return arquivo;
  }

  return null;
}

// =====================================================
// GERA URL ASSINADA
// =====================================================

async function gerarUrlAssinada(caminho) {
  const {
    data: sessaoData,
    error: erroSessao,
  } = await supabase.auth.getSession();

  if (erroSessao) throw erroSessao;

  if (!sessaoData.session) {
    throw new Error('Sessão do usuário não disponível.');
  }

  const { data, error } = await supabase.storage
    .from('fotos-perfil')
    .createSignedUrl(caminho, TEMPO_URL);

  if (error) throw error;

  if (!data?.signedUrl) {
    throw new Error('URL da imagem não retornada.');
  }

  return data.signedUrl;
}

// =====================================================
// BAIXA E ARMAZENA A FOTO PERMANENTEMENTE
// =====================================================

async function baixarFoto(caminho, url) {
  await prepararDiretorio();

  const arquivo = DIRETORIO_FOTOS + gerarNomeArquivo(caminho);

  const existente = await obterFotoLocal(caminho);

  if (existente) {
    return existente;
  }

  try {
    const resultado = await FileSystem.downloadAsync(url, arquivo);

    if (
      !resultado ||
      resultado.status < 200 ||
      resultado.status >= 300
    ) {
      throw new Error(
        `Falha no download da imagem. Status: ${resultado?.status}`
      );
    }

    const info = await FileSystem.getInfoAsync(arquivo);

    if (!info.exists || !info.size) {
      throw new Error('O arquivo baixado está vazio.');
    }

    return arquivo;
  } catch (error) {
    try {
      const info = await FileSystem.getInfoAsync(arquivo);

      if (info.exists) {
        await FileSystem.deleteAsync(arquivo);
      }
    } catch (erroLimpeza) {
      console.error('Erro ao limpar download incompleto:', erroLimpeza);
    }

    throw error;
  }
}

// =====================================================
// OBTÉM FOTO
// =====================================================

export async function obterUrlFoto(caminho) {
  if (!caminho) return null;

  const emCache = cache.get(caminho);

  if (emCache) {
    const info = await FileSystem.getInfoAsync(emCache);

    if (info.exists && (!info.size || info.size > 0)) {
      return emCache;
    }

    cache.delete(caminho);
  }

  if (requisicoesEmAndamento.has(caminho)) {
    return requisicoesEmAndamento.get(caminho);
  }

  const requisicao = (async () => {
    for (let tentativa = 1; tentativa <= MAX_TENTATIVAS; tentativa++) {
      try {
        // Primeiro verifica o armazenamento persistente.
        const fotoLocal = await obterFotoLocal(caminho);

        if (fotoLocal) {
          cache.set(caminho, fotoLocal);

          console.log('FOTO RECUPERADA DO DISPOSITIVO:', caminho);

          return fotoLocal;
        }

        // Só gera URL e baixa se a foto ainda não existir localmente.
        const url = await gerarUrlAssinada(caminho);

        const arquivoLocal = await baixarFoto(caminho, url);

        cache.set(caminho, arquivoLocal);

        console.log('FOTO BAIXADA E ARMAZENADA:', caminho);

        return arquivoLocal;
      } catch (error) {
        console.error(
          `Erro ao carregar foto (tentativa ${tentativa}):`,
          caminho,
          error?.message || error
        );

        if (tentativa < MAX_TENTATIVAS) {
          await aguardar(500 * tentativa);
        }
      }
    }

    return null;
  })();

  requisicoesEmAndamento.set(caminho, requisicao);

  try {
    return await requisicao;
  } finally {
    if (requisicoesEmAndamento.get(caminho) === requisicao) {
      requisicoesEmAndamento.delete(caminho);
    }
  }
}

// =====================================================
// RENOVAÇÃO
// A FOTO LOCAL NÃO PRECISA SER BAIXADA NOVAMENTE.
// =====================================================

export async function renovarUrlFoto(caminho) {
  return obterUrlFoto(caminho);
}

// =====================================================
// INVALIDA UMA FOTO ESPECÍFICA
// =====================================================

export async function invalidarCacheFoto(caminho) {
  if (!caminho) return;

  cache.delete(caminho);

  const arquivo = DIRETORIO_FOTOS + gerarNomeArquivo(caminho);

  try {
    const info = await FileSystem.getInfoAsync(arquivo);

    if (info.exists) {
      await FileSystem.deleteAsync(arquivo);
    }
  } catch (error) {
    console.error('Erro ao invalidar foto local:', error);
  }
}

// =====================================================
// LIMPA SOMENTE O CACHE EM MEMÓRIA
// NÃO EXCLUI OS ARQUIVOS LOCAIS.
// =====================================================

export function limparCacheFotos() {
  cache.clear();
}

// =====================================================
// HOOK CENTRALIZADO
// =====================================================

export function useUrlFoto(caminho) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    let ativo = true;
    let temporizador = null;

    setUrl(null);

    if (!caminho) {
      return () => {
        ativo = false;
      };
    }

    async function carregarFoto() {
      const novaUrl = await obterUrlFoto(caminho);

      if (!ativo) return;

      if (novaUrl) {
        setUrl(novaUrl);
      } else {
        temporizador = setTimeout(() => {
          carregarFoto();
        }, 30000);
      }
    }

    carregarFoto();

    return () => {
      ativo = false;

      if (temporizador) {
        clearTimeout(temporizador);
      }
    };
  }, [caminho]);

  return url;
}

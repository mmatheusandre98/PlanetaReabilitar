import * as Speech from 'expo-speech';

// =====================================================
// CONTROLE DE LEITURA EM VOZ ALTA
// =====================================================

let leituraAtiva = false;

// =====================================================
// INICIAR LEITURA
// =====================================================

export function lerTexto(texto) {
  if (!texto || typeof texto !== 'string') return;

  const conteudo = texto.trim();

  if (!conteudo) return;

  // Interrompe qualquer leitura anterior.
  Speech.stop();

  leituraAtiva = true;

  Speech.speak(conteudo, {
    language: 'pt-BR',
    rate: 0.9,
    pitch: 1.0,

    onDone: () => {
      leituraAtiva = false;
    },

    onStopped: () => {
      leituraAtiva = false;
    },

    onError: (erro) => {
      leituraAtiva = false;
      console.error('Erro na leitura em voz alta:', erro);
    },
  });
}

// =====================================================
// INTERROMPER LEITURA
// =====================================================

export function pararLeitura() {
  Speech.stop();
  leituraAtiva = false;
}

// =====================================================
// VERIFICAR LEITURA ATIVA
// =====================================================

export function verificarLeituraAtiva() {
  return leituraAtiva;
}
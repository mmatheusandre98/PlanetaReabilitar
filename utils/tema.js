
// =====================================================
// TEMA ESCURO
// =====================================================

const CORES_TEMA_ESCURO = {
  // Fundos
  '#FFFFFF': '#1C2724',
  '#F5F9F7': '#16211E',
  '#EAF6F3': '#22302C',
  '#EAF2F0': '#22302C',
  '#EAF5F0': '#22302C',
  '#F2F6F5': '#243330',
  '#F2F4F3': '#243330',
  '#F4F8F6': '#243330',
  '#F4F4F4': '#2E3B37',
  '#F0F3F2': '#243330',
  '#E7EFEC': '#243330',
  '#DFECE7': '#243330',
  '#DCEFE9': '#22302C',
  '#DCEBE6': '#22302C',
  '#D5E8E2': '#22302C',
  '#D1EAE3': '#22302C',
  '#C8E4DB': '#22302C',
  '#64748B': '#A9B6B2',
  '#237A4B': '#7FC1A0',
  '#E2F5E9': '#263B32',

  // Bordas
  '#E5ECE9': '#31403C',
  '#E3ECE8': '#31403C',
  '#DCE7E2': '#31403C',
  '#D5DEDB': '#31403C',

  // Textos
  '#333333': '#EDF3F1',
  '#000000': '#FFFFFF',
  '#244B43': '#EDF3F1',
  '#244B47': '#EDF3F1',
  '#315B57': '#EDF3F1',
  '#344B44': '#EDF3F1',
  '#777777': '#A9B6B2',
  '#718C87': '#A9B6B2',
  '#71847E': '#A9B6B2',
  '#8A9B97': '#A9B6B2',
  '#91A9A3': '#A9B6B2',
  '#9AAEAA': '#8FA09B',

  // Destaques
  '#397F78': '#7FC1B4',
  '#27836F': '#7FC1B4',
  '#75B9A9': '#7FC1B4',
  '#8BC7BD': '#7FC1B4',
  '#00574F': '#7FC1B4',
  '#003F3A': '#C8E6DF',
  '#002B27': '#C8E6DF',
};

// =====================================================
// ALTO CONTRASTE - TEMA CLARO
// =====================================================

const CORES_ALTO_CONTRASTE_CLARO = {
  '#F5F9F7': '#FFFFFF',
  '#EAF6F3': '#FFFFFF',
  '#EAF2F0': '#FFFFFF',
  '#EAF5F0': '#FFFFFF',
  '#F2F6F5': '#FFFFFF',
  '#F2F4F3': '#FFFFFF',
  '#F4F8F6': '#FFFFFF',
  '#F4F4F4': '#FFFFFF',
  '#F0F3F2': '#FFFFFF',
  '#E7EFEC': '#FFFFFF',
  '#DFECE7': '#FFFFFF',
  '#DCEFE9': '#FFFFFF',
  '#DCEBE6': '#FFFFFF',
  '#D5E8E2': '#FFFFFF',
  '#D1EAE3': '#FFFFFF',
  '#C8E4DB': '#FFFFFF',

  '#E5ECE9': '#000000',
  '#E3ECE8': '#000000',
  '#DCE7E2': '#000000',
  '#D5DEDB': '#000000',

  '#333333': '#000000',
  '#777777': '#222222',
  '#718C87': '#222222',
  '#71847E': '#222222',
  '#8A9B97': '#222222',
  '#91A9A3': '#222222',
  '#9AAEAA': '#222222',
  '#64748B': '#222222',

  '#397F78': '#003F3A',
  '#27836F': '#003F3A',
  '#75B9A9': '#003F3A',
  '#8BC7BD': '#003F3A',
  '#237A4B': '#005522',
};

// =====================================================
// ALTO CONTRASTE - TEMA ESCURO
// =====================================================

const CORES_ALTO_CONTRASTE_ESCURO = {
  // Fundos
  '#1C2724': '#08110E',
  '#16211E': '#050B09',
  '#22302C': '#111F1A',
  '#243330': '#14231E',
  '#2E3B37': '#192A24',
  '#263B32': '#14271E',
  '#2B3B36': '#111F1A',

  // Bordas
  '#31403C': '#B8D5CA',
  '#40534C': '#C5DED4',

  // Textos
  '#EDF3F1': '#FFFFFF',
  '#FFFFFF': '#FFFFFF',
  '#A9B6B2': '#E0ECE7',
  '#8FA09B': '#D6E5DF',

  // Destaques
  '#7FC1B4': '#A8FFE8',
  '#7FC1A0': '#A8FFE8',
  '#C8E6DF': '#FFFFFF',
  '#DCEBE6': '#FFFFFF',
};

// =====================================================
// CONVERSÃO DE CORES
// =====================================================

export function corDoTema(
  corClara,
  temaEscuro,
  altoContraste = false
) {
  if (typeof corClara !== 'string') {
    return corClara;
  }

  const corOriginal = corClara.toUpperCase();

  if (temaEscuro) {
    const corEscura =
      CORES_TEMA_ESCURO[corOriginal] || corOriginal;

    if (altoContraste) {
      return (
        CORES_ALTO_CONTRASTE_ESCURO[corEscura] ||
        corEscura
      );
    }

    return corEscura;
  }

  if (altoContraste) {
    return (
      CORES_ALTO_CONTRASTE_CLARO[corOriginal] ||
      corOriginal
    );
  }

  return corOriginal;
}

// =====================================================
// FUNDO DA TELA
// =====================================================

export function fundoDoTema(
  temaEscuro,
  altoContraste = false
) {
  if (temaEscuro) {
    return altoContraste ? '#050B09' : '#16211E';
  }

  return altoContraste ? '#FFFFFF' : '#F5F9F7';
}
// =====================================================
// FUNDO DOS CARDS
// =====================================================

export function cardDoTema(
  temaEscuro,
  altoContraste = false
) {
  if (temaEscuro) {
    return altoContraste ? '#111F1A' : '#2B3B36';
  }

  return '#FFFFFF';
}

// =====================================================
// FUNDO DAS CAIXAS INTERNAS
// =====================================================

export function caixaDoTema(
  temaEscuro,
  altoContraste = false
) {
  if (temaEscuro) {
    return altoContraste ? '#14231E' : '#22302C';
  }

  return altoContraste ? '#FFFFFF' : '#EAF6F3';
}

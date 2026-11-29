import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// =====================================================
// CATEGORIAS DOS DOCUMENTOS
// =====================================================

export const CATEGORIA_PADRAO = 'Outros';

export const CATEGORIAS_DOCUMENTOS = [
  'Documentos pessoais',
  'Exames e laudos',
  'Encaminhamentos médicos',
  'Relatórios terapêuticos',
  'Autorizações e formulários',
  'Outros',
];

// Documentos antigos (sem categoria) ou com valor desconhecido
// aparecem em "Outros".
export function normalizarCategoria(categoria) {
  return CATEGORIAS_DOCUMENTOS.includes(categoria)
    ? categoria
    : CATEGORIA_PADRAO;
}

export function agruparDocumentosPorCategoria(documentos) {
  const grupos = CATEGORIAS_DOCUMENTOS.map((categoria) => ({
    categoria,
    itens: [],
  }));

  (documentos || []).forEach((documento) => {
    const categoria = normalizarCategoria(documento.categoria);
    grupos.find((grupo) => grupo.categoria === categoria).itens.push(documento);
  });

  return grupos.filter((grupo) => grupo.itens.length > 0);
}

// =====================================================
// COMPONENTE
// Cada categoria é um card que abre e fecha ao toque.
// A tela decide como desenhar o documento (renderDocumento).
// =====================================================

export default function DocumentosPorCategoria({
  documentos,
  renderDocumento,
}) {
  const grupos = useMemo(
    () => agruparDocumentosPorCategoria(documentos),
    [documentos]
  );

    // Todas as categorias entram fechadas.
  const [fechadas, setFechadas] = useState(CATEGORIAS_DOCUMENTOS);


  const alternarCategoria = (categoria) => {
    setFechadas((anteriores) =>
      anteriores.includes(categoria)
        ? anteriores.filter((item) => item !== categoria)
        : [...anteriores, categoria]
    );
  };

  return (
    <View>
      {grupos.map((grupo) => {
        const aberta = !fechadas.includes(grupo.categoria);

        return (
          <View key={grupo.categoria} style={estilos.card}>
            <Pressable
              style={estilos.cabecalho}
              onPress={() => alternarCategoria(grupo.categoria)}
              accessibilityRole="button"
              accessibilityState={{ expanded: aberta }}
              accessibilityLabel={`${grupo.categoria}, ${grupo.itens.length} documento(s). Toque para ${
                aberta ? 'recolher' : 'abrir'
              }.`}
            >
              <View style={estilos.cabecalhoIcone}>
                <Ionicons
                  name={
                    aberta ? 'folder-open-outline' : 'folder-outline'
                  }
                  size={20}
                  color="#397F78"
                />
              </View>

              <Text style={estilos.titulo} numberOfLines={2}>
                {grupo.categoria}
              </Text>

              <View style={estilos.contador}>
                <Text style={estilos.contadorTexto}>
                  {grupo.itens.length}
                </Text>
              </View>

              <Ionicons
                name={aberta ? 'chevron-up' : 'chevron-down'}
                size={19}
                color="#64748B"
                style={estilos.seta}
              />
            </Pressable>

            {aberta ? (
              <View style={estilos.corpo}>
                {grupo.itens.map((documento) => renderDocumento(documento))}
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 10,
    overflow: 'hidden',
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  cabecalhoIcone: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: '#D1EAE3',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  titulo: {
    flex: 1,
    fontSize: 13,
    fontWeight: 'bold',
    color: '#244B43',
  },
  contador: {
    minWidth: 23,
    height: 23,
    borderRadius: 12,
    backgroundColor: '#EAF6F3',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    marginLeft: 8,
  },
  contadorTexto: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#397F78',
  },
  seta: {
    marginLeft: 6,
  },
  corpo: {
    paddingHorizontal: 12,
    paddingBottom: 6,
  },
});

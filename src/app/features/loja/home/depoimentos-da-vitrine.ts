import {
  Depoimento,
  DepoimentoDaVitrine,
  DepoimentoPublicado,
} from '../../../core/models/catalogo';

export const DEPOIMENTOS_NA_HOME = 3;

export function juntarDepoimentos(
  publicados: DepoimentoPublicado[],
  avaliacoes: Depoimento[],
): DepoimentoDaVitrine[] {
  const doAdmin = publicados.map((depoimento) => ({
    autor: depoimento.autor,
    nota: depoimento.nota,
    texto: depoimento.texto,
    produtoNome: depoimento.produto,
    produtoSlug: null,
  }));
  const doSite = avaliacoes.map((avaliacao) => ({
    autor: avaliacao.autor,
    nota: avaliacao.nota,
    texto: avaliacao.comentario,
    produtoNome: avaliacao.produtoNome,
    produtoSlug: avaliacao.produtoSlug,
  }));
  return [...doAdmin, ...doSite].slice(0, DEPOIMENTOS_NA_HOME);
}

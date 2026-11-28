import { Depoimento, DepoimentoPublicado } from '../../../core/models/catalogo';
import { juntarDepoimentos } from './depoimentos-da-vitrine';

const doAdmin = (texto: string): DepoimentoPublicado => ({
  autor: 'Ana P.',
  produto: 'Fone Bluetooth',
  nota: 5,
  texto,
});

const doSite = (comentario: string): Depoimento => ({
  autor: 'Carlos R.',
  nota: 4,
  comentario,
  produtoNome: 'Console portátil R36S',
  produtoSlug: 'console-portatil-r36s',
  criadoEm: '2026-11-20T10:00:00',
});

describe('juntarDepoimentos', () => {
  it('mostra primeiro os depoimentos cadastrados no admin e completa com avaliações do site', () => {
    const resultado = juntarDepoimentos(
      [doAdmin('Chegou rápido')],
      [doSite('Ótimo'), doSite('Bom')],
    );

    expect(resultado.map((depoimento) => depoimento.texto)).toEqual([
      'Chegou rápido',
      'Ótimo',
      'Bom',
    ]);
    expect(resultado[0]).toEqual({
      autor: 'Ana P.',
      nota: 5,
      texto: 'Chegou rápido',
      produtoNome: 'Fone Bluetooth',
      produtoSlug: null,
    });
    expect(resultado[1].produtoSlug).toBe('console-portatil-r36s');
  });

  it('mostra no máximo três e nada quando não há depoimento real', () => {
    const muitos = juntarDepoimentos(
      [doAdmin('1'), doAdmin('2'), doAdmin('3'), doAdmin('4')],
      [doSite('5')],
    );

    expect(muitos).toHaveLength(3);
    expect(juntarDepoimentos([], [])).toEqual([]);
  });
});

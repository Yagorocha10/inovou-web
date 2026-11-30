import { TestBed } from '@angular/core/testing';
import { CarrinhoWhatsappService } from './carrinho-whatsapp.service';

const r36 = {
  id: 4,
  slug: 'console-portatil-r36s',
  nome: 'Console portátil R36S',
  preco: 329.9,
  imagem: '/uploads/r36.jpg',
  estoque: 3,
};

describe('CarrinhoWhatsappService', () => {
  beforeEach(() => localStorage.clear());

  const criar = () => TestBed.inject(CarrinhoWhatsappService);

  it('junta o mesmo produto num item só e respeita o estoque', () => {
    const carrinho = criar();

    carrinho.adicionar(r36, 2);
    carrinho.adicionar(r36, 5);

    expect(carrinho.itens()).toHaveLength(1);
    expect(carrinho.itens()[0].quantidade).toBe(3);
    expect(carrinho.quantidadeTotal()).toBe(3);
    expect(carrinho.total()).toBe(989.7);
  });

  it('guarda o carrinho no navegador sem precisar de login', () => {
    criar().adicionar({ ...r36, estoque: null }, 2);

    TestBed.resetTestingModule();
    const deNovo = criar();

    expect(deNovo.itens()).toEqual([
      {
        produtoId: 4,
        slug: 'console-portatil-r36s',
        nome: 'Console portátil R36S',
        preco: 329.9,
        imagem: '/uploads/r36.jpg',
        quantidade: 2,
        estoque: null,
      },
    ]);
  });

  it('altera, remove e esvazia', () => {
    const carrinho = criar();
    carrinho.adicionar(r36);
    carrinho.adicionar({ ...r36, id: 5, slug: 'controle', nome: 'Controle', preco: 149.9 });

    carrinho.alterarQuantidade(4, 2);
    expect(carrinho.quantidadeTotal()).toBe(3);

    carrinho.alterarQuantidade(5, 0);
    expect(carrinho.itens().map((item) => item.produtoId)).toEqual([4]);

    carrinho.esvaziar();
    expect(carrinho.itens()).toEqual([]);
    expect(localStorage.getItem('inovou.carrinho-whatsapp')).toBe('[]');
  });

  it('ignora dados estragados guardados no navegador', () => {
    localStorage.setItem('inovou.carrinho-whatsapp', '{quebrado');
    expect(criar().itens()).toEqual([]);

    TestBed.resetTestingModule();
    localStorage.setItem('inovou.carrinho-whatsapp', JSON.stringify([{ nome: 'sem id' }]));
    expect(criar().itens()).toEqual([]);
  });
});

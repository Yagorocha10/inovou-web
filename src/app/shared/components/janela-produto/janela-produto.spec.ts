import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { MODO_COMPRA } from '../../../core/config/vitrine';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideLocalePtBr } from '../../../core/locale';
import { ProdutoDetalhe, ProdutoResumo } from '../../../core/models/catalogo';
import { JanelaProduto } from './janela-produto';

const resumo: ProdutoResumo = {
  id: 4,
  nome: 'Console portátil R36S',
  slug: 'console-portatil-r36s',
  preco: 329.9,
  precoAnterior: 419.9,
  percentualDesconto: 21,
  precoPix: 313.41,
  imagemPrincipal: '/uploads/r36s.jpg',
  categoria: { id: 2, nome: 'Games', slug: 'games' },
  disponivel: true,
  notaMedia: 4.9,
  totalAvaliacoes: 8,
};

const detalhe: ProdutoDetalhe = {
  id: 4,
  nome: 'Console portátil R36S',
  slug: 'console-portatil-r36s',
  descricao: 'Videogame portátil retrô com tela IPS.',
  preco: 329.9,
  precoAnterior: 419.9,
  percentualDesconto: 21,
  precoPix: 313.41,
  estoque: 2,
  disponivel: true,
  categoria: { id: 2, nome: 'Games', slug: 'games' },
  imagens: ['/uploads/r36s.jpg'],
  notaMedia: 4.9,
  totalAvaliacoes: 8,
  caracteristicas: ['Tela IPS 3,5"', 'Cartão de 64GB'],
  totalVendidos: 15,
};

function logar(): void {
  localStorage.setItem(
    'inovou.sessao',
    JSON.stringify({
      token: 't',
      expiraEm: new Date(Date.now() + 60_000).toISOString(),
      usuario: { id: 1, nome: 'Yago', email: 'y@x.com', role: 'CLIENTE' },
    }),
  );
}

describe('JanelaProduto', () => {
  let http: HttpTestingController;
  let router: Router;
  const fechar = vi.fn();
  let telaAtual: { whenStable(): Promise<unknown>; detectChanges(): void };

  async function atualizar(): Promise<void> {
    await telaAtual.whenStable();
    telaAtual.detectChanges();
  }

  async function abrir(
    produto: ProdutoResumo = resumo,
    carregado: ProdutoDetalhe = detalhe,
    modo: 'site' | 'whatsapp' = 'site',
  ) {
    TestBed.configureTestingModule({
      imports: [JanelaProduto],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideLocalePtBr(),
        { provide: DIALOG_DATA, useValue: produto },
        { provide: DialogRef, useValue: { close: fechar } },
      ],
    });
    TestBed.overrideProvider(MODO_COMPRA, { useValue: modo });
    await TestBed.compileComponents();
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(JanelaProduto);
    fixture.detectChanges();
    TestBed.tick();
    http
      .match('/api/carrinho')
      .forEach((requisicao) =>
        requisicao.flush({ itens: [], quantidadeTotal: 0, subtotal: 0, podeFinalizar: false }),
      );
    http.expectOne(`/api/produtos/${produto.slug}`).flush(carregado);
    await fixture.whenStable();
    fixture.detectChanges();
    telaAtual = fixture;
    return fixture.nativeElement as HTMLElement;
  }

  const texto = (tela: HTMLElement, seletor: string) =>
    tela.querySelector(seletor)?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

  const botao = (tela: HTMLElement, rotulo: string) =>
    [...tela.querySelectorAll('button')].find((item) =>
      item.textContent?.includes(rotulo),
    ) as HTMLButtonElement;

  beforeEach(() => {
    localStorage.clear();
    fechar.mockReset();
  });

  it('mostra o produto como no protótipo, com dados reais da loja', async () => {
    const tela = await abrir();

    expect(texto(tela, 'h2')).toBe('Console portátil R36S');
    expect(texto(tela, '.janela__selo')).toBe('-21% OFF');
    expect(texto(tela, '.janela__resumo').replace(/\s/g, '')).toBe('4,9·8avaliações·15vendidos');
    expect(texto(tela, '.janela__preco-anterior')).toContain('R$ 419,90');
    expect(texto(tela, '.janela__preco')).toBe('R$ 329,90');
    expect(texto(tela, '.janela__condicao')).toBe('ou pague na entrega');
    expect(texto(tela, '.janela__pix')).toBe('R$ 313,41 no Pix (5% off)');
    expect(texto(tela, '.janela__descricao')).toBe('Videogame portátil retrô com tela IPS.');
    expect(
      [...tela.querySelectorAll('.janela__caracteristicas li')].map((item) =>
        item.textContent?.trim(),
      ),
    ).toEqual(['Tela IPS 3,5"', 'Cartão de 64GB']);
    expect(tela.textContent).not.toContain('sem juros');
  });

  it('mostra todas as fotos do produto e deixa passar para o lado', async () => {
    const tela = await abrir(resumo, {
      ...detalhe,
      imagens: ['/uploads/frente.jpg', '/uploads/lado.jpg', '/uploads/caixa.jpg'],
    });
    const fotos = () =>
      [...tela.querySelectorAll('.janela__slide img')].map((foto) => foto.getAttribute('src'));
    const pontoAtual = () =>
      [...tela.querySelectorAll('.janela__pontos button')].findIndex(
        (ponto) => ponto.getAttribute('aria-current') === 'true',
      );
    const anterior = tela.querySelector('[aria-label="Foto anterior"]') as HTMLButtonElement;
    const proxima = tela.querySelector('[aria-label="Próxima foto"]') as HTMLButtonElement;

    expect(fotos()).toEqual(['/uploads/frente.jpg', '/uploads/lado.jpg', '/uploads/caixa.jpg']);
    expect(tela.querySelectorAll('.janela__pontos button')).toHaveLength(3);
    expect(pontoAtual()).toBe(0);
    expect(anterior.disabled).toBe(true);

    proxima.click();
    await atualizar();
    expect(pontoAtual()).toBe(1);
    expect(anterior.disabled).toBe(false);

    (tela.querySelectorAll('.janela__pontos button')[2] as HTMLButtonElement).click();
    await atualizar();
    expect(pontoAtual()).toBe(2);
    expect(proxima.disabled).toBe(true);

    (tela.querySelector('.janela__trilho') as HTMLElement).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft' }),
    );
    await atualizar();
    expect(pontoAtual()).toBe(1);
  });

  it('com uma foto só não mostra setas nem bolinhas', async () => {
    const tela = await abrir();

    expect(tela.querySelectorAll('.janela__slide')).toHaveLength(1);
    expect(tela.querySelector('.janela__seta')).toBeNull();
    expect(tela.querySelector('.janela__pontos')).toBeNull();
  });

  it('sem avaliações nem vendas mostra a categoria e não inventa números', async () => {
    const tela = await abrir(
      { ...resumo, notaMedia: null, totalAvaliacoes: 0, precoAnterior: null },
      {
        ...detalhe,
        notaMedia: null,
        totalAvaliacoes: 0,
        totalVendidos: 0,
        precoAnterior: null,
        caracteristicas: [],
      },
    );

    expect(texto(tela, '.janela__resumo')).toBe('Games');
    expect(tela.querySelector('.janela__selo')).toBeNull();
    expect(tela.querySelector('.janela__preco-anterior')).toBeNull();
    expect(tela.querySelector('.janela__caracteristicas')).toBeNull();
  });

  it('a quantidade não passa do estoque', async () => {
    const tela = await abrir();
    const aumentar = tela.querySelector('[aria-label="Aumentar"]') as HTMLButtonElement;

    aumentar.click();
    aumentar.click();
    aumentar.click();
    await atualizar();

    expect(texto(tela, '.janela__quantidade span')).toBe('2');
    expect(aumentar.disabled).toBe(true);
  });

  it('comprar agora adiciona a quantidade escolhida, fecha a janela e vai para o pagamento', async () => {
    logar();
    const tela = await abrir();

    (tela.querySelector('[aria-label="Aumentar"]') as HTMLButtonElement).click();
    await atualizar();
    botao(tela, 'Comprar agora').click();
    const requisicao = http.expectOne('/api/carrinho/itens');
    expect(requisicao.request.body).toEqual({ produtoId: 4, quantidade: 2 });
    requisicao.flush({ itens: [], quantidadeTotal: 2, subtotal: 659.8, podeFinalizar: true });

    expect(fechar).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/checkout']);
  });

  it('visitante é levado para entrar sem mexer no carrinho', async () => {
    const tela = await abrir();

    botao(tela, 'Adicionar ao carrinho').click();

    http.expectNone('/api/carrinho/itens');
    expect(fechar).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/entrar'], { queryParams: { retorno: '/' } });
  });

  it('no modo WhatsApp, Finalizar pelo WhatsApp abre a conversa com o produto e a quantidade', async () => {
    const abrirJanela = vi.spyOn(window, 'open').mockReturnValue(null);
    const tela = await abrir(resumo, detalhe, 'whatsapp');

    expect(tela.querySelector('.janela__comprar app-icone-whatsapp')).not.toBeNull();
    expect(botao(tela, 'Comprar agora')).toBeUndefined();

    (tela.querySelector('[aria-label="Aumentar"]') as HTMLButtonElement).click();
    await atualizar();
    botao(tela, 'Finalizar pelo WhatsApp').click();

    http.expectNone('/api/carrinho/itens');
    expect(router.navigate).not.toHaveBeenCalled();
    const texto = decodeURIComponent(String(abrirJanela.mock.calls[0][0]).split('?text=')[1]);
    expect(texto).toContain('2x Console portátil R36S - R$ 329,90 cada');
    expect(texto).toContain('Total: R$ 659,80');
    abrirJanela.mockRestore();
  });

  it('no modo WhatsApp, adicionar guarda no carrinho sem pedir login', async () => {
    const tela = await abrir(resumo, detalhe, 'whatsapp');

    botao(tela, 'Adicionar ao carrinho').click();

    http.expectNone('/api/carrinho/itens');
    expect(router.navigate).not.toHaveBeenCalledWith(['/entrar'], expect.anything());
    expect(fechar).toHaveBeenCalled();
    expect(JSON.parse(localStorage.getItem('inovou.carrinho-whatsapp') ?? '[]')).toEqual([
      expect.objectContaining({ produtoId: 4, quantidade: 1, estoque: null, preco: 329.9 }),
    ]);
  });

  it('no modo WhatsApp, o estoque não bloqueia a compra nem limita a quantidade', async () => {
    const tela = await abrir(
      { ...resumo, disponivel: false },
      { ...detalhe, disponivel: false, estoque: 0 },
      'whatsapp',
    );
    const aumentar = tela.querySelector('[aria-label="Aumentar"]') as HTMLButtonElement;

    aumentar.click();
    aumentar.click();
    aumentar.click();
    await atualizar();

    expect(tela.querySelector('.janela__selo--esgotado')).toBeNull();
    expect(texto(tela, '.janela__quantidade span')).toBe('4');
    expect(botao(tela, 'Finalizar pelo WhatsApp').disabled).toBe(false);
  });

  it('produto esgotado não deixa comprar e oferece o WhatsApp', async () => {
    const tela = await abrir(
      { ...resumo, disponivel: false },
      { ...detalhe, disponivel: false, estoque: 0 },
    );

    expect(texto(tela, '.janela__selo')).toBe('Esgotado');
    expect(botao(tela, 'Produto esgotado').disabled).toBe(true);
    expect(tela.querySelector('a.janela__adicionar')?.getAttribute('href')).toContain(
      'wa.me/559187226520',
    );
  });

  it('o coração guarda o produto nos favoritos e o X fecha a janela', async () => {
    const tela = await abrir();
    const coracao = tela.querySelector('.janela__favorito') as HTMLButtonElement;

    coracao.click();
    await atualizar();
    expect(localStorage.getItem('inovou.favoritos')).toContain('console-portatil-r36s');

    (tela.querySelector('[aria-label="Fechar"]') as HTMLButtonElement).click();
    expect(fechar).toHaveBeenCalled();
  });
});

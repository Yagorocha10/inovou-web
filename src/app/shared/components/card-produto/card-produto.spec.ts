import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { MODO_COMPRA, MODO_DETALHE_PRODUTO } from '../../../core/config/vitrine';
import { provideLocalePtBr } from '../../../core/locale';
import { ProdutoResumo } from '../../../core/models/catalogo';
import { JanelaProdutoService } from '../janela-produto/janela-produto.service';
import { CardProduto } from './card-produto';

const controle: ProdutoResumo = {
  id: 1,
  nome: 'Controle PS4 sem fio Bluetooth',
  slug: 'controle-ps4-sem-fio-bluetooth',
  preco: 129.9,
  imagemPrincipal: null,
  categoria: { id: 3, nome: 'Games e controles', slug: 'games-e-controles' },
  disponivel: true,
};

describe('CardProduto', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardProduto],
      providers: [
        provideRouter([]),
        { provide: MODO_COMPRA, useValue: 'site' },
        provideLocalePtBr(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  it('no formato antigo, mostra nome, categoria, preço em reais e link da página do produto', async () => {
    TestBed.overrideProvider(MODO_DETALHE_PRODUTO, { useValue: 'pagina' });
    const fixture = TestBed.createComponent(CardProduto);
    fixture.componentRef.setInput('produto', controle);
    await fixture.whenStable();

    const card = fixture.nativeElement as HTMLElement;
    expect(card.querySelector('.card__nome')?.textContent).toContain('Controle PS4');
    expect(card.querySelector('.card__categoria')?.textContent).toContain('Games e controles');
    expect(card.querySelector('.card__preco')?.textContent?.replace(/\s/g, ' ')).toContain(
      'R$ 129,90',
    );
    expect(card.querySelector('a')?.getAttribute('href')).toBe(
      '/produtos/controle-ps4-sem-fio-bluetooth',
    );
    expect(card.querySelector('.card__selo')).toBeNull();
  });

  it('deve mostrar o selo de esgotado', async () => {
    const fixture = TestBed.createComponent(CardProduto);
    fixture.componentRef.setInput('produto', { ...controle, disponivel: false });
    await fixture.whenStable();

    expect(
      (fixture.nativeElement as HTMLElement).querySelector('.card__selo')?.textContent,
    ).toContain('Esgotado');
  });

  it('visitante que clica em Adicionar vai para o login e volta ao produto', async () => {
    localStorage.clear();
    const fixture = TestBed.createComponent(CardProduto);
    fixture.componentRef.setInput('produto', controle);
    await fixture.whenStable();
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    (fixture.nativeElement.querySelector('button.card__acao') as HTMLButtonElement).click();

    expect(navegar).toHaveBeenCalledWith(['/entrar'], {
      queryParams: { retorno: '/produtos/controle-ps4-sem-fio-bluetooth' },
    });
  });

  it('clicar na foto ou no nome abre a janela do produto em vez de mudar de página', async () => {
    const abrir = vi.spyOn(TestBed.inject(JanelaProdutoService), 'abrir').mockReturnValue(null!);
    const fixture = TestBed.createComponent(CardProduto);
    fixture.componentRef.setInput('produto', controle);
    await fixture.whenStable();
    const card = fixture.nativeElement as HTMLElement;

    expect(card.querySelector('a[href^="/produtos"]')).toBeNull();
    (card.querySelector('button.card__nome') as HTMLButtonElement).click();
    (card.querySelector('button.card__imagem') as HTMLButtonElement).click();

    expect(abrir).toHaveBeenCalledTimes(2);
    expect(abrir).toHaveBeenCalledWith(controle);
  });

  it('produto esgotado abre a janela pelo botão Ver detalhes', async () => {
    const abrir = vi.spyOn(TestBed.inject(JanelaProdutoService), 'abrir').mockReturnValue(null!);
    const fixture = TestBed.createComponent(CardProduto);
    fixture.componentRef.setInput('produto', { ...controle, disponivel: false });
    await fixture.whenStable();

    (
      (fixture.nativeElement as HTMLElement).querySelector(
        'button.card__acao--detalhes',
      ) as HTMLButtonElement
    ).click();

    expect(abrir).toHaveBeenCalledWith({ ...controle, disponivel: false });
  });

  it('no modo WhatsApp, visitante adiciona ao carrinho sem fazer login', async () => {
    TestBed.overrideProvider(MODO_COMPRA, { useValue: 'whatsapp' });
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate');
    const fixture = TestBed.createComponent(CardProduto);
    fixture.componentRef.setInput('produto', controle);
    await fixture.whenStable();

    (
      (fixture.nativeElement as HTMLElement).querySelector(
        'button.card__acao:not(.card__acao--detalhes)',
      ) as HTMLButtonElement
    ).click();

    expect(navegar).not.toHaveBeenCalled();
    expect(JSON.parse(localStorage.getItem('inovou.carrinho-whatsapp') ?? '[]')).toEqual([
      expect.objectContaining({ produtoId: controle.id, quantidade: 1 }),
    ]);
  });

  it('no modo WhatsApp, produto sem estoque continua à venda', async () => {
    TestBed.overrideProvider(MODO_COMPRA, { useValue: 'whatsapp' });
    const fixture = TestBed.createComponent(CardProduto);
    fixture.componentRef.setInput('produto', { ...controle, disponivel: false });
    await fixture.whenStable();
    const card = fixture.nativeElement as HTMLElement;

    expect(card.querySelector('.card--esgotado')).toBeNull();
    expect(card.querySelector('button.card__acao:not(.card__acao--detalhes)')).not.toBeNull();
  });

  it('produto esgotado não tem botão de adicionar, só ver detalhes', async () => {
    const fixture = TestBed.createComponent(CardProduto);
    fixture.componentRef.setInput('produto', { ...controle, disponivel: false });
    await fixture.whenStable();
    const card = fixture.nativeElement as HTMLElement;

    expect(card.querySelector('button.card__acao:not(.card__acao--detalhes)')).toBeNull();
    expect(card.querySelector('.card__acao--detalhes')?.textContent).toContain('Ver detalhes');
  });

  it('mostra o selo de desconto, o preço riscado, o preço no Pix e a nota média', async () => {
    const fixture = TestBed.createComponent(CardProduto);
    fixture.componentRef.setInput('produto', {
      ...controle,
      preco: 149.9,
      precoAnterior: 199.9,
      percentualDesconto: 25,
      precoPix: 142.4,
      notaMedia: 4.7,
      totalAvaliacoes: 3,
    });
    await fixture.whenStable();
    const card = fixture.nativeElement as HTMLElement;
    const texto = (seletor: string) =>
      card.querySelector(seletor)?.textContent?.replace(/\s/g, ' ');

    expect(texto('.card__selo')).toContain('-25%');
    expect(texto('.card__preco-anterior')).toContain('R$ 199,90');
    expect(texto('.card__pix')).toContain('ou R$ 142,40 no Pix');
    expect(texto('.card__avaliacao')).toContain('4,7');
    expect(texto('.card__avaliacao')).toContain('(3)');
  });

  it('sem promoção nem avaliações não inventa selo, preço riscado ou estrelas', async () => {
    const fixture = TestBed.createComponent(CardProduto);
    fixture.componentRef.setInput('produto', controle);
    await fixture.whenStable();
    const card = fixture.nativeElement as HTMLElement;

    expect(card.querySelector('.card__selo--desconto')).toBeNull();
    expect(card.querySelector('.card__preco-anterior')).toBeNull();
    expect(card.querySelector('.card__avaliacao')).toBeNull();
  });

  it('o coração guarda e tira o produto dos favoritos', async () => {
    const fixture = TestBed.createComponent(CardProduto);
    fixture.componentRef.setInput('produto', controle);
    await fixture.whenStable();
    const coracao = (fixture.nativeElement as HTMLElement).querySelector(
      '.card__favorito',
    ) as HTMLButtonElement;

    coracao.click();
    await fixture.whenStable();
    expect(coracao.getAttribute('aria-pressed')).toBe('true');
    expect(localStorage.getItem('inovou.favoritos')).toContain('controle-ps4-sem-fio-bluetooth');

    coracao.click();
    await fixture.whenStable();
    expect(coracao.getAttribute('aria-pressed')).toBe('false');
  });
});

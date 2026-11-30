import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideLocalePtBr } from '../../core/locale';
import { CarrinhoWhatsappService } from '../../core/services/carrinho-whatsapp.service';
import { CarrinhoWhatsappPagina } from './carrinho-whatsapp-pagina';

describe('CarrinhoWhatsappPagina', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [CarrinhoWhatsappPagina],
      providers: [provideRouter([]), provideLocalePtBr()],
    }).compileComponents();
  });

  async function abrir(): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(CarrinhoWhatsappPagina);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('mostra o carrinho vazio com link para os produtos', async () => {
    const tela = await abrir();

    expect(tela.textContent).toContain('Seu carrinho está vazio.');
    expect(tela.querySelector('a[href="/produtos"]')).not.toBeNull();
  });

  it('lista os itens com total, preço no Pix e manda tudo pelo WhatsApp', async () => {
    const abrirJanela = vi.spyOn(window, 'open').mockReturnValue(null);
    const carrinho = TestBed.inject(CarrinhoWhatsappService);
    carrinho.adicionar(
      {
        id: 4,
        slug: 'console-portatil-r36s',
        nome: 'Console portátil R36S',
        preco: 329.9,
        imagem: null,
      },
      2,
    );
    const tela = await abrir();

    expect(tela.querySelectorAll('.item')).toHaveLength(1);
    expect(tela.querySelector('.resumo__total')?.textContent?.replace(/\s+/g, ' ')).toContain(
      'R$ 659,80',
    );
    expect(tela.querySelector('.resumo__pix')?.textContent?.replace(/\s+/g, ' ')).toContain(
      'R$ 626,81 no Pix',
    );

    (tela.querySelector('.botao-whatsapp') as HTMLButtonElement).click();

    const [link, alvo] = abrirJanela.mock.calls[0];
    expect(alvo).toBe('_blank');
    const texto = decodeURIComponent(String(link).split('?text=')[1]);
    expect(String(link)).toContain('https://wa.me/559187226520');
    expect(texto).toContain('2x Console portátil R36S - R$ 329,90 cada');
    expect(texto).toContain('Total: R$ 659,80');
    abrirJanela.mockRestore();
  });

  it('muda a quantidade e remove itens', async () => {
    const carrinho = TestBed.inject(CarrinhoWhatsappService);
    carrinho.adicionar({ id: 4, slug: 'r36', nome: 'R36', preco: 100, imagem: null, estoque: 2 });
    const fixture = TestBed.createComponent(CarrinhoWhatsappPagina);
    await fixture.whenStable();
    const tela = fixture.nativeElement as HTMLElement;
    const aumentar = tela.querySelector('[aria-label="Aumentar quantidade"]') as HTMLButtonElement;

    aumentar.click();
    await fixture.whenStable();
    expect(carrinho.quantidadeTotal()).toBe(2);
    expect(aumentar.disabled).toBe(true);

    (tela.querySelector('.item__remover') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(tela.textContent).toContain('Seu carrinho está vazio.');
  });
});

import { TestBed } from '@angular/core/testing';
import { TrocasDevolucoes } from './trocas-devolucoes';

describe('TrocasDevolucoes', () => {
  async function abrir(): Promise<HTMLElement> {
    await TestBed.configureTestingModule({ imports: [TrocasDevolucoes] }).compileComponents();
    const fixture = TestBed.createComponent(TrocasDevolucoes);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('explica o arrependimento em 7 dias, a garantia de 90 dias e o reembolso', async () => {
    const tela = await abrir();
    const texto = tela.textContent?.replace(/\s+/g, ' ') ?? '';

    expect(tela.querySelector('h1')?.textContent).toContain('Trocas e devoluções');
    expect(texto).toContain('7 dias corridos depois que você recebe o produto');
    expect(texto).toContain('garantia de 90 dias');
    expect(texto).toContain('até 30 dias para resolver o defeito');
    expect(texto).toContain('incluindo o frete');
  });

  it('leva para o WhatsApp da loja com uma mensagem pronta', async () => {
    const tela = await abrir();
    const link = tela.querySelector('a.politica__botao') as HTMLAnchorElement;

    expect(link.getAttribute('href')).toContain('https://wa.me/559187226520?text=');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(tela.textContent).toContain('(91) 8722-6520');
  });
});

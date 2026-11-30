import { TestBed } from '@angular/core/testing';
import { Privacidade } from './privacidade';

describe('Privacidade', () => {
  it('explica os dados usados, os direitos e mostra quem é a loja', async () => {
    await TestBed.configureTestingModule({ imports: [Privacidade] }).compileComponents();
    const fixture = TestBed.createComponent(Privacidade);
    await fixture.whenStable();
    const tela = fixture.nativeElement as HTMLElement;
    const texto = tela.textContent?.replace(/\s+/g, ' ') ?? '';

    expect(tela.querySelector('h1')?.textContent).toContain('Política de privacidade');
    expect(texto).toContain('Inovou Store, CNPJ 96.949.857/0001-21, Belém - PA.');
    expect(texto).toContain('Não vendemos nem alugamos seus dados');
    expect(texto).toContain('apagar seus dados');
    expect(tela.querySelector('a.politica__botao')?.getAttribute('href')).toContain(
      'https://wa.me/559187226520?text=',
    );
  });
});

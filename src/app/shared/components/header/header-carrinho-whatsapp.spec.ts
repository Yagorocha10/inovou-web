import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { MODO_COMPRA } from '../../../core/config/vitrine';
import { CarrinhoWhatsappService } from '../../../core/services/carrinho-whatsapp.service';
import { CategoriaService } from '../../../core/services/categoria.service';
import { Header } from './header';

describe('Header no modo de compra pelo WhatsApp', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        { provide: MODO_COMPRA, useValue: 'whatsapp' },
        { provide: CategoriaService, useValue: { listar: () => of([]) } },
      ],
    }).compileComponents();
  });

  it('mostra no carrinho os itens guardados no navegador, mesmo sem login', async () => {
    TestBed.inject(CarrinhoWhatsappService).adicionar(
      { id: 4, slug: 'r36', nome: 'R36', preco: 100, imagem: null },
      3,
    );
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    const tela = fixture.nativeElement as HTMLElement;

    expect(tela.querySelector('a[aria-label="Carrinho, 3 itens"]')?.getAttribute('href')).toBe(
      '/carrinho',
    );
    expect(tela.querySelector('.acoes__badge')?.textContent).toContain('3');
  });

  it('esconde Minha conta e Meus pedidos e mantém os favoritos', async () => {
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    const tela = fixture.nativeElement as HTMLElement;

    expect(tela.querySelector('a[href="/entrar"]')).toBeNull();
    expect(tela.querySelector('a[href="/conta"]')).toBeNull();
    expect(tela.querySelector('a[href="/pedidos"]')).toBeNull();
    expect(tela.querySelector('a[href="/favoritos"]')).not.toBeNull();
  });
});

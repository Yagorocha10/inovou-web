import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { MODO_COMPRA } from './core/config/vitrine';
import { CarrinhoWhatsappPagina } from './features/carrinho/carrinho-whatsapp-pagina';

describe('rotas da compra pelo WhatsApp', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        { provide: MODO_COMPRA, useValue: 'whatsapp' },
      ],
    });
  });

  it('abre o carrinho do WhatsApp sem pedir login', async () => {
    const harness = await RouterTestingHarness.create();

    const pagina = await harness.navigateByUrl('/carrinho');

    expect(pagina).toBeInstanceOf(CarrinhoWhatsappPagina);
  });

  it('manda quem tenta abrir o checkout para o carrinho', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/checkout');

    expect(TestBed.inject(Router).url).toBe('/carrinho');
  });
});

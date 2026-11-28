import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideLocalePtBr } from '../../../core/locale';
import { DepoimentoAdmin } from '../../../core/models/admin';
import { DepoimentosAdmin } from './depoimentos-admin';

const publicado: DepoimentoAdmin = {
  id: 1,
  autor: 'Ana P.',
  produto: 'Fone Bluetooth',
  nota: 5,
  texto: 'Chegou rápido e bem embalado.',
  ativo: true,
  criadoEm: '2026-11-20T10:00:00',
};

const oculto: DepoimentoAdmin = {
  id: 2,
  autor: 'Carlos R.',
  produto: null,
  nota: 4,
  texto: 'Atendimento bom pelo WhatsApp.',
  ativo: false,
  criadoEm: '2026-11-21T10:00:00',
};

describe('DepoimentosAdmin', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<DepoimentosAdmin>;

  async function abrir(lista: DepoimentoAdmin[] = [publicado, oculto]): Promise<HTMLElement> {
    await TestBed.configureTestingModule({
      imports: [DepoimentosAdmin],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideLocalePtBr()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(DepoimentosAdmin);
    fixture.detectChanges();
    TestBed.tick();
    http.expectOne('/api/admin/depoimentos').flush(lista);
    await atualizar();
    return fixture.nativeElement as HTMLElement;
  }

  async function atualizar(): Promise<void> {
    await fixture.whenStable();
    fixture.detectChanges();
  }

  async function responderRecarga(lista: DepoimentoAdmin[]): Promise<void> {
    fixture.detectChanges();
    TestBed.tick();
    http.expectOne('/api/admin/depoimentos').flush(lista);
    await atualizar();
  }

  function preencher(tela: HTMLElement, seletor: string, valor: string): void {
    const campo = tela.querySelector(seletor) as HTMLInputElement | HTMLTextAreaElement;
    campo.value = valor;
    campo.dispatchEvent(new Event('input'));
  }

  const botao = (tela: HTMLElement, rotulo: string) =>
    [...tela.querySelectorAll('button')].find(
      (item) => item.textContent?.trim() === rotulo,
    ) as HTMLButtonElement;

  it('lista os depoimentos e mostra quais estão ocultos', async () => {
    const tela = await abrir();

    const itens = tela.querySelectorAll('.item');
    expect(itens).toHaveLength(2);
    expect(itens[0].textContent).toContain('Chegou rápido e bem embalado.');
    expect(itens[0].textContent).toContain('Comprou Fone Bluetooth');
    expect(itens[0].textContent).toContain('Na página inicial');
    expect(itens[1].textContent).toContain('Oculto');
    expect(itens[1].classList).toContain('item--oculto');
  });

  it('cadastra um depoimento com os textos limpos e recarrega a lista', async () => {
    const tela = await abrir([]);
    expect(tela.textContent).toContain('Nenhum depoimento cadastrado ainda.');

    preencher(tela, 'input[formControlName="autor"]', '  Mariana S. ');
    preencher(tela, 'input[formControlName="produto"]', '   ');
    preencher(tela, 'textarea[formControlName="texto"]', ' O fone é excelente! ');
    (tela.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));

    const requisicao = http.expectOne('/api/admin/depoimentos');
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual({
      autor: 'Mariana S.',
      produto: null,
      nota: 5,
      texto: 'O fone é excelente!',
      ativo: true,
    });
    requisicao.flush({ ...publicado, id: 3 });
    await responderRecarga([{ ...publicado, id: 3 }]);
    expect(tela.querySelectorAll('.item')).toHaveLength(1);
  });

  it('não envia o formulário sem nome e sem depoimento', async () => {
    const tela = await abrir();

    (tela.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    await atualizar();

    http.expectNone((requisicao) => requisicao.method === 'POST');
    expect(tela.textContent).toContain('Informe o nome do cliente');
    expect(tela.textContent).toContain('Escreva o depoimento');
  });

  it('edita um depoimento existente', async () => {
    const tela = await abrir();

    botao(tela.querySelectorAll('.item')[1] as HTMLElement, 'Editar').click();
    await atualizar();
    expect(tela.querySelector('.cartao__titulo')?.textContent).toContain('Editar depoimento');
    expect((tela.querySelector('input[formControlName="autor"]') as HTMLInputElement).value).toBe(
      'Carlos R.',
    );
    preencher(tela, 'textarea[formControlName="texto"]', 'Atendimento ótimo pelo WhatsApp.');
    (tela.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));

    const requisicao = http.expectOne('/api/admin/depoimentos/2');
    expect(requisicao.request.method).toBe('PUT');
    expect(requisicao.request.body.texto).toBe('Atendimento ótimo pelo WhatsApp.');
    expect(requisicao.request.body.ativo).toBe(false);
    requisicao.flush({ ...oculto, texto: 'Atendimento ótimo pelo WhatsApp.' });
    await responderRecarga([publicado, oculto]);
    expect(tela.querySelector('.cartao__titulo')?.textContent).toContain('Novo depoimento');
  });

  it('mostra ou oculta um depoimento com um clique', async () => {
    const tela = await abrir();

    botao(tela.querySelectorAll('.item')[0] as HTMLElement, 'Ocultar').click();

    const requisicao = http.expectOne('/api/admin/depoimentos/1');
    expect(requisicao.request.method).toBe('PUT');
    expect(requisicao.request.body).toEqual({
      autor: 'Ana P.',
      produto: 'Fone Bluetooth',
      nota: 5,
      texto: 'Chegou rápido e bem embalado.',
      ativo: false,
    });
    requisicao.flush({ ...publicado, ativo: false });
    await responderRecarga([{ ...publicado, ativo: false }, oculto]);
    expect(tela.querySelectorAll('.item')[0].textContent).toContain('Oculto');
  });

  it('pede confirmação antes de excluir', async () => {
    const tela = await abrir();
    const primeiro = () => tela.querySelectorAll('.item')[0] as HTMLElement;

    botao(primeiro(), 'Excluir').click();
    await atualizar();
    http.expectNone((requisicao) => requisicao.method === 'DELETE');
    expect(primeiro().textContent).toContain('Excluir este depoimento?');

    botao(primeiro(), 'Sim, excluir').click();
    const requisicao = http.expectOne('/api/admin/depoimentos/1');
    expect(requisicao.request.method).toBe('DELETE');
    requisicao.flush(null);
    await responderRecarga([oculto]);
    expect(tela.querySelectorAll('.item')).toHaveLength(1);
  });
});

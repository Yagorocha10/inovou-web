import { InjectionToken } from '@angular/core';

export type ModoDetalheProduto = 'janela' | 'pagina';

export const MODO_DETALHE_PRODUTO = new InjectionToken<ModoDetalheProduto>('MODO_DETALHE_PRODUTO', {
  providedIn: 'root',
  factory: () => 'janela',
});

export type ModoCompra = 'whatsapp' | 'site';

export const MODO_COMPRA = new InjectionToken<ModoCompra>('MODO_COMPRA', {
  providedIn: 'root',
  factory: () => 'whatsapp',
});

export const WHATSAPP_LOJA = '559187226520';

export const DADOS_DA_LOJA = {
  nome: 'Inovou Store',
  documento: 'CNPJ 96.949.857/0001-21',
  cidade: 'Belém - PA',
};

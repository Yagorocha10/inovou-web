import { InjectionToken } from '@angular/core';

export type ModoDetalheProduto = 'janela' | 'pagina';

export const MODO_DETALHE_PRODUTO = new InjectionToken<ModoDetalheProduto>('MODO_DETALHE_PRODUTO', {
  providedIn: 'root',
  factory: () => 'janela',
});

import { Component } from '@angular/core';
import { WHATSAPP_LOJA } from '../../../core/config/vitrine';
import { linkDoWhatsapp } from '../../../core/pedido-whatsapp';
import { IconeWhatsapp } from '../../../shared/components/icone-whatsapp/icone-whatsapp';

@Component({
  selector: 'app-trocas-devolucoes',
  imports: [IconeWhatsapp],
  templateUrl: './trocas-devolucoes.html',
  styleUrl: './trocas-devolucoes.scss',
})
export class TrocasDevolucoes {
  protected readonly telefone = `(${WHATSAPP_LOJA.slice(2, 4)}) ${WHATSAPP_LOJA.slice(4, 8)}-${WHATSAPP_LOJA.slice(8)}`;
  protected readonly linkWhatsapp = linkDoWhatsapp(
    'Olá! Quero pedir uma troca ou devolução. Meu pedido foi:',
  );
}

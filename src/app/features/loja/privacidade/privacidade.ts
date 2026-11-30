import { Component } from '@angular/core';
import { DADOS_DA_LOJA } from '../../../core/config/vitrine';
import { linkDoWhatsapp } from '../../../core/pedido-whatsapp';
import { IconeWhatsapp } from '../../../shared/components/icone-whatsapp/icone-whatsapp';

@Component({
  selector: 'app-privacidade',
  imports: [IconeWhatsapp],
  templateUrl: './privacidade.html',
  styleUrl: '../trocas-devolucoes/trocas-devolucoes.scss',
})
export class Privacidade {
  protected readonly loja = DADOS_DA_LOJA;
  protected readonly linkWhatsapp = linkDoWhatsapp(
    'Olá! Quero fazer um pedido sobre os meus dados pessoais:',
  );
}

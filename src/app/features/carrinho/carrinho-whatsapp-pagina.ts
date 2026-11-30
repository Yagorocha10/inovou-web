import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { IconeWhatsapp } from '../../shared/components/icone-whatsapp/icone-whatsapp';
import { abrirWhatsapp, mensagemDoPedido, totalNoPix } from '../../core/pedido-whatsapp';
import {
  CarrinhoWhatsappService,
  ItemCarrinhoWhatsapp,
} from '../../core/services/carrinho-whatsapp.service';

@Component({
  selector: 'app-carrinho-whatsapp-pagina',
  imports: [CurrencyPipe, IconeWhatsapp, MatIconModule, RouterLink],
  templateUrl: './carrinho-whatsapp-pagina.html',
  styleUrls: ['./carrinho-pagina.scss', './carrinho-whatsapp-pagina.scss'],
})
export class CarrinhoWhatsappPagina {
  protected readonly carrinho = inject(CarrinhoWhatsappService);
  protected readonly itens = this.carrinho.itens;
  protected readonly total = this.carrinho.total;
  protected readonly totalPix = computed(() => totalNoPix(this.total()));

  protected alterarQuantidade(item: ItemCarrinhoWhatsapp, delta: number): void {
    this.carrinho.alterarQuantidade(item.produtoId, item.quantidade + delta);
  }

  protected remover(item: ItemCarrinhoWhatsapp): void {
    this.carrinho.remover(item.produtoId);
  }

  protected esvaziar(): void {
    this.carrinho.esvaziar();
  }

  protected finalizarPeloWhatsapp(): void {
    if (this.itens().length === 0) {
      return;
    }
    abrirWhatsapp(mensagemDoPedido(this.itens(), window.location.origin));
  }
}

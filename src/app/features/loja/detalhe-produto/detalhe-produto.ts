import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MODO_COMPRA } from '../../../core/config/vitrine';
import { mensagemDeErro } from '../../../core/erro-api';
import { abrirWhatsapp, mensagemDoPedido } from '../../../core/pedido-whatsapp';
import { AuthService } from '../../../core/services/auth.service';
import { CarrinhoWhatsappService } from '../../../core/services/carrinho-whatsapp.service';
import { CarrinhoService } from '../../../core/services/carrinho.service';
import { ProdutoService } from '../../../core/services/produto.service';
import { IconeWhatsapp } from '../../../shared/components/icone-whatsapp/icone-whatsapp';
import { AvaliacoesProduto } from './avaliacoes-produto/avaliacoes-produto';

const WHATSAPP_LOJA = '559187226520';
const QUANTIDADE_MAXIMA = 99;

@Component({
  selector: 'app-detalhe-produto',
  imports: [RouterLink, CurrencyPipe, DecimalPipe, MatIconModule, AvaliacoesProduto, IconeWhatsapp],
  templateUrl: './detalhe-produto.html',
  styleUrl: './detalhe-produto.scss',
})
export class DetalheProduto {
  private readonly produtoService = inject(ProdutoService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly title = inject(Title);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly carrinho = inject(CarrinhoService);
  private readonly carrinhoWhatsapp = inject(CarrinhoWhatsappService);
  protected readonly compraPeloWhatsapp = inject(MODO_COMPRA) === 'whatsapp';
  protected readonly disponivel = computed(
    () => this.compraPeloWhatsapp || (this.produto.hasValue() && this.produto.value().disponivel),
  );
  protected readonly limiteDeQuantidade = computed(() => {
    if (this.compraPeloWhatsapp) {
      return QUANTIDADE_MAXIMA;
    }
    return this.produto.hasValue() ? Math.max(this.produto.value().estoque, 1) : 1;
  });

  readonly slug = input.required<string>();

  protected readonly produto = rxResource({
    params: () => this.slug(),
    stream: ({ params }) => this.produtoService.detalhar(params),
  });

  protected readonly imagemSelecionada = signal(0);
  protected readonly quantidade = signal(1);
  protected readonly adicionando = signal(false);
  protected readonly comprando = signal(false);

  protected readonly naoEncontrado = computed(() => {
    const erro = this.produto.error() as { cause?: unknown } | undefined;
    const causa = erro?.cause ?? erro;
    return causa instanceof HttpErrorResponse && causa.status === 404;
  });

  protected readonly linkWhatsApp = computed(() => {
    const nome = this.produto.hasValue() ? this.produto.value().nome : '';
    const texto = encodeURIComponent(`Olá! Tenho interesse no produto: ${nome}`);
    return `https://wa.me/${WHATSAPP_LOJA}?text=${texto}`;
  });

  constructor() {
    effect(() => {
      if (this.produto.hasValue()) {
        const produto = this.produto.value();
        this.title.setTitle(`${produto.nome} | Inovou Store`);
        this.imagemSelecionada.set(0);
        this.quantidade.set(1);
      }
    });
  }

  protected irParaAvaliacoes(evento: Event): void {
    evento.preventDefault();
    document.getElementById('avaliacoes')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  protected alterarQuantidade(delta: number): void {
    this.quantidade.update((atual) =>
      Math.min(Math.max(atual + delta, 1), this.limiteDeQuantidade()),
    );
  }

  protected adicionarAoCarrinho(): void {
    if (this.compraPeloWhatsapp) {
      if (!this.produto.hasValue()) {
        return;
      }
      const produto = this.produto.value();
      this.carrinhoWhatsapp.adicionar(
        {
          id: produto.id,
          slug: produto.slug,
          nome: produto.nome,
          preco: produto.preco,
          imagem: produto.imagens[0] ?? null,
          estoque: null,
        },
        this.quantidade(),
      );
      this.avisarAdicionado();
      return;
    }
    if (!this.podeComprar()) {
      return;
    }
    this.adicionando.set(true);
    this.carrinho.adicionar(this.produto.value()!.id, this.quantidade()).subscribe({
      next: () => {
        this.adicionando.set(false);
        this.avisarAdicionado();
      },
      error: (falha: unknown) => {
        this.adicionando.set(false);
        this.avisarErro(falha, 'Não foi possível adicionar ao carrinho.');
      },
    });
  }

  protected comprarAgora(): void {
    if (this.compraPeloWhatsapp) {
      if (!this.produto.hasValue()) {
        return;
      }
      const produto = this.produto.value();
      abrirWhatsapp(
        mensagemDoPedido(
          [
            {
              nome: produto.nome,
              slug: produto.slug,
              preco: produto.preco,
              quantidade: this.quantidade(),
            },
          ],
          window.location.origin,
        ),
      );
      return;
    }
    if (!this.podeComprar()) {
      return;
    }
    this.comprando.set(true);
    this.carrinho.adicionar(this.produto.value()!.id, this.quantidade()).subscribe({
      next: () => {
        this.comprando.set(false);
        this.router.navigate(['/checkout']);
      },
      error: (falha: unknown) => {
        this.comprando.set(false);
        this.avisarErro(falha, 'Não foi possível iniciar a compra.');
      },
    });
  }

  private podeComprar(): boolean {
    if (!this.auth.logado()) {
      this.router.navigate(['/entrar'], { queryParams: { retorno: `/produtos/${this.slug()}` } });
      return false;
    }
    return this.produto.hasValue();
  }

  private avisarAdicionado(): void {
    this.snackBar
      .open('Produto adicionado ao carrinho', 'Ver carrinho', { duration: 4000 })
      .onAction()
      .subscribe(() => this.router.navigate(['/carrinho']));
  }

  private avisarErro(falha: unknown, padrao: string): void {
    this.snackBar.open(mensagemDeErro(falha, padrao), 'OK', { duration: 5000 });
  }
}

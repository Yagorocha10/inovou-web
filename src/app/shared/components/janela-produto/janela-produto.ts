import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, RouterLink } from '@angular/router';
import { mensagemDeErro } from '../../../core/erro-api';
import { ProdutoResumo } from '../../../core/models/catalogo';
import { AuthService } from '../../../core/services/auth.service';
import { CarrinhoService } from '../../../core/services/carrinho.service';
import { FavoritosService } from '../../../core/services/favoritos.service';
import { ProdutoService } from '../../../core/services/produto.service';

const WHATSAPP_LOJA = '559187226520';

@Component({
  selector: 'app-janela-produto',
  imports: [CurrencyPipe, DecimalPipe, RouterLink],
  templateUrl: './janela-produto.html',
  styleUrl: './janela-produto.scss',
})
export class JanelaProduto {
  private readonly janela = inject<DialogRef<void, JanelaProduto>>(DialogRef);
  private readonly produtoService = inject(ProdutoService);
  private readonly carrinho = inject(CarrinhoService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);
  protected readonly favoritos = inject(FavoritosService);

  protected readonly produto = inject<ProdutoResumo>(DIALOG_DATA);

  protected readonly detalhe = rxResource({
    params: () => this.produto.slug,
    stream: ({ params }) => this.produtoService.detalhar(params),
  });

  private readonly carregado = computed(() =>
    this.detalhe.hasValue() ? this.detalhe.value() : undefined,
  );

  protected readonly imagem = computed(
    () => this.carregado()?.imagens?.[0] ?? this.produto.imagemPrincipal ?? null,
  );
  protected readonly preco = computed(() => this.carregado()?.preco ?? this.produto.preco);
  protected readonly precoAnterior = computed(() =>
    this.carregado() ? this.carregado()!.precoAnterior : this.produto.precoAnterior,
  );
  protected readonly precoPix = computed(
    () => this.carregado()?.precoPix ?? this.produto.precoPix ?? null,
  );
  protected readonly desconto = computed(() =>
    this.precoAnterior()
      ? (this.carregado()?.percentualDesconto ?? this.produto.percentualDesconto ?? 0)
      : 0,
  );
  protected readonly disponivel = computed(
    () => this.carregado()?.disponivel ?? this.produto.disponivel,
  );
  protected readonly nota = computed(
    () => this.carregado()?.notaMedia ?? this.produto.notaMedia ?? null,
  );
  protected readonly totalAvaliacoes = computed(
    () => this.carregado()?.totalAvaliacoes ?? this.produto.totalAvaliacoes ?? 0,
  );
  protected readonly temAvaliacoes = computed(() => !!this.nota() && this.totalAvaliacoes() > 0);
  protected readonly vendidos = computed(() => this.carregado()?.totalVendidos ?? 0);
  protected readonly descricao = computed(() => this.carregado()?.descricao?.trim() ?? '');
  protected readonly caracteristicas = computed(() => this.carregado()?.caracteristicas ?? []);
  protected readonly maximo = computed(() => Math.max(this.carregado()?.estoque ?? 1, 1));

  protected readonly favorito = computed(() => this.favoritos.ehFavorito(this.produto.slug));
  protected readonly quantidade = signal(1);
  protected readonly adicionando = signal(false);
  protected readonly comprando = signal(false);
  protected readonly ocupado = computed(() => this.adicionando() || this.comprando());

  protected readonly linkWhatsApp = computed(() => {
    const texto = encodeURIComponent(`Olá! Tenho interesse no produto: ${this.produto.nome}`);
    return `https://wa.me/${WHATSAPP_LOJA}?text=${texto}`;
  });

  protected fechar(): void {
    this.janela.close();
  }

  protected alterarQuantidade(delta: number): void {
    this.quantidade.update((atual) => Math.min(Math.max(atual + delta, 1), this.maximo()));
  }

  protected adicionarAoCarrinho(): void {
    if (!this.podeComprar()) {
      return;
    }
    this.adicionando.set(true);
    this.carrinho.adicionar(this.produto.id, this.quantidade()).subscribe({
      next: () => {
        this.adicionando.set(false);
        this.fechar();
        this.snackBar
          .open('Produto adicionado ao carrinho', 'Ver carrinho', { duration: 4000 })
          .onAction()
          .subscribe(() => this.router.navigate(['/carrinho']));
      },
      error: (falha: unknown) => {
        this.adicionando.set(false);
        this.avisarErro(falha, 'Não foi possível adicionar ao carrinho.');
      },
    });
  }

  protected comprarAgora(): void {
    if (!this.podeComprar()) {
      return;
    }
    this.comprando.set(true);
    this.carrinho.adicionar(this.produto.id, this.quantidade()).subscribe({
      next: () => {
        this.comprando.set(false);
        this.fechar();
        this.router.navigate(['/checkout']);
      },
      error: (falha: unknown) => {
        this.comprando.set(false);
        this.avisarErro(falha, 'Não foi possível iniciar a compra.');
      },
    });
  }

  private podeComprar(): boolean {
    if (this.auth.logado()) {
      return true;
    }
    this.fechar();
    this.router.navigate(['/entrar'], { queryParams: { retorno: this.router.url } });
    return false;
  }

  private avisarErro(falha: unknown, padrao: string): void {
    this.snackBar.open(mensagemDeErro(falha, padrao), 'OK', { duration: 5000 });
  }
}

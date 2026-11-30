import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, RouterLink } from '@angular/router';
import { MODO_COMPRA, WHATSAPP_LOJA } from '../../../core/config/vitrine';
import { mensagemDeErro } from '../../../core/erro-api';
import { abrirWhatsapp, mensagemDoPedido } from '../../../core/pedido-whatsapp';
import { ProdutoResumo } from '../../../core/models/catalogo';
import { AuthService } from '../../../core/services/auth.service';
import { CarrinhoWhatsappService } from '../../../core/services/carrinho-whatsapp.service';
import { CarrinhoService } from '../../../core/services/carrinho.service';
import { FavoritosService } from '../../../core/services/favoritos.service';
import { ProdutoService } from '../../../core/services/produto.service';
import { IconeWhatsapp } from '../icone-whatsapp/icone-whatsapp';

const QUANTIDADE_MAXIMA = 99;

@Component({
  selector: 'app-janela-produto',
  imports: [CurrencyPipe, DecimalPipe, IconeWhatsapp, RouterLink],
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
  private readonly carrinhoWhatsapp = inject(CarrinhoWhatsappService);
  protected readonly compraPeloWhatsapp = inject(MODO_COMPRA) === 'whatsapp';
  protected readonly favoritos = inject(FavoritosService);

  protected readonly produto = inject<ProdutoResumo>(DIALOG_DATA);

  protected readonly detalhe = rxResource({
    params: () => this.produto.slug,
    stream: ({ params }) => this.produtoService.detalhar(params),
  });

  private readonly carregado = computed(() =>
    this.detalhe.hasValue() ? this.detalhe.value() : undefined,
  );

  private readonly trilho = viewChild<ElementRef<HTMLElement>>('trilho');

  protected readonly fotos = computed(() => {
    const doDetalhe = this.carregado()?.imagens ?? [];
    if (doDetalhe.length > 0) {
      return doDetalhe;
    }
    return this.produto.imagemPrincipal ? [this.produto.imagemPrincipal] : [];
  });
  protected readonly fotoAtual = signal(0);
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
    () => this.compraPeloWhatsapp || (this.carregado()?.disponivel ?? this.produto.disponivel),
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
  protected readonly maximo = computed(() =>
    this.compraPeloWhatsapp ? QUANTIDADE_MAXIMA : Math.max(this.carregado()?.estoque ?? 1, 1),
  );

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

  protected irPara(indice: number): void {
    const total = this.fotos().length;
    if (total === 0) {
      return;
    }
    const destino = Math.min(Math.max(indice, 0), total - 1);
    this.fotoAtual.set(destino);
    const trilho = this.trilho()?.nativeElement;
    if (!trilho) {
      return;
    }
    const esquerda = destino * trilho.clientWidth;
    if (typeof trilho.scrollTo === 'function') {
      trilho.scrollTo({ left: esquerda, behavior: this.semAnimacao() ? 'auto' : 'smooth' });
    } else {
      trilho.scrollLeft = esquerda;
    }
  }

  protected aoRolarFotos(): void {
    const trilho = this.trilho()?.nativeElement;
    if (!trilho || trilho.clientWidth === 0) {
      return;
    }
    const indice = Math.min(
      Math.round(trilho.scrollLeft / trilho.clientWidth),
      this.fotos().length - 1,
    );
    if (indice !== this.fotoAtual()) {
      this.fotoAtual.set(indice);
    }
  }

  protected aoTeclarNasFotos(evento: KeyboardEvent): void {
    if (evento.key === 'ArrowRight') {
      evento.preventDefault();
      this.irPara(this.fotoAtual() + 1);
    } else if (evento.key === 'ArrowLeft') {
      evento.preventDefault();
      this.irPara(this.fotoAtual() - 1);
    }
  }

  protected alterarQuantidade(delta: number): void {
    this.quantidade.update((atual) => Math.min(Math.max(atual + delta, 1), this.maximo()));
  }

  protected adicionarAoCarrinho(): void {
    if (this.compraPeloWhatsapp) {
      this.carrinhoWhatsapp.adicionar(this.produtoParaCarrinho(), this.quantidade());
      this.fechar();
      this.avisarAdicionado();
      return;
    }
    if (!this.podeComprar()) {
      return;
    }
    this.adicionando.set(true);
    this.carrinho.adicionar(this.produto.id, this.quantidade()).subscribe({
      next: () => {
        this.adicionando.set(false);
        this.fechar();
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
      const produto = this.produtoParaCarrinho();
      abrirWhatsapp(
        mensagemDoPedido([{ ...produto, quantidade: this.quantidade() }], window.location.origin),
      );
      return;
    }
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

  private produtoParaCarrinho() {
    return {
      id: this.produto.id,
      slug: this.produto.slug,
      nome: this.produto.nome,
      preco: this.preco(),
      imagem: this.fotos()[0] ?? null,
      estoque: null,
    };
  }

  private avisarAdicionado(): void {
    this.snackBar
      .open('Produto adicionado ao carrinho', 'Ver carrinho', { duration: 4000 })
      .onAction()
      .subscribe(() => this.router.navigate(['/carrinho']));
  }

  private podeComprar(): boolean {
    if (this.auth.logado()) {
      return true;
    }
    this.fechar();
    this.router.navigate(['/entrar'], { queryParams: { retorno: this.router.url } });
    return false;
  }

  private semAnimacao(): boolean {
    return (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  private avisarErro(falha: unknown, padrao: string): void {
    this.snackBar.open(mensagemDeErro(falha, padrao), 'OK', { duration: 5000 });
  }
}

import { Injectable, computed, signal } from '@angular/core';
import { totalDoPedido } from '../pedido-whatsapp';

export interface ItemCarrinhoWhatsapp {
  produtoId: number;
  slug: string;
  nome: string;
  preco: number;
  imagem: string | null;
  quantidade: number;
  estoque: number | null;
}

export interface ProdutoParaCarrinho {
  id: number;
  slug: string;
  nome: string;
  preco: number;
  imagem: string | null;
  estoque?: number | null;
}

const CHAVE = 'inovou.carrinho-whatsapp';
const MAXIMO_POR_ITEM = 99;

@Injectable({ providedIn: 'root' })
export class CarrinhoWhatsappService {
  private readonly estado = signal<ItemCarrinhoWhatsapp[]>(lerGuardado());

  readonly itens = this.estado.asReadonly();
  readonly quantidadeTotal = computed(() =>
    this.estado().reduce((soma, item) => soma + item.quantidade, 0),
  );
  readonly total = computed(() => totalDoPedido(this.estado()));

  adicionar(produto: ProdutoParaCarrinho, quantidade = 1): void {
    const estoque = produto.estoque ?? null;
    const atual = this.estado().find((item) => item.produtoId === produto.id);
    const desejada = (atual?.quantidade ?? 0) + Math.max(quantidade, 1);
    const item: ItemCarrinhoWhatsapp = {
      produtoId: produto.id,
      slug: produto.slug,
      nome: produto.nome,
      preco: produto.preco,
      imagem: produto.imagem,
      estoque: estoque ?? atual?.estoque ?? null,
      quantidade: 0,
    };
    item.quantidade = limitar(desejada, item.estoque);
    this.salvar(
      atual
        ? this.estado().map((existente) => (existente.produtoId === produto.id ? item : existente))
        : [...this.estado(), item],
    );
  }

  alterarQuantidade(produtoId: number, quantidade: number): void {
    if (quantidade <= 0) {
      this.remover(produtoId);
      return;
    }
    this.salvar(
      this.estado().map((item) =>
        item.produtoId === produtoId
          ? { ...item, quantidade: limitar(quantidade, item.estoque) }
          : item,
      ),
    );
  }

  remover(produtoId: number): void {
    this.salvar(this.estado().filter((item) => item.produtoId !== produtoId));
  }

  esvaziar(): void {
    this.salvar([]);
  }

  limiteDe(item: ItemCarrinhoWhatsapp): number {
    return item.estoque && item.estoque > 0
      ? Math.min(item.estoque, MAXIMO_POR_ITEM)
      : MAXIMO_POR_ITEM;
  }

  private salvar(itens: ItemCarrinhoWhatsapp[]): void {
    this.estado.set(itens);
    try {
      localStorage.setItem(CHAVE, JSON.stringify(itens));
    } catch {
      return;
    }
  }
}

function limitar(quantidade: number, estoque: number | null): number {
  const teto = estoque && estoque > 0 ? Math.min(estoque, MAXIMO_POR_ITEM) : MAXIMO_POR_ITEM;
  return Math.min(Math.max(Math.round(quantidade), 1), teto);
}

function lerGuardado(): ItemCarrinhoWhatsapp[] {
  try {
    const bruto = JSON.parse(localStorage.getItem(CHAVE) ?? '[]');
    if (!Array.isArray(bruto)) {
      return [];
    }
    return bruto.filter(
      (item): item is ItemCarrinhoWhatsapp =>
        typeof item?.produtoId === 'number' &&
        typeof item?.slug === 'string' &&
        typeof item?.nome === 'string' &&
        typeof item?.preco === 'number' &&
        typeof item?.quantidade === 'number' &&
        item.quantidade > 0,
    );
  } catch {
    return [];
  }
}

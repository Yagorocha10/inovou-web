import { inject } from '@angular/core';
import { Router, Routes, UrlTree } from '@angular/router';
import { MODO_COMPRA } from './core/config/vitrine';
import { adminGuard, authGuard, visitanteGuard } from './core/guards/auth.guards';
import { alteracoesNaoSalvasGuard } from './core/guards/alteracoes-nao-salvas.guard';

function compraPeloWhatsapp(): boolean {
  return inject(MODO_COMPRA) === 'whatsapp';
}

function checkoutSoComCompraNoSite(): boolean | UrlTree {
  return compraPeloWhatsapp() ? inject(Router).parseUrl('/carrinho') : true;
}

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/loja/home/home').then((m) => m.Home),
    title: 'Inovou Store',
  },
  {
    path: 'produtos',
    loadComponent: () => import('./features/loja/catalogo/catalogo').then((m) => m.Catalogo),
    title: 'Produtos | Inovou Store',
  },
  {
    path: 'produtos/:slug',
    loadComponent: () =>
      import('./features/loja/detalhe-produto/detalhe-produto').then((m) => m.DetalheProduto),
    title: 'Produto | Inovou Store',
  },
  {
    path: 'trocas-e-devolucoes',
    loadComponent: () =>
      import('./features/loja/trocas-devolucoes/trocas-devolucoes').then((m) => m.TrocasDevolucoes),
    title: 'Trocas e devoluções | Inovou Store',
  },
  {
    path: 'privacidade',
    loadComponent: () =>
      import('./features/loja/privacidade/privacidade').then((m) => m.Privacidade),
    title: 'Política de privacidade | Inovou Store',
  },
  {
    path: 'favoritos',
    loadComponent: () => import('./features/loja/favoritos/favoritos').then((m) => m.Favoritos),
    title: 'Favoritos | Inovou Store',
  },
  {
    path: 'entrar',
    canActivate: [visitanteGuard],
    loadComponent: () => import('./features/conta/entrar/entrar').then((m) => m.Entrar),
    title: 'Entrar | Inovou Store',
  },
  {
    path: 'cadastro',
    canActivate: [visitanteGuard],
    loadComponent: () => import('./features/conta/cadastro/cadastro').then((m) => m.Cadastro),
    title: 'Criar conta | Inovou Store',
  },
  {
    path: 'conta',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/conta/minha-conta/minha-conta').then((m) => m.MinhaConta),
    title: 'Minha conta | Inovou Store',
  },
  {
    path: 'carrinho',
    canMatch: [compraPeloWhatsapp],
    loadComponent: () =>
      import('./features/carrinho/carrinho-whatsapp-pagina').then((m) => m.CarrinhoWhatsappPagina),
    title: 'Carrinho | Inovou Store',
  },
  {
    path: 'carrinho',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/carrinho/carrinho-pagina').then((m) => m.CarrinhoPagina),
    title: 'Carrinho | Inovou Store',
  },
  {
    path: 'checkout',
    canMatch: [checkoutSoComCompraNoSite],
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/checkout/checkout-pagina/checkout-pagina').then((m) => m.CheckoutPagina),
    title: 'Checkout | Inovou Store',
  },
  {
    path: 'pedidos',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/pedidos/meus-pedidos/meus-pedidos').then((m) => m.MeusPedidos),
    title: 'Meus pedidos | Inovou Store',
  },
  {
    path: 'pedidos/:id/confirmado',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/pedidos/pedido-confirmado/pedido-confirmado').then(
        (m) => m.PedidoConfirmado,
      ),
    title: 'Pedido confirmado | Inovou Store',
  },
  {
    path: 'pedidos/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/pedidos/detalhe-pedido/detalhe-pedido').then((m) => m.DetalhePedido),
    title: 'Detalhes do pedido | Inovou Store',
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./features/admin/layout/admin-layout').then((m) => m.AdminLayout),
    children: [
      {
        path: '',
        loadComponent: () => import('./features/admin/painel/painel').then((m) => m.Painel),
        title: 'Painel administrativo | Inovou Store',
      },
      {
        path: 'produtos',
        loadComponent: () =>
          import('./features/admin/produtos/lista-produtos-admin').then(
            (m) => m.ListaProdutosAdmin,
          ),
        title: 'Produtos | Admin | Inovou Store',
      },
      {
        path: 'produtos/novo',
        loadComponent: () =>
          import('./features/admin/produtos/novo-produto-admin').then((m) => m.NovoProdutoAdmin),
        canDeactivate: [alteracoesNaoSalvasGuard],
        title: 'Novo produto | Admin | Inovou Store',
      },
      {
        path: 'produtos/:id',
        loadComponent: () =>
          import('./features/admin/produtos/editar-produto-admin').then(
            (m) => m.EditarProdutoAdmin,
          ),
        canDeactivate: [alteracoesNaoSalvasGuard],
        title: 'Produto | Admin | Inovou Store',
      },
      {
        path: 'depoimentos',
        loadComponent: () =>
          import('./features/admin/depoimentos/depoimentos-admin').then((m) => m.DepoimentosAdmin),
        title: 'Depoimentos | Admin | Inovou Store',
      },
      {
        path: 'pedidos',
        loadComponent: () =>
          import('./features/admin/pedidos/lista-pedidos-admin').then((m) => m.ListaPedidosAdmin),
        title: 'Pedidos | Admin | Inovou Store',
      },
      {
        path: 'pedidos/:id',
        loadComponent: () =>
          import('./features/admin/pedidos/detalhe-pedido-admin').then((m) => m.DetalhePedidoAdmin),
        title: 'Detalhe do pedido | Admin | Inovou Store',
      },
      {
        path: '**',
        loadComponent: () =>
          import('./features/admin/nao-encontrado-admin').then((m) => m.NaoEncontradoAdmin),
        title: 'Página não encontrada | Admin | Inovou Store',
      },
    ],
  },
  { path: '**', redirectTo: '' },
];

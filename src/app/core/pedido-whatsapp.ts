import { WHATSAPP_LOJA } from './config/vitrine';

export interface ItemDoPedidoWhatsapp {
  nome: string;
  slug: string;
  preco: number;
  quantidade: number;
}

const PERCENTUAL_PIX = 5;
const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function emReais(valor: number): string {
  return moeda.format(valor).replace(/ /g, ' ');
}

export function totalDoPedido(itens: ItemDoPedidoWhatsapp[]): number {
  const centavos = itens.reduce(
    (soma, item) => soma + Math.round(item.preco * 100) * item.quantidade,
    0,
  );
  return centavos / 100;
}

export function totalNoPix(total: number): number {
  const centavos = Math.round(total * 100);
  const desconto = Math.round((centavos * PERCENTUAL_PIX) / 100);
  return (centavos - desconto) / 100;
}

export function mensagemDoPedido(itens: ItemDoPedidoWhatsapp[], enderecoDaLoja: string): string {
  const linhas = itens.map((item) => {
    const unidade = `${item.quantidade}x ${item.nome} - ${emReais(item.preco)}`;
    const descricao = item.quantidade > 1 ? `${unidade} cada` : unidade;
    return `• ${descricao}\n  ${enderecoDaLoja}/produtos/${item.slug}`;
  });
  const total = totalDoPedido(itens);
  return [
    'Olá! Quero fazer este pedido pela Inovou Store:',
    '',
    ...linhas,
    '',
    `Total: ${emReais(total)}`,
    `No Pix: ${emReais(totalNoPix(total))} (${PERCENTUAL_PIX}% off)`,
    '',
    'Pode me confirmar a disponibilidade e a entrega?',
  ].join('\n');
}

export function linkDoWhatsapp(texto: string): string {
  return `https://wa.me/${WHATSAPP_LOJA}?text=${encodeURIComponent(texto)}`;
}

export function abrirWhatsapp(texto: string): void {
  window.open(linkDoWhatsapp(texto), '_blank', 'noopener');
}

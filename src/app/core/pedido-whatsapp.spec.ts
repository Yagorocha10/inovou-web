import { linkDoWhatsapp, mensagemDoPedido, totalDoPedido, totalNoPix } from './pedido-whatsapp';

describe('pedido pelo WhatsApp', () => {
  const itens = [
    { nome: 'Console portátil R36S', slug: 'console-portatil-r36s', preco: 329.9, quantidade: 2 },
    { nome: 'Controle PS4', slug: 'controle-ps4', preco: 149.9, quantidade: 1 },
  ];

  it('soma o total em centavos e calcula 5% de desconto no Pix', () => {
    expect(totalDoPedido(itens)).toBe(809.7);
    expect(totalNoPix(809.7)).toBe(769.21);
    expect(totalNoPix(329.9)).toBe(313.4);
  });

  it('monta a mensagem com produtos, quantidades, links e totais', () => {
    const mensagem = mensagemDoPedido(itens, 'https://inovou.com.br');

    expect(mensagem).toBe(
      [
        'Olá! Quero fazer este pedido pela Inovou Store:',
        '',
        '• 2x Console portátil R36S - R$ 329,90 cada',
        '  https://inovou.com.br/produtos/console-portatil-r36s',
        '• 1x Controle PS4 - R$ 149,90',
        '  https://inovou.com.br/produtos/controle-ps4',
        '',
        'Total: R$ 809,70',
        'No Pix: R$ 769,21 (5% off)',
        '',
        'Pode me confirmar a disponibilidade e a entrega?',
      ].join('\n'),
    );
  });

  it('gera o link do WhatsApp da loja com o texto codificado', () => {
    expect(linkDoWhatsapp('Olá! 2x R36S')).toBe(
      'https://wa.me/559187226520?text=Ol%C3%A1!%202x%20R36S',
    );
  });
});

import { FormControl } from '@angular/forms';
import {
  caracteristicasDoTexto,
  caracteristicasValidas,
  comCaracteristicas,
  valoresParaFormulario,
} from './formulario-produto-admin';

describe('características do produto no admin', () => {
  it('transforma cada linha preenchida em uma característica', () => {
    expect(caracteristicasDoTexto('  Tela IPS  \n\n Bateria 3500mAh \n')).toEqual([
      'Tela IPS',
      'Bateria 3500mAh',
    ]);
    expect(caracteristicasDoTexto('')).toEqual([]);
    expect(caracteristicasDoTexto(null)).toEqual([]);
  });

  it('aceita até 6 linhas de até 60 caracteres', () => {
    expect(caracteristicasValidas(new FormControl('a\nb\nc\nd\ne\nf'))).toBeNull();
    expect(caracteristicasValidas(new FormControl('a\nb\nc\nd\ne\nf\ng'))).toEqual({
      caracteristicas: 'Use no máximo 6 linhas.',
    });
    expect(caracteristicasValidas(new FormControl('x'.repeat(61)))).toEqual({
      caracteristicas: 'Cada linha pode ter no máximo 60 caracteres.',
    });
  });

  it('só envia a lista quando há características ou quando é preciso apagar as antigas', () => {
    expect(comCaracteristicas({ nome: 'Fone' }, [])).toEqual({ nome: 'Fone' });
    expect(comCaracteristicas({ nome: 'Fone' }, ['Bluetooth'])).toEqual({
      nome: 'Fone',
      caracteristicas: ['Bluetooth'],
    });
    expect(comCaracteristicas({ nome: 'Fone' }, [], true)).toEqual({
      nome: 'Fone',
      caracteristicas: [],
    });
  });

  it('mostra a lista no formulário com uma característica por linha', () => {
    const valores = valoresParaFormulario({
      nome: 'Fone',
      descricao: '',
      preco: 99.9,
      estoque: 2,
      categoriaId: 1,
      ativo: true,
      caracteristicas: ['Bluetooth 5.3', 'Bateria de 30h'],
    });

    expect(valores.caracteristicas).toBe('Bluetooth 5.3\nBateria de 30h');
  });
});

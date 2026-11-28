import {
  AbstractControl,
  FormControl,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { DadosProduto } from '../../../core/models/admin';

export type FormularioProdutoAdmin = {
  nome: FormControl<string>;
  descricao: FormControl<string>;
  preco: FormControl<number | null>;
  precoAnterior: FormControl<number | null>;
  estoque: FormControl<number | null>;
  categoriaId: FormControl<number | null>;
  ativo: FormControl<boolean>;
  caracteristicas: FormControl<string>;
};

const LIMITE_CARACTERISTICAS = 6;
const TAMANHO_MAXIMO_CARACTERISTICA = 60;

const PRECO_COM_ATE_DUAS_CASAS = /^\d+(\.\d{1,2})?$/;
const ESTOQUE_INTEIRO = /^\d+$/;

export function textoObrigatorioSemEspacos(control: AbstractControl): ValidationErrors | null {
  return typeof control.value === 'string' && control.value.trim() ? null : { required: true };
}

export function criarFormularioProdutoAdmin(
  validarCategoria: ValidatorFn,
): FormGroup<FormularioProdutoAdmin> {
  return new FormGroup<FormularioProdutoAdmin>({
    nome: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, textoObrigatorioSemEspacos, Validators.maxLength(150)],
    }),
    descricao: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(2000)],
    }),
    preco: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(0.01),
      Validators.pattern(PRECO_COM_ATE_DUAS_CASAS),
    ]),
    precoAnterior: new FormControl<number | null>(null, [
      Validators.min(0.01),
      Validators.pattern(PRECO_COM_ATE_DUAS_CASAS),
    ]),
    estoque: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(0),
      Validators.pattern(ESTOQUE_INTEIRO),
    ]),
    categoriaId: new FormControl<number | null>(null, [Validators.required, validarCategoria]),
    ativo: new FormControl(true, { nonNullable: true }),
    caracteristicas: new FormControl('', {
      nonNullable: true,
      validators: [caracteristicasValidas],
    }),
  });
}

export function caracteristicasDoTexto(texto: string | null | undefined): string[] {
  return (texto ?? '')
    .split('\n')
    .map((linha) => linha.trim())
    .filter((linha) => linha.length > 0);
}

export function caracteristicasValidas(control: AbstractControl): ValidationErrors | null {
  const linhas = caracteristicasDoTexto(control.value);
  if (linhas.length > LIMITE_CARACTERISTICAS) {
    return { caracteristicas: `Use no máximo ${LIMITE_CARACTERISTICAS} linhas.` };
  }
  if (linhas.some((linha) => linha.length > TAMANHO_MAXIMO_CARACTERISTICA)) {
    return {
      caracteristicas: `Cada linha pode ter no máximo ${TAMANHO_MAXIMO_CARACTERISTICA} caracteres.`,
    };
  }
  return null;
}

export function comCaracteristicas<T extends object>(
  dados: T,
  caracteristicas: string[],
  incluirSeVazia = false,
): T & { caracteristicas?: string[] } {
  return caracteristicas.length > 0 || incluirSeVazia ? { ...dados, caracteristicas } : dados;
}

export function valoresParaFormulario(dados: DadosProduto) {
  const { caracteristicas, ...resto } = dados;
  return { ...resto, caracteristicas: (caracteristicas ?? []).join('\n') };
}

export function comPrecoAnterior<T extends object>(
  dados: T,
  precoAnterior: number | null | undefined,
): T & { precoAnterior?: number } {
  return precoAnterior === null || precoAnterior === undefined ? dados : { ...dados, precoAnterior };
}

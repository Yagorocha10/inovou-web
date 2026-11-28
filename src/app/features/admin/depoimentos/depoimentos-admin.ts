import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { mensagemDeErro } from '../../../core/erro-api';
import { DadosDepoimento, DepoimentoAdmin } from '../../../core/models/admin';
import { AdminDepoimentosService } from '../../../core/services/admin-depoimentos.service';
import { textoObrigatorioSemEspacos } from '../produtos/formulario-produto-admin';

@Component({
  selector: 'app-depoimentos-admin',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './depoimentos-admin.html',
  styleUrl: './depoimentos-admin.scss',
})
export class DepoimentosAdmin {
  private readonly servico = inject(AdminDepoimentosService);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly depoimentos = rxResource({ stream: () => this.servico.listar() });
  protected readonly emEdicao = signal<DepoimentoAdmin | null>(null);
  protected readonly salvando = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly confirmandoExclusao = signal<number | null>(null);
  protected readonly notas = [5, 4, 3, 2, 1];
  protected readonly cincoEstrelas = [1, 2, 3, 4, 5];

  readonly formulario = new FormGroup({
    autor: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, textoObrigatorioSemEspacos, Validators.maxLength(80)],
    }),
    produto: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(120)] }),
    nota: new FormControl(5, {
      nonNullable: true,
      validators: [Validators.min(1), Validators.max(5)],
    }),
    texto: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, textoObrigatorioSemEspacos, Validators.maxLength(400)],
    }),
    ativo: new FormControl(true, { nonNullable: true }),
  });

  protected campoInvalido(campo: 'autor' | 'produto' | 'texto'): boolean {
    const controle = this.formulario.controls[campo];
    return controle.invalid && (controle.touched || controle.dirty);
  }

  protected salvar(): void {
    if (this.salvando()) {
      return;
    }
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    const valores = this.formulario.getRawValue();
    const dados: DadosDepoimento = {
      autor: valores.autor.trim(),
      produto: valores.produto.trim() || null,
      nota: Number(valores.nota),
      texto: valores.texto.trim(),
      ativo: valores.ativo,
    };
    const atual = this.emEdicao();
    const pedido = atual ? this.servico.atualizar(atual.id, dados) : this.servico.criar(dados);
    this.salvando.set(true);
    this.erro.set(null);
    pedido.subscribe({
      next: () => {
        this.salvando.set(false);
        this.snackBar.open(atual ? 'Depoimento atualizado.' : 'Depoimento cadastrado.', 'OK', {
          duration: 3000,
        });
        this.limparFormulario();
        this.depoimentos.reload();
      },
      error: (falha: unknown) => {
        this.salvando.set(false);
        this.erro.set(mensagemDeErro(falha, 'Não foi possível salvar o depoimento.'));
      },
    });
  }

  protected editar(depoimento: DepoimentoAdmin): void {
    this.emEdicao.set(depoimento);
    this.erro.set(null);
    this.formulario.reset({
      autor: depoimento.autor,
      produto: depoimento.produto ?? '',
      nota: depoimento.nota,
      texto: depoimento.texto,
      ativo: depoimento.ativo,
    });
  }

  protected cancelarEdicao(): void {
    this.limparFormulario();
  }

  protected alternarVisibilidade(depoimento: DepoimentoAdmin): void {
    const { autor, produto, nota, texto } = depoimento;
    this.servico
      .atualizar(depoimento.id, { autor, produto, nota, texto, ativo: !depoimento.ativo })
      .subscribe({
        next: () => this.depoimentos.reload(),
        error: (falha: unknown) =>
          this.snackBar.open(
            mensagemDeErro(falha, 'Não foi possível alterar o depoimento.'),
            'OK',
            {
              duration: 5000,
            },
          ),
      });
  }

  protected pedirExclusao(id: number): void {
    this.confirmandoExclusao.set(id);
  }

  protected desistirDaExclusao(): void {
    this.confirmandoExclusao.set(null);
  }

  protected excluir(depoimento: DepoimentoAdmin): void {
    this.servico.remover(depoimento.id).subscribe({
      next: () => {
        this.confirmandoExclusao.set(null);
        if (this.emEdicao()?.id === depoimento.id) {
          this.limparFormulario();
        }
        this.snackBar.open('Depoimento excluído.', 'OK', { duration: 3000 });
        this.depoimentos.reload();
      },
      error: (falha: unknown) =>
        this.snackBar.open(mensagemDeErro(falha, 'Não foi possível excluir o depoimento.'), 'OK', {
          duration: 5000,
        }),
    });
  }

  private limparFormulario(): void {
    this.emEdicao.set(null);
    this.formulario.reset({ autor: '', produto: '', nota: 5, texto: '', ativo: true });
  }
}

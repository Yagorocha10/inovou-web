import { Dialog, DialogRef } from '@angular/cdk/dialog';
import { inject, Injectable } from '@angular/core';
import { ProdutoResumo } from '../../../core/models/catalogo';
import { JanelaProduto } from './janela-produto';

@Injectable({ providedIn: 'root' })
export class JanelaProdutoService {
  private readonly dialog = inject(Dialog);

  abrir(produto: ProdutoResumo): DialogRef<void, JanelaProduto> {
    return this.dialog.open<void, ProdutoResumo, JanelaProduto>(JanelaProduto, {
      data: produto,
      width: '768px',
      maxWidth: '100vw',
      maxHeight: '92vh',
      panelClass: 'janela-produto-painel',
      backdropClass: 'janela-produto-fundo',
      ariaLabelledBy: 'janela-produto-titulo',
      autoFocus: 'dialog',
      restoreFocus: true,
    });
  }
}

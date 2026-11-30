import { Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { DADOS_DA_LOJA, MODO_COMPRA } from '../../../core/config/vitrine';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, MatIconModule],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  protected readonly anoAtual = new Date().getFullYear();
  protected readonly compraPeloWhatsapp = inject(MODO_COMPRA) === 'whatsapp';
  protected readonly loja = DADOS_DA_LOJA;
}

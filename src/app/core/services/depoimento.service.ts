import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { DepoimentoPublicado } from '../models/catalogo';

@Injectable({ providedIn: 'root' })
export class DepoimentoService {
  private readonly http = inject(HttpClient);

  publicados(limite = 3): Observable<DepoimentoPublicado[]> {
    return this.http.get<DepoimentoPublicado[]>('/api/depoimentos', { params: { limite } });
  }
}

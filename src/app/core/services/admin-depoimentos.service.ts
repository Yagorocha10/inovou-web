import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { DadosDepoimento, DepoimentoAdmin } from '../models/admin';

@Injectable({ providedIn: 'root' })
export class AdminDepoimentosService {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/admin/depoimentos';

  listar(): Observable<DepoimentoAdmin[]> {
    return this.http.get<DepoimentoAdmin[]>(this.url);
  }

  criar(dados: DadosDepoimento): Observable<DepoimentoAdmin> {
    return this.http.post<DepoimentoAdmin>(this.url, dados);
  }

  atualizar(id: number, dados: DadosDepoimento): Observable<DepoimentoAdmin> {
    return this.http.put<DepoimentoAdmin>(`${this.url}/${id}`, dados);
  }

  remover(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

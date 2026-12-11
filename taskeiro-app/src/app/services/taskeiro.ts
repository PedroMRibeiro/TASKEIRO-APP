import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, firstValueFrom } from 'rxjs';

import { DadosTaskeiro, NovaTarefa, Tarefa } from '../models/taskeiro.models';
import { StorageService } from './storage';

const CHAVE = 'taskeiro';
const FICHEIRO_INICIAL = 'assets/data/dados-iniciais.json';

/** Lógica de dados da aplicação */
@Service()
export class TaskeiroService {
  private readonly storage = inject(StorageService);
  private readonly http = inject(HttpClient);

  private readonly estado = new BehaviorSubject<DadosTaskeiro>({ categorias: [], projetos: [], tarefas: [] });

  /** As páginas subscrevem este observable e atualizam-se sozinhas */
  readonly dados$ = this.estado.asObservable();

  private readonly carregamento = this.carregar();

  /** Devolve uma tarefa pelo id, já depois de os dados estarem carregados */
  async obterTarefa(id: string): Promise<Tarefa | undefined> {
    await this.carregamento;
    return this.estado.value.tarefas.find(t => t.id === id);
  }

  async adicionarTarefa(nova: NovaTarefa): Promise<void> {
    await this.alterarTarefas(tarefas => [
      ...tarefas,
      { ...nova, id: this.gerarId(), ordem: this.proximaOrdem(tarefas, nova.projetoId) }
    ]);
  }

  async atualizarTarefa(tarefa: Tarefa): Promise<void> {
    await this.alterarTarefas(tarefas => tarefas.map(t => t.id === tarefa.id ? tarefa : t));
  }

  async eliminarTarefa(id: string): Promise<void> {
    await this.alterarTarefas(tarefas => tarefas.filter(t => t.id !== id));
  }

  async alternarConcluida(id: string): Promise<void> {
    await this.alterarTarefas(tarefas =>
      tarefas.map(t => t.id === id ? { ...t, concluida: !t.concluida } : t));
  }

  /** Move a tarefa para o fim de outro projeto */
  async moverTarefa(id: string, projetoId: string): Promise<void> {
    await this.alterarTarefas(tarefas => tarefas.map(t =>
      t.id === id ? { ...t, projetoId, ordem: this.proximaOrdem(tarefas, projetoId) } : t));
  }

  /** Recebe os ids pela nova ordem e atualiza o campo "ordem" */
  async reordenarTarefas(ids: string[]): Promise<void> {
    await this.alterarTarefas(tarefas => tarefas.map(t =>
      ids.includes(t.id) ? { ...t, ordem: ids.indexOf(t.id) } : t));
  }

  /** Uma tarefa está em atraso se não foi concluída e a data limite já passou */
  estaEmAtraso(tarefa: Tarefa): boolean {
    return !tarefa.concluida && new Date(tarefa.dataLimite) < new Date();
  }

  /** Lê os dados guardados; na primeira utilização usa o ficheiro JSON */
  private async carregar(): Promise<void> {
    let dados = await this.storage.ler<DadosTaskeiro>(CHAVE);
    if (!dados) {
      dados = await firstValueFrom(this.http.get<DadosTaskeiro>(FICHEIRO_INICIAL));
      await this.storage.guardar(CHAVE, dados);
    }
    this.estado.next(dados);
  }

  /** Ponto único de escrita: aplica a alteração, guarda e avisa as páginas */
  private async alterarTarefas(alteracao: (tarefas: Tarefa[]) => Tarefa[]): Promise<void> {
    await this.carregamento;
    const dados = { ...this.estado.value, tarefas: alteracao(this.estado.value.tarefas) };
    this.estado.next(dados);
    await this.storage.guardar(CHAVE, dados);
  }

  private proximaOrdem(tarefas: Tarefa[], projetoId: string): number {
    const ordens = tarefas.filter(t => t.projetoId === projetoId).map(t => t.ordem);
    return Math.max(-1, ...ordens) + 1;
  }

  private gerarId(): string {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }
}

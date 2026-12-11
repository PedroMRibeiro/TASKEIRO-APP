import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, firstValueFrom } from 'rxjs';

import { Categoria, DadosTaskeiro, NovaTarefa, Projeto, Tarefa } from '../models/taskeiro.models';
import { StorageService } from './storage';

const CHAVE = 'taskeiro';
const FICHEIRO_INICIAL = 'assets/data/dados-iniciais.json';

@Service()
export class TaskeiroService {
  private readonly storage = inject(StorageService);
  private readonly http = inject(HttpClient);

  private readonly estado = new BehaviorSubject<DadosTaskeiro>({ categorias: [], projetos: [], tarefas: [] });

  readonly dados$ = this.estado.asObservable();

  private readonly carregamento = this.carregar();

  async obterTarefa(id: string): Promise<Tarefa | undefined> {
    await this.carregamento;
    return this.estado.value.tarefas.find(t => t.id === id);
  }

  async obterProjeto(id: string): Promise<Projeto | undefined> {
    await this.carregamento;
    return this.estado.value.projetos.find(p => p.id === id);
  }

  async guardarProjeto(projeto: Omit<Projeto, 'id'>, id?: string): Promise<void> {
    await this.alterar(dados => ({
      ...dados,
      projetos: id
        ? dados.projetos.map(p => p.id === id ? { ...projeto, id } : p)
        : [...dados.projetos, { ...projeto, id: this.gerarId() }]
    }));
  }

  async eliminarProjeto(id: string): Promise<void> {
    await this.alterar(dados => ({
      ...dados,
      projetos: dados.projetos.filter(p => p.id !== id),
      tarefas: dados.tarefas.filter(t => t.projetoId !== id)
    }));
  }

  async guardarCategoria(categoria: Omit<Categoria, 'id'>, id?: string): Promise<void> {
    await this.alterar(dados => ({
      ...dados,
      categorias: id
        ? dados.categorias.map(c => c.id === id ? { ...categoria, id } : c)
        : [...dados.categorias, { ...categoria, id: this.gerarId() }]
    }));
  }

  async eliminarCategoria(id: string): Promise<boolean> {
    await this.carregamento;
    if (this.estado.value.projetos.some(p => p.categoriaId === id)) {
      return false;
    }
    await this.alterar(dados => ({ ...dados, categorias: dados.categorias.filter(c => c.id !== id) }));
    return true;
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

  async moverTarefa(id: string, projetoId: string): Promise<void> {
    await this.alterarTarefas(tarefas => tarefas.map(t =>
      t.id === id ? { ...t, projetoId, ordem: this.proximaOrdem(tarefas, projetoId) } : t));
  }

  async reordenarTarefas(ids: string[]): Promise<void> {
    await this.alterarTarefas(tarefas => tarefas.map(t =>
      ids.includes(t.id) ? { ...t, ordem: ids.indexOf(t.id) } : t));
  }

  estaEmAtraso(tarefa: Tarefa): boolean {
    return !tarefa.concluida && new Date(tarefa.dataLimite) < new Date();
  }

  private async carregar(): Promise<void> {
    let dados = await this.storage.ler<DadosTaskeiro>(CHAVE);
    if (!dados) {
      dados = await firstValueFrom(this.http.get<DadosTaskeiro>(FICHEIRO_INICIAL));
      await this.storage.guardar(CHAVE, dados);
    }
    this.estado.next(dados);
  }

  private async alterarTarefas(alteracao: (tarefas: Tarefa[]) => Tarefa[]): Promise<void> {
    await this.alterar(dados => ({ ...dados, tarefas: alteracao(dados.tarefas) }));
  }

  private async alterar(alteracao: (dados: DadosTaskeiro) => DadosTaskeiro): Promise<void> {
    await this.carregamento;
    const dados = alteracao(this.estado.value);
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

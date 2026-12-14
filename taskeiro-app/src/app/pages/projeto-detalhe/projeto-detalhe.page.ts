import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { Tarefa } from '../../models/taskeiro.models';
import { TaskeiroService } from '../../services/taskeiro';

@Component({
  selector: 'app-projeto-detalhe',
  templateUrl: './projeto-detalhe.page.html',
  styleUrls: ['./projeto-detalhe.page.scss'],
  standalone: false,
})
export class ProjetoDetalhePage {
  private readonly taskeiro = inject(TaskeiroService);
  private readonly route = inject(ActivatedRoute);
  private readonly dados = toSignal(this.taskeiro.dados$, { requireSync: true });

  readonly id = signal('');
  readonly projeto = computed(() => this.dados().projetos.find(p => p.id === this.id()));
  readonly tarefas = computed(() => this.dados().tarefas
    .filter(t => t.projetoId === this.id())
    .sort((a, b) => a.ordem - b.ordem));

  ionViewWillEnter() {
    this.id.set(this.route.snapshot.paramMap.get('id') ?? '');
  }

  emAtraso(tarefa: Tarefa) {
    return this.taskeiro.estaEmAtraso(tarefa);
  }

  async alternar(id: string) {
    await this.taskeiro.alternarConcluida(id);
  }

  async reordenar(evento: CustomEvent) {
    const ids: string[] = evento.detail.complete(this.tarefas().map(t => t.id));
    await this.taskeiro.reordenarTarefas(ids);
  }
}

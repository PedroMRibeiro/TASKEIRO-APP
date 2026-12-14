import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TaskeiroService } from '../../services/taskeiro';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage {
  private readonly taskeiro = inject(TaskeiroService);
  private readonly dados = toSignal(this.taskeiro.dados$, { requireSync: true });

  readonly agora = signal(new Date());
  readonly categoriaId = signal('todos');
  readonly vista = signal<'hoje' | 'atraso'>('hoje');
  readonly categorias = computed(() => this.dados().categorias);

  private readonly tarefas = computed(() => {
    const { tarefas, projetos, categorias } = this.dados();
    this.agora();
    return tarefas.map(t => {
      const projeto = projetos.find(p => p.id === t.projetoId);
      return {
        ...t,
        categoria: categorias.find(c => c.id === projeto?.categoriaId),
        emAtraso: this.taskeiro.estaEmAtraso(t)
      };
    });
  });

  readonly atrasadas = computed(() => this.tarefas().filter(t => t.emAtraso));
  readonly concluidas = computed(() => this.tarefas().filter(t => t.concluida).length);
  readonly total = computed(() => this.tarefas().length);
  readonly projetosAtivos = computed(() => {
    const ativos = this.tarefas().filter(t => !t.concluida).map(t => t.projetoId);
    return new Set(ativos).size;
  });

  readonly lista = computed(() => {
    const hoje = this.agora().toDateString();
    const base = this.vista() === 'atraso'
      ? this.atrasadas()
      : this.tarefas().filter(t => new Date(t.dataLimite).toDateString() === hoje);
    return base
      .filter(t => this.categoriaId() === 'todos' || t.categoria?.id === this.categoriaId())
      .sort((a, b) => a.dataLimite.localeCompare(b.dataLimite));
  });

  ionViewWillEnter() {
    this.agora.set(new Date());
  }

  async alternar(id: string) {
    await this.taskeiro.alternarConcluida(id);
  }
}

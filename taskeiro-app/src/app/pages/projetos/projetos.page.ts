import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TaskeiroService } from '../../services/taskeiro';

@Component({
  selector: 'app-projetos',
  templateUrl: './projetos.page.html',
  styleUrls: ['./projetos.page.scss'],
  standalone: false,
})
export class ProjetosPage {
  private readonly taskeiro = inject(TaskeiroService);
  readonly dados = toSignal(this.taskeiro.dados$, { requireSync: true });
  readonly categoriaId = signal('todos');
  readonly pesquisa = signal('');

  readonly projetos = computed(() => {
    const { projetos, categorias, tarefas } = this.dados();
    const texto = this.pesquisa().trim().toLowerCase();
    return projetos
      .filter(p => this.categoriaId() === 'todos' || p.categoriaId === this.categoriaId())
      .filter(p => p.nome.toLowerCase().includes(texto))
      .map(p => {
        const doProjeto = tarefas.filter(t => t.projetoId === p.id);
        const concluidas = doProjeto.filter(t => t.concluida).length;
        return {
          ...p,
          categoria: categorias.find(c => c.id === p.categoriaId),
          total: doProjeto.length,
          progresso: doProjeto.length ? concluidas / doProjeto.length : 0,
          prazo: doProjeto.map(t => t.dataLimite).sort().at(-1)
        };
      });
  });
}

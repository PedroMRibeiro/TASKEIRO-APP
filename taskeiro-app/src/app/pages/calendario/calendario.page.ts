import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TaskeiroService } from '../../services/taskeiro';

@Component({
  selector: 'app-calendario',
  templateUrl: './calendario.page.html',
  styleUrls: ['./calendario.page.scss'],
  standalone: false,
})
export class CalendarioPage {
  private readonly taskeiro = inject(TaskeiroService);
  private readonly dados = toSignal(this.taskeiro.dados$, { requireSync: true });

  readonly diasSemana = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
  readonly hoje = signal(this.chave(new Date()));
  readonly mes = signal(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  readonly selecionado = signal<string | undefined>(this.chave(new Date()));

  private readonly tarefas = computed(() => {
    const { tarefas, projetos, categorias } = this.dados();
    return tarefas.map(t => {
      const projeto = projetos.find(p => p.id === t.projetoId);
      return { ...t, projeto, categoria: categorias.find(c => c.id === projeto?.categoriaId) };
    });
  });

  readonly celulas = computed(() => {
    const ano = this.mes().getFullYear();
    const mes = this.mes().getMonth();
    const vazias = (new Date(ano, mes, 1).getDay() + 6) % 7;
    const diasDoMes = new Date(ano, mes + 1, 0).getDate();
    const dias = Array.from({ length: diasDoMes }, (_, i) => {
      const chave = this.chave(new Date(ano, mes, i + 1));
      const cores = this.tarefas()
        .filter(t => t.dataLimite.startsWith(chave))
        .map(t => t.categoria?.cor ?? '#94A3B8');
      return { dia: i + 1, chave, cores: [...new Set(cores)].slice(0, 3) };
    });
    return [...Array(vazias).fill(null), ...dias];
  });

  readonly tarefasDoDia = computed(() => this.tarefas()
    .filter(t => this.selecionado() && t.dataLimite.startsWith(this.selecionado()!))
    .sort((a, b) => a.dataLimite.localeCompare(b.dataLimite)));

  ionViewWillEnter() {
    this.hoje.set(this.chave(new Date()));
  }

  mudarMes(passo: number) {
    const m = this.mes();
    this.mes.set(new Date(m.getFullYear(), m.getMonth() + passo, 1));
    this.selecionado.set(undefined);
  }

  private chave(data: Date): string {
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');
    return `${data.getFullYear()}-${mes}-${dia}`;
  }
}

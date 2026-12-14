import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController } from '@ionic/angular/lazy';
import { Prioridade, Tarefa } from '../../models/taskeiro.models';
import { TaskeiroService } from '../../services/taskeiro';

@Component({
  selector: 'app-tarefa-form',
  templateUrl: './tarefa-form.page.html',
  styleUrls: ['./tarefa-form.page.scss'],
  standalone: false,
})
export class TarefaFormPage {
  private readonly taskeiro = inject(TaskeiroService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly alertas = inject(AlertController);

  readonly dados = toSignal(this.taskeiro.dados$, { requireSync: true });
  readonly original = signal<Tarefa | undefined>(undefined);
  readonly imagem = signal<string | undefined>(undefined);
  readonly prioridades: Prioridade[] = ['Baixa', 'Média', 'Alta'];
  readonly form = inject(FormBuilder).nonNullable.group({
    titulo: ['', [Validators.required, Validators.pattern(/\S/)]],
    descricao: [''],
    projetoId: ['', Validators.required],
    dataLimite: ['', Validators.required],
    prioridade: ['Média' as Prioridade]
  });

  async ionViewWillEnter() {
    this.form.reset({ projetoId: this.route.snapshot.queryParamMap.get('projetoId') ?? '' });
    this.original.set(undefined);
    this.imagem.set(undefined);
    const id = this.route.snapshot.paramMap.get('id');
    const tarefa = id ? await this.taskeiro.obterTarefa(id) : undefined;
    if (tarefa) {
      this.original.set(tarefa);
      this.imagem.set(tarefa.imagem);
      this.form.patchValue({ ...tarefa, dataLimite: tarefa.dataLimite.slice(0, 16) });
    }
  }

  async escolherImagem(evento: Event) {
    const input = evento.target as HTMLInputElement;
    const ficheiro = input.files?.[0];
    input.value = '';
    if (!ficheiro) {
      return;
    }
    const bitmap = await createImageBitmap(ficheiro);
    const escala = Math.min(1, 800 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width * escala;
    canvas.height = bitmap.height * escala;
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    this.imagem.set(canvas.toDataURL('image/jpeg', 0.7));
  }

  async guardar() {
    if (this.form.invalid) {
      return;
    }
    const valores = { ...this.form.getRawValue(), imagem: this.imagem() };
    const original = this.original();
    if (original) {
      await this.taskeiro.atualizarTarefa({ ...original, ...valores, projetoId: original.projetoId });
      if (valores.projetoId !== original.projetoId) {
        await this.taskeiro.moverTarefa(original.id, valores.projetoId);
      }
    } else {
      await this.taskeiro.adicionarTarefa({ ...valores, concluida: false });
    }
    await this.sair(valores.projetoId);
  }

  async confirmarEliminar() {
    const alerta = await this.alertas.create({
      header: 'Eliminar tarefa?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive', handler: () => { this.eliminar(); } }
      ]
    });
    await alerta.present();
  }

  private async eliminar() {
    const tarefa = this.original()!;
    await this.taskeiro.eliminarTarefa(tarefa.id);
    await this.sair(tarefa.projetoId);
  }

  private async sair(projetoId: string) {
    const destino = this.route.snapshot.queryParamMap.get('voltar');
    await (destino ? this.router.navigateByUrl(destino) : this.router.navigate(['/tabs/projeto', projetoId]));
  }
}

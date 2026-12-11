import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController } from '@ionic/angular/lazy';
import { TaskeiroService } from '../../services/taskeiro';

@Component({
  selector: 'app-projeto-form',
  templateUrl: './projeto-form.page.html',
  standalone: false,
})
export class ProjetoFormPage {
  private readonly taskeiro = inject(TaskeiroService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly alertas = inject(AlertController);

  readonly dados = toSignal(this.taskeiro.dados$, { requireSync: true });
  readonly id = signal<string | undefined>(undefined);
  readonly form = inject(FormBuilder).nonNullable.group({
    nome: ['', [Validators.required, Validators.pattern(/\S/)]],
    categoriaId: ['', Validators.required]
  });

  async ionViewWillEnter() {
    this.form.reset();
    const id = this.route.snapshot.paramMap.get('id') ?? undefined;
    this.id.set(id);
    const projeto = id ? await this.taskeiro.obterProjeto(id) : undefined;
    if (projeto) {
      this.form.patchValue(projeto);
    }
  }

  async guardar() {
    if (this.form.invalid) {
      return;
    }
    await this.taskeiro.guardarProjeto(this.form.getRawValue(), this.id());
    await this.router.navigate(['/tabs/projetos']);
  }

  async confirmarEliminar() {
    const alerta = await this.alertas.create({
      header: 'Eliminar projeto?',
      message: 'As tarefas deste projeto também são eliminadas.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive', handler: () => { this.eliminar(); } }
      ]
    });
    await alerta.present();
  }

  private async eliminar() {
    await this.taskeiro.eliminarProjeto(this.id()!);
    await this.router.navigate(['/tabs/projetos']);
  }
}

import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, Validators } from '@angular/forms';
import { AlertController } from '@ionic/angular/lazy';
import { Categoria } from '../../models/taskeiro.models';
import { TaskeiroService } from '../../services/taskeiro';

@Component({
  selector: 'app-categorias',
  templateUrl: './categorias.page.html',
  standalone: false,
})
export class CategoriasPage {
  private readonly taskeiro = inject(TaskeiroService);
  private readonly alertas = inject(AlertController);

  readonly dados = toSignal(this.taskeiro.dados$, { requireSync: true });
  readonly id = signal<string | undefined>(undefined);
  readonly icones = [
    { valor: 'school', nome: 'Escola' },
    { valor: 'briefcase', nome: 'Trabalho' },
    { valor: 'home', nome: 'Casa' },
    { valor: 'game-controller', nome: 'Lazer' },
    { valor: 'fitness', nome: 'Desporto' }
  ];
  readonly cores = [
    { valor: '#F59E0B', nome: 'Laranja' },
    { valor: '#3B82F6', nome: 'Azul' },
    { valor: '#10B981', nome: 'Verde' },
    { valor: '#8B5CF6', nome: 'Roxo' },
    { valor: '#EF4444', nome: 'Vermelho' }
  ];
  readonly form = inject(FormBuilder).nonNullable.group({
    nome: ['', [Validators.required, Validators.pattern(/\S/)]],
    icone: ['school'],
    cor: ['#F59E0B']
  });

  editar(categoria: Categoria) {
    this.id.set(categoria.id);
    this.form.patchValue(categoria);
  }

  limpar() {
    this.id.set(undefined);
    this.form.reset();
  }

  async guardar() {
    if (this.form.invalid) {
      return;
    }
    const categoria = this.form.getRawValue();
    const id = this.id();
    this.limpar();
    await this.taskeiro.guardarCategoria(categoria, id);
  }

  async eliminar(id: string) {
    if (await this.taskeiro.eliminarCategoria(id)) {
      if (this.id() === id) {
        this.limpar();
      }
      return;
    }
    const alerta = await this.alertas.create({
      header: 'Categoria em uso',
      message: 'Muda ou elimina primeiro os projetos desta categoria.',
      buttons: ['OK']
    });
    await alerta.present();
  }
}

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular/lazy';
import { TarefaFormPageRoutingModule } from './tarefa-form-routing.module';
import { TarefaFormPage } from './tarefa-form.page';

@NgModule({
  imports: [CommonModule, ReactiveFormsModule, IonicModule, TarefaFormPageRoutingModule],
  declarations: [TarefaFormPage]
})
export class TarefaFormPageModule {}

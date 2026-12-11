import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular/lazy';
import { ProjetoFormPageRoutingModule } from './projeto-form-routing.module';
import { ProjetoFormPage } from './projeto-form.page';

@NgModule({
  imports: [CommonModule, ReactiveFormsModule, IonicModule, ProjetoFormPageRoutingModule],
  declarations: [ProjetoFormPage]
})
export class ProjetoFormPageModule {}

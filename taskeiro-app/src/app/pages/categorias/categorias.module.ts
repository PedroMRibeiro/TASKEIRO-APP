import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular/lazy';
import { CategoriasPageRoutingModule } from './categorias-routing.module';
import { CategoriasPage } from './categorias.page';

@NgModule({
  imports: [CommonModule, ReactiveFormsModule, IonicModule, CategoriasPageRoutingModule],
  declarations: [CategoriasPage]
})
export class CategoriasPageModule {}

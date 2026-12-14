import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular/lazy';
import { ProjetoDetalhePageRoutingModule } from './projeto-detalhe-routing.module';
import { ProjetoDetalhePage } from './projeto-detalhe.page';

@NgModule({
  imports: [CommonModule, IonicModule, ProjetoDetalhePageRoutingModule],
  declarations: [ProjetoDetalhePage]
})
export class ProjetoDetalhePageModule {}

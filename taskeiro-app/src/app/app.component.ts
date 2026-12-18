import { Component, OnInit, inject } from '@angular/core';
import { DispositivoService } from './services/dispositivo';
import { NotificacoesService } from './services/notificacoes';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit {
  private readonly dispositivo = inject(DispositivoService);
  private readonly notificacoes = inject(NotificacoesService);

  async ngOnInit() {
    await this.dispositivo.bloquearVertical();
    await this.notificacoes.iniciar();
  }
}

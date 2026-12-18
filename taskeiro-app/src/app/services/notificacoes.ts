import { Service, inject } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications, LocalNotificationSchema } from '@capacitor/local-notifications';
import { Tarefa } from '../models/taskeiro.models';
import { TaskeiroService } from './taskeiro';

const AVISOS = [
  { horasAntes: 24, texto: 'termina amanhã' },
  { horasAntes: 1, texto: 'termina dentro de 1 hora' }
];

@Service()
export class NotificacoesService {
  private readonly taskeiro = inject(TaskeiroService);

  async iniciar(): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      return;
    }
    const permissao = await LocalNotifications.requestPermissions();
    if (permissao.display !== 'granted') {
      return;
    }
    this.taskeiro.dados$.subscribe(dados => this.reagendar(dados.tarefas));
  }

  private async reagendar(tarefas: Tarefa[]): Promise<void> {
    const pendentes = await LocalNotifications.getPending();
    if (pendentes.notifications.length) {
      await LocalNotifications.cancel(pendentes);
    }
    const agora = Date.now();
    const notificacoes: LocalNotificationSchema[] = [];
    for (const tarefa of tarefas.filter(t => !t.concluida)) {
      const limite = new Date(tarefa.dataLimite).getTime();
      AVISOS.forEach((aviso, indice) => {
        const quando = limite - aviso.horasAntes * 3600000;
        if (quando > agora) {
          notificacoes.push({
            id: this.numeroDe(tarefa.id) * AVISOS.length + indice,
            title: 'Taskeiro',
            body: `"${tarefa.titulo}" ${aviso.texto}`,
            schedule: { at: new Date(quando) }
          });
        }
      });
    }
    if (notificacoes.length) {
      await LocalNotifications.schedule({ notifications: notificacoes });
    }
  }

  private numeroDe(id: string): number {
    let hash = 0;
    for (const letra of id) {
      hash = (hash * 31 + letra.charCodeAt(0)) % 1000000000;
    }
    return hash;
  }
}

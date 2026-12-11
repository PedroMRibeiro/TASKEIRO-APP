import { Component, inject } from '@angular/core';
import { TaskeiroService } from '../../services/taskeiro';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage {
  private readonly taskeiro = inject(TaskeiroService);

  readonly dados$ = this.taskeiro.dados$;
}

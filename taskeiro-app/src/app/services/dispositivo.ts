import { Service } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { ScreenOrientation } from '@capacitor/screen-orientation';

@Service()
export class DispositivoService {
  async bloquearVertical(): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      return;
    }
    try {
      await ScreenOrientation.lock({ orientation: 'portrait' });
    } catch (erro) {
      console.warn('Não foi possível bloquear a orientação', erro);
    }
  }
}

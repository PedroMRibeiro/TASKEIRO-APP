import { Service, inject } from '@angular/core';
import { Storage } from '@ionic/storage-angular';

@Service()
export class StorageService {
  private readonly storage = inject(Storage);

  private readonly baseDados = this.storage.create();

  async ler<T>(chave: string): Promise<T | null> {
    return (await this.baseDados).get(chave);
  }

  async guardar<T>(chave: string, valor: T): Promise<void> {
    await (await this.baseDados).set(chave, valor);
  }
}

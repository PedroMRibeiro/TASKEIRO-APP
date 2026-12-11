import { Service, inject } from '@angular/core';
import { Storage } from '@ionic/storage-angular';

/** Isola o acesso ao Ionic Storage do resto da aplicação */
@Service()
export class StorageService {
  private readonly storage = inject(Storage);

  // A base de dados só é criada uma vez; todas as operações esperam por ela
  private readonly baseDados = this.storage.create();

  async ler<T>(chave: string): Promise<T | null> {
    return (await this.baseDados).get(chave);
  }

  async guardar<T>(chave: string, valor: T): Promise<void> {
    await (await this.baseDados).set(chave, valor);
  }
}

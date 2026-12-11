export interface Categoria {
  id: string;
  nome: string;
  icone: string;
  cor: string;
}

export interface Projeto {
  id: string;
  nome: string;
  categoriaId: string;
}

export type Prioridade = 'Baixa' | 'Média' | 'Alta';

export interface Tarefa {
  id: string;
  titulo: string;
  descricao: string;
  dataLimite: string;
  projetoId: string;
  concluida: boolean;
  prioridade: Prioridade;
  ordem: number;
  imagem?: string;
}

export type NovaTarefa = Omit<Tarefa, 'id' | 'ordem'>;

export interface DadosTaskeiro {
  categorias: Categoria[];
  projetos: Projeto[];
  tarefas: Tarefa[];
}

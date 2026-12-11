export interface Categoria {
  id: string;
  nome: string;
  icone: string; // nome de um ionicon
  cor: string;   // cor hexadecimal usada nas etiquetas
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
  dataLimite: string; // formato ISO, ex: 2027-01-14T23:59:00
  projetoId: string;
  concluida: boolean;
  prioridade: Prioridade;
  ordem: number;      // posição dentro do projeto
  imagem?: string;
}

/** Dados que uma tarefa nova precisa; o id e a ordem são gerados pelo service */
export type NovaTarefa = Omit<Tarefa, 'id' | 'ordem'>;

/** Conjunto de todos os dados da aplicação */
export interface DadosTaskeiro {
  categorias: Categoria[];
  projetos: Projeto[];
  tarefas: Tarefa[];
}

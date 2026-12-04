export interface Categoria {
  id: string;
  nome: string;
  icone: string; 
}

export interface Projeto {
  id: string;
  nome: string;
  categoriaId: string; 
}

export interface Tarefa {
  id: string;
  titulo: string;
  descricao: string;
  dataLimite: string; 
  projetoId: string;  
  concluida: boolean;
  prioridade: 'Baixa' | 'Média' | 'Alta';
  imagem?: string;    
}
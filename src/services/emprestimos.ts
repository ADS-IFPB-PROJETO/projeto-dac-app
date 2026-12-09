import { api } from './api';

export type StatusEmprestimo = 'PENDENTE' | 'PARCIALMENTE_PAGO' | 'QUITADO';

export interface EmprestimoReqDto {
  idProjeto: number;
  valor: number;
  dataVencimento: string; // ISO YYYY-MM-DD
  credor: string;
  observacoes?: string;
  descricao?: string;
}

export interface EmprestimoResDto {
  id: number;
  idProjeto: number;
  valor: number;
  credor: string;
  dataVencimento: string;
  status: StatusEmprestimo;
  observacoes: string;
  descricao: string;
  dataLancamento: string;
  autorId?: number | null;
  autorNome?: string;
}

export interface ExtratoEmprestimoResDto {
  totalRecebido: number;
  totalDevolvido: number;
  saldoDevedor: number;
  status: StatusEmprestimo;
}

export interface DevolucaoReqDto {
  valor: number;
  dataDevolucao: string; // ISO YYYY-MM-DD
  descricao?: string;
}

export interface DevolucaoResDto {
  id: number;
  idEmprestimo: number;
  valor: number;
  dataDevolucao: string;
  descricao: string;
  dataLancamento: string;
  autorId?: number | null;
  autorNome?: string;
}

export async function listarEmprestimosProjeto(
  idProjeto: number | string
): Promise<EmprestimoResDto[]> {
  const response = await api.get<EmprestimoResDto[]>(`/v1/emprestimos/projeto/${idProjeto}`);
  return response.data;
}

export async function registrarEmprestimo(dto: EmprestimoReqDto): Promise<EmprestimoResDto> {
  const response = await api.post<EmprestimoResDto>('/v1/emprestimos', dto);
  return response.data;
}

export async function buscarExtratoEmprestimos(
  idProjeto: number | string
): Promise<ExtratoEmprestimoResDto> {
  const response = await api.get<ExtratoEmprestimoResDto>(
    `/v1/emprestimos/projeto/${idProjeto}/extrato`
  );
  return response.data;
}

export async function registrarDevolucao(
  idEmprestimo: number | string,
  dto: DevolucaoReqDto
): Promise<DevolucaoResDto> {
  const response = await api.post<DevolucaoResDto>(
    `/v1/emprestimos/${idEmprestimo}/devolver`,
    dto
  );
  return response.data;
}


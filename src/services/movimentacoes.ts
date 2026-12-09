import { api } from './api';

export interface LancamentoDespesaReqDto {
  idItemOrcamento: number;
  valorGasto: number;
  dataCompetencia: string; // ISO YYYY-MM-DD
  descricaoGasto: string;
}

export interface LancamentoDespesaResDto {
  id: number;
  idItemOrcamento: number;
  nomeRubrica: string;
  valorGasto: number;
  dataCompetencia: string;
  descricaoGasto: string;
  saldoRestanteRubrica: number;
  autorId?: number | null;
  autorNome?: string;
}

export interface RemessaReqDto {
  idProjeto: number;
  valor: number;
  dataRecebimento: string; // ISO YYYY-MM-DD
  identificacaoAporte: string;
  descricao?: string;
}

export interface RemessaResDto {
  id: number;
  idProjeto: number;
  nomeProjeto: string;
  valor: number;
  dataRecebimento: string;
  identificacaoAporte: string;
  descricao: string;
  dataLancamento: string;
  autorId?: number | null;
  autorNome?: string;
}

export async function listarDespesasProjeto(
  idProjeto: number | string
): Promise<LancamentoDespesaResDto[]> {
  const response = await api.get<LancamentoDespesaResDto[]>(
    `/v1/despesas/projeto/${idProjeto}`
  );
  return response.data;
}

export async function registrarDespesa(
  dto: LancamentoDespesaReqDto
): Promise<LancamentoDespesaResDto> {
  const response = await api.post<LancamentoDespesaResDto>('/v1/despesas', dto);
  return response.data;
}

export async function listarRemessasProjeto(
  idProjeto: number | string
): Promise<RemessaResDto[]> {
  const response = await api.get<RemessaResDto[]>(`/v1/remessas/projeto/${idProjeto}`);
  return response.data;
}

export async function registrarRemessa(dto: RemessaReqDto): Promise<RemessaResDto> {
  const response = await api.post<RemessaResDto>('/v1/remessas', dto);
  return response.data;
}


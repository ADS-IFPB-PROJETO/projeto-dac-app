import { api, PageResponse } from './api';

export type TipoItemOrcamento = 'COMPOSITE' | 'LEAF';

export interface ItemOrcamentoReqDto {
  rubrica: string;
  descricao: string;
  tipoItem: TipoItemOrcamento;
  valorPrevisto: number | null;
  parentId: number | null;
}

export interface ItemOrcamentoResDto {
  idOrcamento: number;
  rubrica: string;
  descricao: string;
  tipoItem: TipoItemOrcamento;
  valorPrevisto: number;
  valorExecutado: number;
  valorDisponivel: number;
  parentId: number | null;
}

export async function listarItensOrcamento(
  idProjeto: number | string,
  size = 100
): Promise<PageResponse<ItemOrcamentoResDto>> {
  const response = await api.get<PageResponse<ItemOrcamentoResDto>>(
    `/v1/projetos/${idProjeto}/itens-orcamento`,
    { params: { size } }
  );
  return response.data;
}

export async function criarItemOrcamento(
  idProjeto: number | string,
  dto: ItemOrcamentoReqDto
): Promise<ItemOrcamentoResDto> {
  const response = await api.post<ItemOrcamentoResDto>(
    `/v1/projetos/${idProjeto}/itens-orcamento`,
    dto
  );
  return response.data;
}

export async function atualizarItemOrcamento(
  idOrcamento: number | string,
  dto: ItemOrcamentoReqDto
): Promise<ItemOrcamentoResDto> {
  const response = await api.put<ItemOrcamentoResDto>(
    `/v1/itens-orcamento/${idOrcamento}`,
    dto
  );
  return response.data;
}

export async function deletarItemOrcamento(idOrcamento: number | string): Promise<void> {
  await api.delete(`/v1/itens-orcamento/${idOrcamento}`);
}


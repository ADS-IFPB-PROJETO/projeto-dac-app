import { api, PageResponse } from './api';

export type StatusProjeto = 'INICIANDO' | 'EM_EXECUCAO' | 'PAUSADO' | 'ENCERRADO';

export interface ProjetoResDto {
  id: number;
  nome: string;
  descricao: string;
  financiador: string;
  valor: number;
  dataInicio: string; // ISO YYYY-MM-DD
  dataFim: string; // ISO YYYY-MM-DD
  orcamentoId: number;
  usuarioId: number;
}

export interface ProjetoReqDto {
  nome: string;
  descricao: string;
  financiador: string;
  valor: number;
  dataInicio: string; // ISO YYYY-MM-DD
  dataFim: string; // ISO YYYY-MM-DD
  statusProjeto: StatusProjeto;
}

export interface RelatorioPdfFiltroReq {
  dataInicio: string;
  dataFim: string;
  rubricasIds?: number[];
}

export async function listarProjetos(token?: string): Promise<PageResponse<ProjetoResDto>> {
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await api.get<PageResponse<ProjetoResDto>>('/v1/projetos', {
    params: { size: 50, sort: 'nome,asc' },
    headers,
  });

  return response.data;
}

export async function listarProjetosSouDono(): Promise<PageResponse<ProjetoResDto>> {
  const response = await api.get<PageResponse<ProjetoResDto>>('/v1/projetos/sou-dono', {
    params: { size: 50, sort: 'nome,asc' },
  });

  return response.data;
}

export async function listarProjetosSouMembro(): Promise<PageResponse<ProjetoResDto>> {
  const response = await api.get<PageResponse<ProjetoResDto>>('/v1/projetos/sou-membro', {
    params: { size: 50, sort: 'nome,asc' },
  });

  return response.data;
}

export async function buscarProjetoPorId(id: string | number): Promise<ProjetoResDto> {
  const response = await api.get<ProjetoResDto>(`/v1/projetos/${id}`);
  return response.data;
}

export async function cadastrarProjeto(dto: ProjetoReqDto): Promise<ProjetoResDto | void> {
  const response = await api.post<ProjetoResDto | void>('/v1/projetos/cadastro', dto);
  return response.data;
}

export async function atualizarProjeto(
  id: string | number,
  dto: ProjetoReqDto
): Promise<ProjetoResDto> {
  const response = await api.put<ProjetoResDto>(`/v1/projetos/${id}/atualizar`, dto);
  return response.data;
}

export interface PapelUsuarioResponseDto {
  papel: 'OWNER' | 'MEMBER' | 'VIEWER' | null;
  isMembro: boolean;
}

export async function buscarMeuPapelProjeto(
  idProjeto: number | string
): Promise<PapelUsuarioResponseDto> {
  const response = await api.get<PapelUsuarioResponseDto>(
    `/v1/projetos/${idProjeto}/meu-papel`
  );
  return response.data;
}

export async function deletarProjeto(idProjeto: number | string): Promise<void> {
  await api.delete(`/v1/projetos/${idProjeto}`);
}

export async function gerarRelatorioPdfProjeto(
  idProjeto: number | string,
  filtro: RelatorioPdfFiltroReq
): Promise<Blob> {
  const response = await api.post<Blob>(`/v1/projetos/${idProjeto}/relatorio/pdf`, filtro, {
    responseType: 'blob',
  });
  return response.data;
}


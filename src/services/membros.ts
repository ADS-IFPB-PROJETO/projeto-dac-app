import { api, PageResponse } from './api';

export type PapelProjeto = 'OWNER' | 'VIEWER' | 'MEMBER';

export interface UsuarioResumoDto {
  id: number;
  nome: string;
  email: string;
}

export interface VinculoResponseDto {
  id: number;
  projetoId: number;
  usuarioId: number;
  nome: string;
  email: string;
  papel: PapelProjeto;
  ativo: boolean;
  dataInicio: string;
}

export interface MembroReqDto {
  usuarioId: number;
  papel: Exclude<PapelProjeto, 'OWNER'>;
}

export async function listarUsuarios(): Promise<UsuarioResumoDto[]> {
  const response = await api.get<UsuarioResumoDto[] | PageResponse<UsuarioResumoDto>>(
    '/v1/usuarios',
    { params: { size: 100 } }
  );
  return Array.isArray(response.data) ? response.data : response.data?.content ?? [];
}

export async function buscarUsuarios(search: string): Promise<UsuarioResumoDto[]> {
  const response = await api.get<UsuarioResumoDto[]>('/v1/usuarios/busca', {
    params: { search },
  });
  return response.data;
}

export async function listarMembrosProjeto(
  idProjeto: number | string
): Promise<VinculoResponseDto[]> {
  const response = await api.get<VinculoResponseDto[]>(`/v1/projetos/${idProjeto}/membros`);
  return response.data;
}

export async function associarMembroProjeto(
  idProjeto: number | string,
  dto: MembroReqDto
): Promise<VinculoResponseDto> {
  const response = await api.post<VinculoResponseDto>(
    `/v1/projetos/${idProjeto}/membros`,
    dto
  );
  return response.data;
}

export async function desassociarMembroProjeto(
  idProjeto: number | string,
  idMembro: number | string
): Promise<void> {
  await api.delete(`/v1/projetos/${idProjeto}/membros/${idMembro}`);
}


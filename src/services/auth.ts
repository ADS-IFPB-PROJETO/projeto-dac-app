import { api } from "./api";

export interface LoginRequest {
  email: string;
  senha: string;
}

export interface SignupRequest {
  nome: string;
  email: string;
  senha: string;
  cpf: string;
}

export async function loginUsuario(dto: LoginRequest): Promise<string> {
  const response = await api.post<string>("/v1/auth/login", dto);
  return String(response.data).trim().replace(/^"|"$/g, "");
}

export async function cadastrarUsuario(dto: SignupRequest): Promise<void> {
  await api.post("/v1/auth/signup", dto);
}

export async function solicitarRedefinicaoSenha(email: string): Promise<void> {
  await api.post("/v1/auth/recuperar-senha", { email });
}

export interface RedefinirSenhaRequest {
  novaSenha: string;
  confirmarNovaSenha: string;
}

export async function redefinirSenhaComToken(
  token: string,
  dto: RedefinirSenhaRequest
): Promise<void> {
  await api.post(`/v1/auth/redefinir-senha/${encodeURIComponent(token)}`, dto);
}

export async function logoutUsuario(): Promise<void> {
  try {
    await api.post("/v1/auth/logout");
  } finally {
    localStorage.removeItem("@orca:token");
  }
}

export interface UsuarioResumo {
  id: number;
  nome: string;
  email: string;
}

export async function buscarUsuarioPorBusca(search: string): Promise<UsuarioResumo[]> {
  const response = await api.get<UsuarioResumo[]>("/v1/usuarios/busca", {
    params: { search },
  });
  return response.data;
}

export function getDecodedUserFromToken(): { nome?: string; email?: string; id?: number } {
  if (typeof window === "undefined") return {};
  const token = localStorage.getItem("@orca:token");
  if (!token) return {};
  try {
    const parts = token.split(".");
    if (parts.length < 2) return {};
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join("")
    );
    const payload = JSON.parse(json) as {
      id?: number;
      userId?: number;
      nome?: string;
      name?: string;
      email?: string;
      sub?: string;
    };
    return {
      id: payload.id ?? payload.userId,
      nome: payload.nome ?? payload.name,
      email: payload.email ?? payload.sub,
    };
  } catch {
    return {};
  }
}

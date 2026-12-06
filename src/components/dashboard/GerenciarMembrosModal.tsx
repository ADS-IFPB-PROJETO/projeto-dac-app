import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Search,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  associarMembroProjeto,
  buscarUsuarios,
  desassociarMembroProjeto,
  PapelProjeto,
  UsuarioResumoDto,
  VinculoResponseDto,
} from '@/services/membros';

interface GerenciarMembrosModalProps {
  isOpen: boolean;
  projetoId: number | string;
  projetoNome?: string;
  membros: VinculoResponseDto[];
  usingMock?: boolean;
  onClose: () => void;
  onMembrosChange: (membros: VinculoResponseDto[]) => void;
}

const PAPEL_LABEL: Record<PapelProjeto, string> = {
  OWNER: 'Coordenador',
  MEMBER: 'Membro',
  VIEWER: 'Observador',
};

const PAPEL_VARIANT: Record<PapelProjeto, 'success' | 'default' | 'neutral'> = {
  OWNER: 'success',
  MEMBER: 'default',
  VIEWER: 'neutral',
};

const MOCK_USUARIOS: UsuarioResumoDto[] = [
  { id: 10, nome: 'Ana Beatriz Souza', email: 'ana.souza@ifpb.edu.br' },
  { id: 11, nome: 'Carlos Eduardo Lima', email: 'carlos.lima@ifpb.edu.br' },
  { id: 12, nome: 'Fernanda Oliveira', email: 'fernanda.oliveira@ifpb.edu.br' },
];

function getInitials(nome: string): string {
  return nome
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

/**
 * T06 - Modal de Gerenciamento de Membros do Projeto
 */
export function GerenciarMembrosModal({
  isOpen,
  projetoId,
  projetoNome,
  membros,
  usingMock = false,
  onClose,
  onMembrosChange,
}: GerenciarMembrosModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<UsuarioResumoDto[]>([]);
  const [searching, setSearching] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UsuarioResumoDto | null>(null);
  const [papel, setPapel] = useState<'MEMBER' | 'VIEWER'>('MEMBER');

  const [submitting, setSubmitting] = useState(false);
  const [confirmingRemoveId, setConfirmingRemoveId] = useState<number | null>(null);
  const [removingId, setRemovingId] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setConfirmingRemoveId(null);
  }, [isOpen]);

  // Busca com debounce em GET /v1/usuarios?search=...
  useEffect(() => {
    if (!isOpen) return;
    const term = searchQuery.trim();
    if (term.length < 2 || (selectedUser && term === selectedUser.nome)) {
      setSearchResults([]);
      return;
    }

    const timer = window.setTimeout(async () => {
      setSearching(true);
      try {
        const existingIds = new Set(membros.map((m) => m.usuarioId));
        if (usingMock) {
          const filtered = MOCK_USUARIOS.filter(
            (u) =>
              !existingIds.has(u.id) &&
              (u.nome.toLowerCase().includes(term.toLowerCase()) ||
                u.email.toLowerCase().includes(term.toLowerCase()))
          );
          setSearchResults(filtered);
        } else {
          const users = await buscarUsuarios(term);
          setSearchResults(users.filter((u) => !existingIds.has(u.id)));
        }
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => window.clearTimeout(timer);
  }, [isOpen, searchQuery, selectedUser, membros, usingMock]);

  if (!isOpen) return null;

  async function handleAssociar(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedUser) {
      setErrorMsg('Selecione um usuário na lista de busca.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      if (usingMock) {
        const novoVinculo: VinculoResponseDto = {
          id: Date.now(),
          projetoId: Number(projetoId),
          usuarioId: selectedUser.id,
          nome: selectedUser.nome,
          email: selectedUser.email,
          papel,
          ativo: true,
          dataInicio: new Date().toISOString().slice(0, 10),
        };
        onMembrosChange([...membros, novoVinculo]);
      } else {
        const criado = await associarMembroProjeto(projetoId, {
          usuarioId: selectedUser.id,
          papel,
        });
        onMembrosChange([...membros, criado]);
      }

      setSelectedUser(null);
      setSearchQuery('');
      setSearchResults([]);
      setPapel('MEMBER');
    } catch {
      setErrorMsg(
        'Não foi possível associar o membro. Verifique se ele já pertence ao projeto ou suas permissões.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDesassociar(usuarioId: number) {
    setRemovingId(usuarioId);
    setErrorMsg(null);
    try {
      if (!usingMock) {
        await desassociarMembroProjeto(projetoId, usuarioId);
      }
      onMembrosChange(membros.filter((m) => m.usuarioId !== usuarioId));
      setConfirmingRemoveId(null);
    } catch {
      setErrorMsg('Erro ao desassociar membro do projeto.');
    } finally {
      setRemovingId(null);
    }
  }

  const memberToConfirm = membros.find((m) => m.usuarioId === confirmingRemoveId) ?? null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F273D]/45 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gerenciar-membros-title"
    >
      <div className="bg-white border border-[#C6D2D0] rounded-xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-xl overflow-hidden">
        {/* Cabeçalho do Modal */}
        <div className="px-5 sm:px-6 py-4 border-b border-[#C6D2D0]/70 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#ECF6F4] text-[#0F273D] flex items-center justify-center shrink-0">
              <Users size={18} strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <h2
                id="gerenciar-membros-title"
                className="text-lg font-bold text-[#0F273D] font-display truncate"
              >
                Gerenciar Membros do Projeto
              </h2>
              {projetoNome && (
                <p className="text-xs text-[#748598] truncate">{projetoNome}</p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="p-1.5 rounded-lg text-[#748598] hover:text-[#0F273D] hover:bg-[#ECF6F4] transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Corpo com scroll */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          {errorMsg && (
            <div className="bg-[#DF4F52]/10 border border-[#DF4F52]/40 rounded-lg px-3.5 py-2.5 flex items-center gap-2 text-xs sm:text-sm text-[#DF4F52]">
              <AlertCircle size={16} className="shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* 3.1. Seção: Associar Novo Membro */}
          <form
            onSubmit={handleAssociar}
            className="bg-[#F5FAF9] border border-[#C6D2D0]/70 rounded-xl p-4 space-y-3"
          >
            <h3 className="text-sm font-semibold text-[#0F273D] font-display">
              Associar Novo Membro
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              {/* Campo de busca com autocomplete */}
              <div className="sm:col-span-7 relative">
                <label className="block text-xs font-medium text-[#748598] mb-1">
                  Usuário
                </label>
                <div className="relative">
                  <Search
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#748598] pointer-events-none"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSelectedUser(null);
                    }}
                    placeholder="Buscar usuário por nome ou e-mail..."
                    className="w-full bg-white border border-[#C6D2D0] rounded-lg pl-9 pr-3 py-2 text-sm text-[#0F273D] placeholder:text-[#748598] focus:outline-none focus:border-[#0F273D]"
                  />
                </div>

                {/* Dropdown de resultados */}
                {(searching || searchResults.length > 0) && !selectedUser && (
                  <div className="absolute left-0 right-0 mt-1 bg-white border border-[#C6D2D0] rounded-lg shadow-lg z-20 max-h-48 overflow-y-auto">
                    {searching ? (
                      <div className="px-3 py-2.5 text-xs text-[#748598]">Buscando...</div>
                    ) : (
                      searchResults.map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => {
                            setSelectedUser(u);
                            setSearchQuery(u.nome);
                            setSearchResults([]);
                          }}
                          className="w-full px-3 py-2 flex items-center gap-2.5 text-left hover:bg-[#ECF6F4] transition-colors cursor-pointer"
                        >
                          <div className="w-7 h-7 rounded-full bg-[#0F273D] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                            {getInitials(u.nome) || 'U'}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-[#0F273D] truncate">{u.nome}</p>
                            <p className="text-[11px] text-[#748598] truncate">{u.email}</p>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Seletor de Papel */}
              <div className="sm:col-span-5">
                <label className="block text-xs font-medium text-[#748598] mb-1">
                  Papel no Projeto
                </label>
                <select
                  value={papel}
                  onChange={(e) => setPapel(e.target.value as 'MEMBER' | 'VIEWER')}
                  className="w-full bg-white border border-[#C6D2D0] rounded-lg px-3 py-2 text-sm text-[#0F273D] focus:outline-none focus:border-[#0F273D]"
                >
                  <option value="MEMBER">Membro (Executor / Editor)</option>
                  <option value="VIEWER">Observador (Somente leitura)</option>
                </select>
              </div>
            </div>

            {selectedUser && (
              <div className="flex items-center justify-between bg-white border border-[#2CE078] rounded-lg px-3 py-2 text-xs">
                <span className="text-[#0F273D]">
                  Selecionado: <strong>{selectedUser.nome}</strong> ({selectedUser.email})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedUser(null);
                    setSearchQuery('');
                  }}
                  className="text-[#748598] hover:text-[#0F273D]"
                >
                  Limpar
                </button>
              </div>
            )}

            <div className="flex justify-end pt-1">
              <Button
                type="submit"
                size="sm"
                variant="primary"
                disabled={submitting || !selectedUser}
                icon={<UserPlus size={15} strokeWidth={1.75} />}
              >
                {submitting ? 'Associando...' : 'Associar Membro'}
              </Button>
            </div>
          </form>

          {/* Confirmação rápida de remoção */}
          {memberToConfirm && (
            <div className="bg-[#DF4F52]/10 border border-[#DF4F52]/40 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-[#0F273D]">
                Tem certeza que deseja remover <strong>{memberToConfirm.nome}</strong> deste
                projeto?
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={removingId === memberToConfirm.usuarioId}
                  onClick={() => setConfirmingRemoveId(null)}
                >
                  Cancelar
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  disabled={removingId === memberToConfirm.usuarioId}
                  icon={<Check size={14} />}
                  onClick={() => handleDesassociar(memberToConfirm.usuarioId)}
                >
                  {removingId === memberToConfirm.usuarioId ? 'Removendo...' : 'Confirmar'}
                </Button>
              </div>
            </div>
          )}

          {/* 3.2. Seção: Membros Atuais do Projeto */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-[#0F273D] font-display">
                Membros Atuais do Projeto
              </h3>
              <span className="text-xs text-[#748598] tabular-nums">
                {membros.length} membro(s)
              </span>
            </div>

            {membros.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#748598]">
                Nenhum membro associado ainda.
              </p>
            ) : (
              <ul className="divide-y divide-[#C6D2D0]/70 border border-[#C6D2D0]/70 rounded-xl px-4">
                {membros.map((m) => (
                  <li
                    key={m.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-[#0F273D] text-white text-xs font-bold flex items-center justify-center shrink-0">
                        {getInitials(m.nome) || 'M'}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#0F273D] truncate">{m.nome}</p>
                        <p className="text-xs text-[#748598] truncate">{m.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant={PAPEL_VARIANT[m.papel]}>
                        {PAPEL_LABEL[m.papel] ?? m.papel}
                      </Badge>

                      {m.papel !== 'OWNER' && (
                        <button
                          type="button"
                          onClick={() => setConfirmingRemoveId(m.usuarioId)}
                          title={`Desassociar ${m.nome}`}
                          className="p-1.5 rounded-lg text-[#748598] hover:text-[#DF4F52] hover:bg-[#DF4F52]/10 transition-colors cursor-pointer"
                        >
                          <UserMinus size={16} strokeWidth={1.75} />
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

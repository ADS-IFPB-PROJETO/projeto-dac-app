import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  Mail,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Topbar } from '@/components/layout/Topbar';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import {
  getDecodedUserFromToken,
  logoutUsuario,
  redefinirSenhaComToken,
  solicitarRedefinicaoSenha,
} from '@/services/auth';
import { api } from '@/services/api';

interface ToastState {
  type: 'success' | 'error';
  message: string;
}

/**
 * T10 - Perfil do Usuário (/perfil)
 */
export function Perfil() {
  const navigate = useNavigate();

  const [userId, setUserId] = useState<number | null>(null);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [loadingUser, setLoadingUser] = useState(true);
  const [savingInfo, setSavingInfo] = useState(false);

  // Segurança / Alteração de Senha
  const [senhaAtual, setSenhaAtual] = useState('');
  const [tokenReset, setTokenReset] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarNovaSenha, setConfirmarNovaSenha] = useState('');
  const [showNovaSenha, setShowNovaSenha] = useState(false);
  const [showConfirmarSenha, setShowConfirmarSenha] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [sendingResetEmail, setSendingResetEmail] = useState(false);

  const [loggingOut, setLoggingOut] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  function showToast(type: 'success' | 'error', message: string) {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  }

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      setLoadingUser(true);
      try {
        const { data } = await api.get<{ id: number; nome: string; email: string }>(
          '/v1/usuarios/me'
        );
        if (active && data) {
          setUserId(data.id);
          setNome(data.nome);
          setEmail(data.email);
        }
      } catch {
        const decoded = getDecodedUserFromToken();
        if (active) {
          if (decoded.nome) setNome(decoded.nome);
          if (decoded.email && !/^\d+$/.test(decoded.email)) setEmail(decoded.email);
          if (decoded.id) setUserId(decoded.id);
        }
      } finally {
        if (active) setLoadingUser(false);
      }
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  const initials = (nome || email || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  async function handleSaveInfo(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim() || !email.trim()) {
      showToast('error', 'Nome completo e e-mail são obrigatórios.');
      return;
    }

    setSavingInfo(true);
    try {
      if (userId) {
        await api.put(`/v1/usuarios/${userId}`, { nome: nome.trim(), email: email.trim() });
      }
      showToast('success', 'Informações do perfil atualizadas com sucesso!');
    } catch {
      showToast(
        'error',
        'A edição cadastral direta ainda não está disponível neste servidor.'
      );
    } finally {
      setSavingInfo(false);
    }
  }

  async function handleSendResetEmail() {
    if (!email.trim()) {
      showToast('error', 'Informe um e-mail válido para receber o código de redefinição.');
      return;
    }
    setSendingResetEmail(true);
    try {
      await solicitarRedefinicaoSenha(email.trim());
      showToast(
        'success',
        'Enviamos as instruções e o código de redefinição para o seu e-mail.'
      );
    } catch {
      showToast('error', 'Não foi possível enviar o e-mail de redefinição agora.');
    } finally {
      setSendingResetEmail(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();

    if (novaSenha.length < 8 || novaSenha.length > 16) {
      showToast('error', 'A nova senha deve ter entre 8 e 16 caracteres.');
      return;
    }
    if (novaSenha !== confirmarNovaSenha) {
      showToast('error', 'A confirmação da nova senha não coincide.');
      return;
    }

    setSavingPassword(true);
    try {
      if (tokenReset.trim()) {
        await redefinirSenhaComToken(tokenReset.trim(), {
          novaSenha,
          confirmarNovaSenha,
        });
      } else {
        if (!senhaAtual) {
          showToast(
            'error',
            'Informe sua senha atual ou o código recebido por e-mail.'
          );
          setSavingPassword(false);
          return;
        }
        await api.put('/v1/usuarios/senha', {
          senhaAtual,
          novaSenha,
          confirmarNovaSenha,
        });
      }

      setSenhaAtual('');
      setTokenReset('');
      setNovaSenha('');
      setConfirmarNovaSenha('');
      showToast('success', 'Senha redefinida com sucesso!');
    } catch {
      showToast(
        'error',
        'Não foi possível alterar a senha. Verifique a senha atual ou use o link enviado por e-mail.'
      );
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logoutUsuario();
    } finally {
      setLoggingOut(false);
      navigate('/login', { replace: true });
    }
  }

  async function handleDeleteAccount() {
    setDeletingAccount(true);
    try {
      await api.delete('/v1/usuarios/me');
      await logoutUsuario();
      navigate('/login', { replace: true });
    } catch {
      showToast(
        'error',
        'Não foi possível excluir sua conta agora. Tente novamente.'
      );
      setDeleteConfirmOpen(false);
    } finally {
      setDeletingAccount(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#ECF6F4] flex flex-col">
      <Topbar userName={nome || 'Usuário'} />

      {/* Toast discreto no canto superior direito */}
      {toast && (
        <div
          role="status"
          className={`fixed top-20 right-5 z-50 max-w-sm rounded-xl border px-4 py-3 shadow-lg flex items-center gap-2.5 text-sm font-medium transition-all ${
            toast.type === 'success'
              ? 'bg-[#2CE078] border-[#2CE078] text-[#0F273D]'
              : 'bg-[#DF4F52] border-[#DF4F52] text-white'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 size={18} className="shrink-0" />
          ) : (
            <AlertCircle size={18} className="shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      <main className="flex-1 w-full max-w-[680px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Breadcrumb e título */}
        <div>
          <button
            type="button"
            onClick={() => navigate('/projetos')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#748598] hover:text-[#0F273D] transition-colors cursor-pointer mb-2"
          >
            <ArrowLeft size={14} />
            Voltar para Projetos
          </button>
          <h1 className="text-2xl font-bold text-[#0F273D] font-display">Perfil do Usuário</h1>
          <p className="text-sm text-[#748598] mt-0.5">
            Gerencie seus dados cadastrais, senha de acesso e sessão.
          </p>
        </div>

        {/* Card 1: Informações Básicas */}
        <section className="bg-white border border-[#C6D2D0] rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-4">
            <div className="w-[72px] h-[72px] rounded-full bg-[#0F273D] border-2 border-[#2CE078] text-white text-xl font-bold flex items-center justify-center shrink-0">
              {initials || 'U'}
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[#0F273D] font-display">
                {loadingUser ? 'Carregando...' : nome || 'Usuário ORCA'}
              </h2>
              <p className="text-sm text-[#748598]">{email || 'Sem e-mail identificado'}</p>
            </div>
          </div>

          <form onSubmit={handleSaveInfo} className="space-y-4 pt-2 border-t border-[#C6D2D0]/50">
            <Input
              label="Nome Completo *"
              icon={<User size={16} />}
              placeholder="Seu nome completo"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
            />

            <Input
              label="E-mail *"
              type="email"
              icon={<Mail size={16} />}
              placeholder="seu.email@ifpb.edu.br"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <div className="flex justify-end">
              <Button type="submit" variant="primary" disabled={savingInfo || loadingUser}>
                {savingInfo ? 'Salvando...' : 'Salvar Informações'}
              </Button>
            </div>
          </form>
        </section>

        {/* Card 2: Segurança e Redefinição de Senha */}
        <section className="bg-white border border-[#C6D2D0] rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <KeyRound size={18} strokeWidth={1.75} className="text-[#0F273D]" />
                <h2 className="text-lg font-semibold text-[#0F273D] font-display">
                  Alterar Senha
                </h2>
              </div>
              <p className="text-xs text-[#748598] mt-1">
                Recomendamos usar uma senha forte com 8 a 16 caracteres, incluindo letras,
                números e símbolos.
              </p>
            </div>

            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={sendingResetEmail}
              onClick={handleSendResetEmail}
            >
              {sendingResetEmail ? 'Enviando...' : 'Enviar código por e-mail'}
            </Button>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4 pt-2 border-t border-[#C6D2D0]/50">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Senha Atual"
                type="password"
                placeholder="Digite sua senha atual"
                value={senhaAtual}
                onChange={(e) => setSenhaAtual(e.target.value)}
              />

              <Input
                label="Ou Código / Token de Redefinição"
                type="text"
                placeholder="Cole o código recebido por e-mail"
                value={tokenReset}
                onChange={(e) => setTokenReset(e.target.value)}
              />
            </div>

            <div className="relative">
              <Input
                label="Nova Senha (8 a 16 caracteres) *"
                type={showNovaSenha ? 'text' : 'password'}
                placeholder="Mínimo 8 caracteres"
                minLength={8}
                maxLength={16}
                className="pr-10"
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowNovaSenha((v) => !v)}
                className="absolute right-3 top-[30px] text-[#748598] hover:text-[#0F273D]"
                aria-label="Alternar visibilidade da nova senha"
              >
                {showNovaSenha ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <div className="relative">
              <Input
                label="Confirmar Nova Senha *"
                type={showConfirmarSenha ? 'text' : 'password'}
                placeholder="Repita a nova senha"
                minLength={8}
                maxLength={16}
                className="pr-10"
                value={confirmarNovaSenha}
                onChange={(e) => setConfirmarNovaSenha(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmarSenha((v) => !v)}
                className="absolute right-3 top-[30px] text-[#748598] hover:text-[#0F273D]"
                aria-label="Alternar visibilidade da confirmação de senha"
              >
                {showConfirmarSenha ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                variant="secondary"
                disabled={savingPassword}
                className="border-[#0F273D] text-[#0F273D] hover:bg-[#0F273D] hover:text-white"
              >
                {savingPassword ? 'Redefinindo...' : 'Redefinir Senha'}
              </Button>
            </div>
          </form>
        </section>

        {/* Card 3: Sessão / Sair da Conta */}
        <section className="bg-white border border-[#C6D2D0] rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#0F273D] font-display">
              Encerrar Sessão
            </h2>
            <p className="text-xs text-[#748598] mt-0.5">
              Desconecte sua conta deste dispositivo com segurança.
            </p>
          </div>

          <Button
            type="button"
            variant="danger"
            icon={<LogOut size={16} strokeWidth={1.75} />}
            disabled={loggingOut}
            onClick={handleLogout}
          >
            {loggingOut ? 'Saindo...' : 'Sair da Conta'}
          </Button>
        </section>

        {/* Card 4: Zona de Perigo */}
        <section className="bg-white border border-[#DF4F52]/50 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#DF4F52] font-display">
              Zona de Perigo
            </h2>
            <p className="text-xs text-[#748598] mt-1 max-w-md">
              Exclua permanentemente sua conta. Seus dados pessoais serão removidos e
              os vínculos com projetos serão desativados.
            </p>
          </div>

          <Button
            type="button"
            variant="danger"
            icon={<Trash2 size={16} strokeWidth={1.75} />}
            onClick={() => setDeleteConfirmOpen(true)}
          >
            Excluir Minha Conta
          </Button>
        </section>
      </main>

      {deleteConfirmOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0F273D]/60 flex items-center justify-center p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deletingAccount) {
              setDeleteConfirmOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-account-title"
            className="w-full max-w-md bg-white rounded-xl border border-[#C6D2D0] shadow-xl"
          >
            <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[#C6D2D0]/60">
              <div>
                <h2
                  id="delete-account-title"
                  className="text-lg font-semibold text-[#DF4F52] font-display"
                >
                  Excluir conta
                </h2>
                <p className="text-xs text-[#748598] mt-1">
                  Esta ação não pode ser desfeita.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteConfirmOpen(false)}
                disabled={deletingAccount}
                className="text-[#748598] hover:text-[#0F273D] cursor-pointer disabled:opacity-50"
                aria-label="Fechar confirmação"
              >
                <X size={18} strokeWidth={1.75} />
              </button>
            </div>

            <div className="px-5 py-5 space-y-3">
              <div className="flex items-start gap-3 rounded-lg bg-[#DF4F52]/10 border border-[#DF4F52]/30 px-4 py-3">
                <Trash2 size={18} strokeWidth={1.75} className="text-[#DF4F52] shrink-0 mt-0.5" />
                <p className="text-sm text-[#0F273D]">
                  Sua conta será anonimizada, seus dados pessoais serão removidos e seu
                  acesso será encerrado imediatamente.
                </p>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={deletingAccount}
                  onClick={() => setDeleteConfirmOpen(false)}
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  disabled={deletingAccount}
                  onClick={handleDeleteAccount}
                >
                  {deletingAccount ? 'Excluindo...' : 'Confirmar Exclusão'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState } from "react";
import { ArrowLeft, CheckCircle2, KeyRound, Lock } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { redefinirSenhaComToken } from "@/services/auth";

export function RedefinirSenha() {
  const { token: paramToken } = useParams<{ token?: string }>();
  const navigate = useNavigate();

  const [token, setToken] = useState(paramToken ?? "");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarNovaSenha, setConfirmarNovaSenha] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const cleanToken = token.trim();
    if (!cleanToken) {
      setError("Informe o código de recuperação.");
      return;
    }
    if (!novaSenha || novaSenha.length < 8) {
      setError("A nova senha deve ter pelo menos 8 caracteres.");
      return;
    }
    if (novaSenha !== confirmarNovaSenha) {
      setError("As senhas não coincidem.");
      return;
    }

    try {
      setLoading(true);
      await redefinirSenhaComToken(cleanToken, {
        novaSenha,
        confirmarNovaSenha,
      });
      setSuccess(true);
    } catch (err: unknown) {
      const apiMessage =
        (err as { response?: { data?: { detail?: string; message?: string } } })?.response?.data
          ?.detail ||
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(apiMessage || "Token inválido, expirado ou erro ao redefinir a senha.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#ECF6F4] flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white border border-[#C6D2D0] rounded-2xl shadow-sm p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-1.5">
          <div className="mx-auto w-11 h-11 rounded-xl bg-[#0F273D] text-white flex items-center justify-center">
            <KeyRound size={20} />
          </div>
          <h1 className="text-xl font-bold text-[#0F273D] font-display">
            Redefinir Senha
          </h1>
          <p className="text-xs text-[#748598]">
            Informe o código recebido por e-mail e escolha sua nova senha.
          </p>
        </div>

        {success ? (
          <div className="space-y-4 text-center">
            <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-[#ECF6F4] border border-[#C6D2D0] text-[#0F273D]">
              <CheckCircle2 size={28} className="text-[#1D7A5F]" />
              <p className="text-sm font-medium">Senha redefinida com sucesso!</p>
              <p className="text-xs text-[#748598]">
                Você já pode acessar o sistema com a sua nova senha.
              </p>
            </div>
            <Button
              type="button"
              className="w-full"
              onClick={() => navigate("/login")}
            >
              Ir para o Login
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
                {error}
              </div>
            )}

            <Input
              label="Código de recuperação"
              placeholder="Ex: 065577"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              disabled={Boolean(paramToken)}
              required
            />

            <Input
              label="Nova senha"
              type="password"
              placeholder="Mínimo de 8 caracteres"
              icon={<Lock size={16} />}
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
              required
            />

            <Input
              label="Confirmar nova senha"
              type="password"
              placeholder="Repita a nova senha"
              icon={<Lock size={16} />}
              value={confirmarNovaSenha}
              onChange={(e) => setConfirmarNovaSenha(e.target.value)}
              required
            />

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Redefinindo..." : "Redefinir Senha"}
            </Button>
          </form>
        )}

        <div className="text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#748598] hover:text-[#0F273D] transition-colors"
          >
            <ArrowLeft size={14} />
            Voltar para o login
          </Link>
        </div>
      </div>
    </div>
  );
}

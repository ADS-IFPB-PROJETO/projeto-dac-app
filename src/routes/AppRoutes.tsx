import { CadastroProjeto } from "@/pages/CadastroProjeto";
import { CadastroUsuario } from "@/pages/CadastroUsuario";
import { DashboardProjeto } from "@/pages/DashboardProjeto";
import { EmprestimosProjeto } from "@/pages/EmprestimosProjeto";
import { Login } from "@/pages/Login";
import { NovaMovimentacao } from "@/pages/NovaMovimentacao";
import { OrcamentoProjeto } from "@/pages/OrcamentoProjeto";
import { Perfil } from "@/pages/Perfil";
import { ProjetosHub } from "@/pages/ProjetosHub";
import { RedefinirSenha } from "@/pages/RedefinirSenha";
import { PrivateRoute } from "@/components/layout/PrivateRoute";
import { ProjectAccessRoute } from "@/components/layout/ProjectAccessRoute";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/cadastro" element={<CadastroUsuario />} />
        <Route path="/login" element={<Login />} />
        <Route path="/redefinir-senha" element={<RedefinirSenha />} />
        <Route path="/redefinir-senha/:token" element={<RedefinirSenha />} />

        <Route element={<PrivateRoute />}>
          <Route path="/" element={<Navigate to="/projetos" replace />} />
          <Route path="/projetos" element={<ProjetosHub />} />
          <Route path="/projetos/novo" element={<CadastroProjeto />} />
          <Route element={<ProjectAccessRoute />}>
            <Route path="/projetos/:id/editar" element={<CadastroProjeto />} />
            <Route path="/projetos/:id" element={<DashboardProjeto />} />
            <Route
              path="/projetos/:id/membros"
              element={<DashboardProjeto initialOpenMembros />}
            />
            <Route path="/projetos/:id/orcamento" element={<OrcamentoProjeto />} />
            <Route
              path="/projetos/:id/movimentacoes/nova"
              element={<NovaMovimentacao />}
            />
            <Route
              path="/projetos/:id/emprestimos"
              element={<EmprestimosProjeto />}
            />
          </Route>
          <Route path="/perfil" element={<Perfil />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/projetos" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

import { useEffect, useState } from 'react';
import { Navigate, Outlet, useParams } from 'react-router-dom';
import axios from 'axios';
import { buscarMeuPapelProjeto } from '@/services/projetos';

export function ProjectAccessRoute() {
  const { id } = useParams<{ id: string }>();
  const [status, setStatus] = useState<'checking' | 'allowed' | 'denied'>('checking');

  useEffect(() => {
    if (!id) {
      setStatus('denied');
      return;
    }

    let active = true;

    async function verificarAcesso() {
      try {
        const resultado = await buscarMeuPapelProjeto(id!);
        if (active) {
          setStatus(resultado.isMembro ? 'allowed' : 'denied');
        }
      } catch (error) {
        if (!active) return;

        if (
          axios.isAxiosError(error) &&
          (error.response?.status === 403 || error.response?.status === 404)
        ) {
          setStatus('denied');
          return;
        }

        // Mantem a experiencia de demonstracao quando o backend estiver indisponivel.
        setStatus('allowed');
      }
    }

    verificarAcesso();
    return () => {
      active = false;
    };
  }, [id]);

  if (status === 'checking') {
    return (
      <div className="min-h-screen bg-[#ECF6F4] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#C6D2D0] border-t-[#0F273D] animate-spin" />
      </div>
    );
  }

  if (status === 'denied') {
    return <Navigate to="/projetos" replace />;
  }

  return <Outlet />;
}

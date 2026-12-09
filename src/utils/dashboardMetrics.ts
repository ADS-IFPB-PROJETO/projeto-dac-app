import { DonutSlice } from '@/components/dashboard/DonutChart';
import { EmprestimoResDto, ExtratoEmprestimoResDto } from '@/services/emprestimos';
import { LancamentoDespesaResDto, RemessaResDto } from '@/services/movimentacoes';
import { ItemOrcamentoResDto } from '@/services/orcamento';
import { ProjetoResDto } from '@/services/projetos';

export interface DashboardMetrics {
  orcamentoPrevisto: number;
  totalExecutado: number;
  totalRemessas: number;
  totalEmprestimosRecebidos: number;
  totalEmprestimosDevolvidos: number;
  totalRecursos: number;
  totalSaidas: number;
  saldoDevedorEmprestimos: number;
  saldoDisponivel: number;
  baseItens: ItemOrcamentoResDto[];
}

export interface ExecucaoOrcamentariaChartData {
  slices: DonutSlice[];
  centerLabel: string;
  centerTotal: number;
  isExtrapolado: boolean;
}

/**
 * Consolida os indicadores financeiros do projeto a partir de uma única fonte
 * de execução para evitar divergências entre KPIs e gráficos.
 */
export function calcularMetricasDashboard(params: {
  projeto: ProjetoResDto | null;
  itens: ItemOrcamentoResDto[];
  despesas: LancamentoDespesaResDto[];
  remessas: RemessaResDto[];
  emprestimos: EmprestimoResDto[];
  extrato: ExtratoEmprestimoResDto | null;
}): DashboardMetrics {
  const { projeto, itens, despesas, remessas, emprestimos, extrato } = params;

  const orcamentoPrevisto = projeto?.valor ?? 0;

  const leafItens = itens.filter((item) => item.tipoItem === 'LEAF');
  const baseItens = leafItens.length > 0 ? leafItens : itens;

  const totalExecutadoItens = baseItens.reduce((acc, i) => acc + (i.valorExecutado || 0), 0);
  const totalDespesasLista = despesas.reduce((acc, d) => acc + (d.valorGasto || 0), 0);

  // Unifica a fonte de despesas executadas: quando há rubricas, usa o acumulado das rubricas
  // para manter 100% de consistência com o gráfico de Execução Orçamentária.
  const totalExecutado = baseItens.length > 0 ? totalExecutadoItens : totalDespesasLista;

  const totalRemessas = remessas.reduce((acc, r) => acc + (r.valor || 0), 0);
  const totalEmprestimosRecebidos =
    extrato?.totalRecebido ?? emprestimos.reduce((acc, e) => acc + (e.valor || 0), 0);
  const totalEmprestimosDevolvidos = extrato?.totalDevolvido ?? 0;
  const saldoDevedorEmprestimos =
    extrato?.saldoDevedor ?? Math.max(0, totalEmprestimosRecebidos - totalEmprestimosDevolvidos);

  const totalRecursos = orcamentoPrevisto + totalRemessas + totalEmprestimosRecebidos;
  const totalSaidas = totalExecutado + totalEmprestimosDevolvidos;
  const saldoDisponivel = totalRecursos - totalSaidas;

  return {
    orcamentoPrevisto,
    totalExecutado,
    totalRemessas,
    totalEmprestimosRecebidos,
    totalEmprestimosDevolvidos,
    totalRecursos,
    totalSaidas,
    saldoDevedorEmprestimos,
    saldoDisponivel,
    baseItens,
  };
}

/**
 * Resume a execução orçamentária apenas em gasto realizado e saldo disponível.
 */
export function calcularExecucaoOrcamentariaSlices(
  metrics: DashboardMetrics
): ExecucaoOrcamentariaChartData {
  const totalPrevistoItens = metrics.baseItens.reduce(
    (acc, item) => acc + Math.max(0, item.valorPrevisto || 0),
    0
  );
  const orcamentoBase = Math.max(metrics.orcamentoPrevisto, totalPrevistoItens);
  const gasto = Math.max(0, metrics.totalExecutado);
  const disponivel = Math.max(0, orcamentoBase - gasto);
  const isExtrapolado = orcamentoBase > 0 && gasto > orcamentoBase;

  return {
    slices: [
      { id: 'gasto', label: 'Já gasto', value: gasto, color: '#2CE078' },
      { id: 'disponivel', label: 'Disponível', value: disponivel, color: '#C6D2D0' },
    ],
    centerLabel: isExtrapolado ? 'Total Gasto' : 'Orçamento',
    centerTotal: isExtrapolado ? gasto : orcamentoBase,
    isExtrapolado,
  };
}

/**
 * Monta as fatias apenas com a composição das fontes de recurso (entradas),
 * sem misturar saídas no mesmo gráfico de rosca.
 */
export function calcularFontesRecursoSlices(metrics: DashboardMetrics): DonutSlice[] {
  return [
    {
      id: 'orcamento',
      label: 'Orçamento Base',
      value: metrics.orcamentoPrevisto,
      color: '#0F273D',
    },
    {
      id: 'remessas',
      label: 'Remessas / Aportes',
      value: metrics.totalRemessas,
      color: '#2CE078',
    },
    {
      id: 'emprestimos',
      label: 'Empréstimos Recebidos',
      value: metrics.totalEmprestimosRecebidos,
      color: '#DDA64B',
    },
  ];
}

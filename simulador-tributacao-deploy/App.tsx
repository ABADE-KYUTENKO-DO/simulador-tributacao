import React, { useState, useMemo, useEffect } from 'react';
import { Calculator, PlusCircle, AlertTriangle, Info, ArrowRight, Download } from 'lucide-react';
import { CurrencyInput } from './components/CurrencyInput';
import { InfoTooltip } from './components/InfoTooltip';
import { PJCard } from './components/PJCard';
import { IncomeData, DeductionsData, PJData, SectorType, CalculationResult } from './types';
import { formatCurrency, formatPercent, generateId } from './utils';

// --- Logic Constants ---
const THRESHOLD_EXEMPTION = 600000; // R$ 600k
const THRESHOLD_MAX_RATE = 1200000; // R$ 1.2M
const DENOMINATOR_RATE = 60000;     // Divisor for rate formula
const BASE_SUBTRACTION = 10;        // Subtract 10 from formula result
const MAX_RATE = 0.10;              // 10%

function App() {
  // --- State ---
  const [income, setIncome] = useState<IncomeData>({
    taxable: 0,
    rural: 0,
    exclusive: 0,
    exempt: 0,
    other: 0
  });

  const [deductions, setDeductions] = useState<DeductionsData>({
    irpfAdjustment: 0,
    exclusiveSource: 0,
    offshore14754: 0,
    definitive: 0,
    art6aWithholding: 0,
  });

  const [pjs, setPjs] = useState<PJData[]>([]);
  const [showReductorSection, setShowReductorSection] = useState(false);
  const [logoError, setLogoError] = useState(false);

  // --- Core Calculation Functions ---

  /**
   * Calculates the Gross Minimum Tax based on a given total income.
   * Pure function logic extracted for reuse in Reductor calculation.
   */
  const calculateGrossMinTaxScenario = (totalIncomeAmount: number) => {
    if (totalIncomeAmount <= THRESHOLD_EXEMPTION) {
      return { rate: 0, tax: 0 };
    }

    let rate = 0;
    if (totalIncomeAmount >= THRESHOLD_MAX_RATE) {
      rate = MAX_RATE;
    } else {
      // Formula: Alíquota % = (REND / 60.000) - 10
      // Result is in percentage number (e.g., 5.5), so divide by 100 for decimal
      const calculatedPercent = (totalIncomeAmount / DENOMINATOR_RATE) - BASE_SUBTRACTION;
      rate = Math.max(0, calculatedPercent / 100);
    }

    return {
      rate,
      tax: totalIncomeAmount * rate
    };
  };

  // --- Derived State / Main Calculation ---

  const totalIncome = useMemo(() => {
    return income.taxable + income.rural + income.exclusive + income.exempt + income.other;
  }, [income]);

  const mainScenario = useMemo(() => {
    return calculateGrossMinTaxScenario(totalIncome);
  }, [totalIncome]);

  // --- Reductor Logic (Art. 16-B) ---

  const reductorCalculation = useMemo(() => {
    let totalReductor = 0;
    const pjDetails = pjs.map(pj => {
      // 1. PJ Effective Rate
      const pjProfit = pj.accountingProfit || 1; // Avoid div by zero
      const effectiveRatePJ = pj.taxesPaid / pjProfit;

      // 2. PF Effective Rate (Marginal Impact)
      // Calculate tax WITH these dividends (Current Scenario)
      const taxWithDividends = mainScenario.tax;
      
      // Calculate tax WITHOUT these dividends
      const incomeWithoutDividends = Math.max(0, totalIncome - pj.dividendsReceived);
      const scenarioWithout = calculateGrossMinTaxScenario(incomeWithoutDividends);
      const taxWithoutDividends = scenarioWithout.tax;

      const marginalTaxIncrease = Math.max(0, taxWithDividends - taxWithoutDividends);
      
      const effectiveRatePF = pj.dividendsReceived > 0 
        ? marginalTaxIncrease / pj.dividendsReceived 
        : 0;

      // 3. Combined Rate
      const combinedRate = effectiveRatePJ + effectiveRatePF;

      // 4. Nominal Limit
      let nominalLimit = 0.34;
      if (pj.sector === SectorType.FINANCIAL_1) nominalLimit = 0.40;
      if (pj.sector === SectorType.FINANCIAL_2) nominalLimit = 0.45;

      // 5. Calculate Reductor
      const rateDifference = combinedRate - nominalLimit;
      const reductorValue = rateDifference > 0 ? rateDifference * pj.dividendsReceived : 0;

      totalReductor += reductorValue;

      return {
        id: pj.id,
        effectiveRatePJ,
        effectiveRatePF,
        combinedRate,
        nominalLimit,
        reductorValue
      };
    });

    return { totalReductor, pjDetails };
  }, [pjs, totalIncome, mainScenario]);

  // --- Final Result ---

  const finalResults: CalculationResult = useMemo(() => {
    const grossMinTax = mainScenario.tax;
    
    // Part 1: Deduct standard taxes and the 16-B reducer
    // We calculate the net liability BEFORE Art 6-A withholding
    let netPart1 = grossMinTax 
      - deductions.irpfAdjustment 
      - deductions.exclusiveSource 
      - deductions.offshore14754 
      - deductions.definitive 
      - reductorCalculation.totalReductor;

    // The minimum tax liability cannot be negative (i.e., if you already paid more "normal" tax than the minimum, you owe 0 additional minimum tax)
    if (netPart1 < 0) netPart1 = 0;

    // Part 2: Deduct Art 6-A withholding (Anticipation)
    const rawBalance = netPart1 - deductions.art6aWithholding;
    
    let finalTax = 0;
    let refundableBalance = 0;

    if (rawBalance > 0) {
        finalTax = rawBalance;
    } else {
        refundableBalance = Math.abs(rawBalance);
    }

    return {
      totalIncome,
      minTaxRate: mainScenario.rate,
      grossMinTax,
      totalReductor16B: reductorCalculation.totalReductor,
      netMinTaxPart1: netPart1,
      finalMinTax: finalTax,
      refundableBalance: refundableBalance
    };
  }, [mainScenario, deductions, reductorCalculation.totalReductor, totalIncome]);


  // --- Handlers ---

  const addPJ = () => {
    setPjs(prev => [...prev, {
      id: generateId(),
      name: '',
      sector: SectorType.GENERAL,
      accountingProfit: 0,
      taxesPaid: 0,
      dividendsReceived: 0
    }]);
    setShowReductorSection(true);
  };

  const updatePJ = (updatedPJ: PJData) => {
    setPjs(prev => prev.map(p => p.id === updatedPJ.id ? updatedPJ : p));
  };

  const removePJ = (id: string) => {
    setPjs(prev => prev.filter(p => p.id !== id));
  };

  const printPage = () => {
    window.print();
  };

  return (
    <div className="min-h-screen flex flex-col text-slate-800">
      
      {/* Disclaimer Header */}
      <div className="bg-amber-50 border-b border-amber-200 p-3 text-center text-xs md:text-sm text-amber-800 font-medium">
        <AlertTriangle size={14} className="inline-block mr-2 mb-0.5"/>
        Simulação meramente ilustrativa. Não substitui a apuração oficial nem consultoria profissional. Baseado no PL 1.087/2025.
      </div>

      <header className="bg-white shadow-sm py-6 px-4 md:px-8">
        <div className="max-w-4xl mx-auto">
          
          {/* Logo Section - Centered */}
          <div className="mb-6 flex justify-center items-center min-h-[64px]">
            {!logoError ? (
              <img 
                src="./logo.png" 
                alt="Tax Accounting Auditoria e Consultoria Tributária" 
                className="h-14 md:h-20 w-auto object-contain"
                onError={(e) => setLogoError(true)}
              />
            ) : (
              /* Fallback text logo matching the visual style if image fails */
              <div className="flex flex-col justify-center items-center">
                 <span className="text-4xl md:text-5xl font-bold tracking-tighter text-blue-700 leading-none">
                   tax<span className="font-normal">accounting</span>
                 </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 mb-2">
            <div className="bg-blue-600 text-white p-2 rounded-lg">
              <Calculator size={24} />
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-slate-900">
              Simulador de Tributação Mínima de Altas Rendas
            </h1>
          </div>
          <p className="text-slate-500 text-sm md:text-base ml-1">
            Estime o impacto dos Arts. 16-A e 16-B da Lei nº 9.250/95.
          </p>
        </div>
      </header>

      <main className="flex-grow p-4 md:p-8 max-w-4xl mx-auto w-full space-y-8">

        {/* SEÇÃO 1: RENDIMENTOS */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
            <h2 className="font-semibold text-lg text-slate-800 flex items-center gap-2">
              <span className="bg-blue-100 text-blue-600 text-xs font-bold px-2 py-1 rounded-full">1</span>
              Rendimentos (Base Art. 16-A)
            </h2>
            <InfoTooltip text="Inclua todos os rendimentos tributáveis, isentos ou exclusivos exigidos pela lei, exceto os expressamente excluídos (ex: poupança, LCI/LCA, dividendos até 2025)." />
          </div>
          
          <div className="p-6">
            <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-6 text-sm text-blue-800">
              <strong>Atenção:</strong> Não inclua rendimentos excluídos pela lei (ex: dividendos de resultados até 2025, poupança, LCI/LCA, FIIs/FIAGRO isentos, etc.).
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <CurrencyInput
                label="Rendimentos tributáveis (Ajuste Anual)"
                tooltip="Salários, aluguéis, pensões, pro labore, etc."
                value={income.taxable}
                onChange={(v) => setIncome(prev => ({ ...prev, taxable: v }))}
              />
              <CurrencyInput
                label="Resultado da Atividade Rural"
                tooltip="Base de cálculo conforme Lei 8.023/90"
                value={income.rural}
                onChange={(v) => setIncome(prev => ({ ...prev, rural: v }))}
              />
              <CurrencyInput
                label="Rend. Exclusivos na Fonte"
                tooltip="Ex: Aplicações financeiras não isentas, JCP, etc."
                value={income.exclusive}
                onChange={(v) => setIncome(prev => ({ ...prev, exclusive: v }))}
              />
              <CurrencyInput
                label="Rend. Isentos/Alíquota Zero"
                tooltip="Dividendos de 2026 em diante, Juros isentos incluídos, etc."
                value={income.exempt}
                onChange={(v) => setIncome(prev => ({ ...prev, exempt: v }))}
              />
              <CurrencyInput
                label="Outros Rendimentos"
                tooltip="Outras verbas que compõem a base da tributação mínima"
                value={income.other}
                onChange={(v) => setIncome(prev => ({ ...prev, other: v }))}
              />
              
              {/* Totalizer Display */}
              <div className="md:col-span-1 flex flex-col justify-end pb-4">
                 <div className="text-right">
                    <span className="text-sm text-slate-500 font-medium uppercase tracking-wide">Renda Total (REND)</span>
                    <div className={`text-2xl font-bold ${totalIncome > THRESHOLD_EXEMPTION ? 'text-slate-900' : 'text-green-600'}`}>
                      {formatCurrency(totalIncome)}
                    </div>
                    {totalIncome <= THRESHOLD_EXEMPTION && (
                      <span className="text-xs text-green-600 font-medium block mt-1">
                        Isento de tributação mínima (≤ R$ 600k)
                      </span>
                    )}
                 </div>
              </div>
            </div>
          </div>
        </section>

        {/* SEÇÃO 2: DEDUÇÕES */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 px-6 py-4 border-b border-slate-100">
            <h2 className="font-semibold text-lg text-slate-800 flex items-center gap-2">
              <span className="bg-blue-100 text-blue-600 text-xs font-bold px-2 py-1 rounded-full">2</span>
              Impostos Pagos / Dedutíveis
            </h2>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <CurrencyInput
              label="IRPF Ajuste Anual (Normal)"
              tooltip="Imposto devido na tabela progressiva antes da tributação mínima"
              value={deductions.irpfAdjustment}
              onChange={(v) => setDeductions(prev => ({ ...prev, irpfAdjustment: v }))}
            />
             <CurrencyInput
              label="IRRF Exclusivo na Fonte"
              tooltip="Sobre rendimentos incluídos na base acima"
              value={deductions.exclusiveSource}
              onChange={(v) => setDeductions(prev => ({ ...prev, exclusiveSource: v }))}
            />
             <CurrencyInput
              label="IRPF Lei 14.754 (Offshore/Trust)"
              tooltip="Referente a rendimentos incluídos na base"
              value={deductions.offshore14754}
              onChange={(v) => setDeductions(prev => ({ ...prev, offshore14754: v }))}
            />
             <CurrencyInput
              label="IRPF Definitivo / Outros"
              tooltip="Sobre rendimentos incluídos na base"
              value={deductions.definitive}
              onChange={(v) => setDeductions(prev => ({ ...prev, definitive: v }))}
            />
            <div className="md:col-span-2 border-t border-dashed pt-4">
               <CurrencyInput
                label="IRRF Antecipado Dividendos (Art. 6º-A)"
                tooltip="Retenção mensal de 10% paga pelas PJs (deduzido ao final)"
                value={deductions.art6aWithholding}
                onChange={(v) => setDeductions(prev => ({ ...prev, art6aWithholding: v }))}
              />
            </div>
          </div>
        </section>

        {/* SEÇÃO 3: REDUTOR (Opcional) */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
            <h2 className="font-semibold text-lg text-slate-800 flex items-center gap-2">
              <span className="bg-blue-100 text-blue-600 text-xs font-bold px-2 py-1 rounded-full">3</span>
              Cálculo do Redutor (Art. 16-B)
              <span className="ml-2 text-xs font-normal text-slate-500 bg-slate-200 px-2 py-0.5 rounded">Opcional</span>
            </h2>
             <button 
              onClick={addPJ}
              className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-800"
             >
               <PlusCircle size={16} />
               Adicionar PJ
             </button>
          </div>

          <div className="p-6 bg-slate-50/50">
            {pjs.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <p className="mb-4">Caso tenha recebido dividendos de PJs com carga tributária efetiva elevada, você pode ter direito a um redutor.</p>
                <button 
                  onClick={addPJ}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 shadow-sm text-slate-700 font-medium rounded-md hover:bg-slate-50 transition-colors"
                >
                  <PlusCircle size={18} />
                  Simular Redutor
                </button>
              </div>
            ) : (
              <div>
                 {pjs.map((pj, index) => {
                    const details = reductorCalculation.pjDetails.find(d => d.id === pj.id);
                    return (
                      <PJCard 
                        key={pj.id} 
                        pj={pj} 
                        onChange={updatePJ} 
                        onRemove={removePJ}
                        effectiveRatePJ={details?.effectiveRatePJ || 0}
                      />
                    );
                 })}
                 
                 <div className="mt-4 flex justify-end items-center gap-4 bg-blue-50 p-4 rounded-lg border border-blue-100">
                    <div className="text-right">
                      <p className="text-sm text-blue-800">Redutor Total Calculado</p>
                      <p className="text-xl font-bold text-blue-900">{formatCurrency(reductorCalculation.totalReductor)}</p>
                    </div>
                 </div>
                 <p className="text-xs text-slate-500 mt-2 text-right">* Este valor será deduzido automaticamente do imposto mínimo.</p>
              </div>
            )}
          </div>
        </section>

        {/* SEÇÃO 4: RESULTADO */}
        <section className="bg-slate-900 text-white rounded-xl shadow-lg overflow-hidden">
          <div className="px-6 py-6 border-b border-slate-700">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Calculator size={24} className="text-blue-400"/>
              Resultado da Simulação
            </h2>
          </div>

          <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Left: Big Numbers */}
            <div className="space-y-6">
                <div>
                  <p className="text-slate-400 text-sm uppercase tracking-wider mb-1">Renda Total (REND)</p>
                  <p className="text-2xl font-medium">{formatCurrency(finalResults.totalIncome)}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div>
                      <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Alíquota Mínima</p>
                      <p className="text-xl font-medium text-blue-300">{formatPercent(finalResults.minTaxRate)}</p>
                   </div>
                   <div>
                      <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Imposto Bruto</p>
                      <p className="text-xl font-medium text-blue-300">{formatCurrency(finalResults.grossMinTax)}</p>
                   </div>
                </div>

                <div className="border-t border-slate-700 pt-6">
                  {finalResults.refundableBalance > 0 ? (
                    <>
                      <p className="text-slate-400 text-sm uppercase tracking-wider mb-2">Saldo a Restituir / Crédito</p>
                      <p className="text-4xl font-bold text-blue-400">{formatCurrency(finalResults.refundableBalance)}</p>
                      <p className="text-slate-400 text-xs mt-2">
                        Valor pago a maior a título de antecipação (Art. 6º-A) que pode ser restituído ou compensado na declaração.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-slate-400 text-sm uppercase tracking-wider mb-2">Adicional a Pagar (Tributação Mínima)</p>
                      <p className="text-4xl font-bold text-green-400">{formatCurrency(finalResults.finalMinTax)}</p>
                      <p className="text-slate-400 text-xs mt-2">Este valor deve ser somado ao IRPF apurado na declaração.</p>
                    </>
                  )}
                </div>
            </div>

            {/* Right: Step by Step */}
            <div className="bg-slate-800 rounded-lg p-5 text-sm space-y-3 font-mono text-slate-300">
               <h3 className="text-white font-sans font-medium mb-4 border-b border-slate-700 pb-2">Demonstrativo de Cálculo</h3>
               
               <div className="flex justify-between">
                 <span>(+) Imposto Mínimo Bruto</span>
                 <span>{formatCurrency(finalResults.grossMinTax)}</span>
               </div>
               <div className="flex justify-between text-red-300">
                 <span>(-) Impostos Normais (Seção 2)</span>
                 <span>- {formatCurrency(deductions.irpfAdjustment + deductions.exclusiveSource + deductions.offshore14754 + deductions.definitive)}</span>
               </div>
               {finalResults.totalReductor16B > 0 && (
                 <div className="flex justify-between text-green-300">
                   <span>(-) Redutor Art. 16-B</span>
                   <span>- {formatCurrency(finalResults.totalReductor16B)}</span>
                 </div>
               )}
               <div className="border-t border-slate-700 my-2 pt-2 flex justify-between font-bold text-white">
                 <span>(=) Subtotal (Mínimo devido antes antecipação)</span>
                 <span>{formatCurrency(finalResults.netMinTaxPart1)}</span>
               </div>
               {deductions.art6aWithholding > 0 && (
                 <div className="flex justify-between text-red-300">
                   <span>(-) IRRF Art. 6º-A (Antecipação)</span>
                   <span>- {formatCurrency(deductions.art6aWithholding)}</span>
                 </div>
               )}
               <div className="border-t border-white my-2 pt-2 flex justify-between font-bold text-base">
                 <span>(=) {finalResults.refundableBalance > 0 ? "SALDO A RESTITUIR" : "IMPOSTO MÍNIMO FINAL"}</span>
                 <span className={finalResults.refundableBalance > 0 ? "text-blue-400" : "text-green-400"}>
                    {finalResults.refundableBalance > 0 ? formatCurrency(finalResults.refundableBalance) : formatCurrency(finalResults.finalMinTax)}
                 </span>
               </div>
            </div>

          </div>

          <div className="bg-slate-950 px-6 py-4 flex justify-between items-center">
             <span className="text-xs text-slate-500">Exercício 2027 (Ano-calendário 2026)</span>
             <button onClick={printPage} className="text-blue-400 hover:text-white flex items-center gap-2 text-sm transition-colors">
               <Download size={16} />
               Imprimir / Salvar PDF
             </button>
          </div>
        </section>

      </main>

      <footer className="bg-white border-t border-slate-200 py-8 mt-8">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="text-slate-600 text-sm mb-2 font-medium">
            Simulador de Tributação Mínima - Baseado no texto do PL 1.087/2025.
          </p>
          <p className="text-slate-500 text-sm mb-4">
            Desenvolvido pela <strong className="text-slate-700">Tax Accounting Auditoria e Consultoria Tributária</strong>
          </p>
          <p className="text-slate-400 text-xs max-w-2xl mx-auto">
            AVISO LEGAL: Esta ferramenta foi desenvolvida para fins didáticos e ilustrativos. 
            Os cálculos consideram premissas simplificadas e podem não cobrir todas as particularidades da legislação tributária. 
            Para a apuração oficial do imposto e tomada de decisões financeiras, consulte um contador ou advogado tributarista de sua confiança.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
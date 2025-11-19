import React from 'react';
import { PJData, SectorType } from '../types';
import { CurrencyInput } from './CurrencyInput';
import { Trash2 } from 'lucide-react';
import { formatPercent } from '../utils';

interface PJCardProps {
  pj: PJData;
  onChange: (updatedPj: PJData) => void;
  onRemove: (id: string) => void;
  effectiveRatePJ: number; // Calculated in parent
}

export const PJCard: React.FC<PJCardProps> = ({ pj, onChange, onRemove, effectiveRatePJ }) => {
  
  const handleSectorChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange({ ...pj, sector: e.target.value as SectorType });
  };

  const getSectorDescription = (sector: SectorType) => {
    switch (sector) {
      case SectorType.GENERAL: return "Demais empresas (34%)";
      case SectorType.FINANCIAL_1: return "Seguradoras/Capitalização e assemelhados (40%)";
      case SectorType.FINANCIAL_2: return "Bancos/Financeiras (45%)";
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 mb-4 shadow-sm relative">
      <button 
        onClick={() => onRemove(pj.id)}
        className="absolute top-4 right-4 text-red-400 hover:text-red-600 transition-colors"
        title="Remover PJ"
      >
        <Trash2 size={18} />
      </button>
      
      <h4 className="font-semibold text-slate-700 mb-4 border-b pb-2">Dados da Pessoa Jurídica</h4>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="col-span-1 md:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1">Nome da Empresa (Opcional)</label>
          <input 
            type="text" 
            value={pj.name}
            onChange={(e) => onChange({...pj, name: e.target.value})}
            className="block w-full rounded-md border-slate-300 border px-3 py-2 text-sm focus:border-blue-500 focus:ring-blue-500 bg-white text-slate-900 font-medium shadow-sm"
            placeholder="Ex: Minha Empresa LTDA"
          />
        </div>

        <div className="col-span-1 md:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1">Setor (Limite Nominal)</label>
          <select 
            value={pj.sector}
            onChange={handleSectorChange}
            className="block w-full rounded-md border-slate-300 border px-3 py-2 text-sm focus:border-blue-500 focus:ring-blue-500 bg-white text-slate-900 font-medium shadow-sm"
          >
            <option value={SectorType.GENERAL}>{getSectorDescription(SectorType.GENERAL)}</option>
            <option value={SectorType.FINANCIAL_1}>{getSectorDescription(SectorType.FINANCIAL_1)}</option>
            <option value={SectorType.FINANCIAL_2}>{getSectorDescription(SectorType.FINANCIAL_2)}</option>
          </select>
        </div>

        <CurrencyInput 
          label="Lucro Contábil do Exercício" 
          tooltip="Lucro antes do IRPJ e CSLL"
          value={pj.accountingProfit} 
          onChange={(val) => onChange({...pj, accountingProfit: val})}
        />

        <CurrencyInput 
          label="IRPJ + CSLL Devidos" 
          tooltip="Soma dos tributos sobre o lucro do exercício"
          value={pj.taxesPaid} 
          onChange={(val) => onChange({...pj, taxesPaid: val})}
        />

        <div className="col-span-1 md:col-span-2 bg-blue-50 p-2 rounded flex justify-between items-center">
            <span className="text-xs font-medium text-blue-800">Alíquota Efetiva da PJ:</span>
            <span className="font-bold text-blue-900">{formatPercent(effectiveRatePJ)}</span>
        </div>

        <div className="col-span-1 md:col-span-2 border-t pt-2 mt-2">
            <CurrencyInput 
            label="Total de Lucros/Dividendos Recebidos" 
            tooltip="Valor pago pela PJ à Pessoa Física no ano"
            value={pj.dividendsReceived} 
            onChange={(val) => onChange({...pj, dividendsReceived: val})}
            />
        </div>
      </div>
    </div>
  );
};
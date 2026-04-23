/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { 
  Wine, 
  Calculator, 
  Tag, 
  Database, 
  CreditCard, 
  ShoppingBag, 
  TrendingUp, 
  Trash2, 
  History as HistoryIcon, 
  Download,
  AlertCircle,
  Package,
  Layers,
  BarChart3,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  PurchaseType, 
  TaxCategory, 
  ProductIdentity, 
  CalculationResult,
  ILA_RATES,
  PurchaseValueType,
  RoundingMode
} from './types';
import { calculateLiquorMetrics, formatCLP, smartRound } from './utils';

export default function App() {
  // --- States ---
  const [product, setProduct] = useState<ProductIdentity>({
    name: '',
    description: '',
    supplier: '',
    volume: '',
    origin: '',
    alcoholGrade: '',
    barcode: ''
  });

  const [costs, setCosts] = useState({
    netInvoice: 0,
    purchaseType: PurchaseType.UNIT,
    valueType: PurchaseValueType.NET,
    roundingMode: RoundingMode.NORMAL,
    marginPercent: 35,
    taxCategory: TaxCategory.DESTILADOS,
    previousOffer: 0
  });

  const [commissions, setCommissions] = useState({
    debit: 1.5,
    credit: 3.0,
    delivery: 25.0,
    deliveryName: 'PedidosYa'
  });

  const [history, setHistory] = useState<(ProductIdentity & CalculationResult & { id: string; date: string })[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  // --- Calculations ---
  const results = useMemo(() => {
    return calculateLiquorMetrics(
      costs.netInvoice,
      costs.purchaseType,
      costs.taxCategory,
      costs.marginPercent,
      costs.valueType,
      commissions
    );
  }, [costs, commissions]);

  // --- Handlers ---
  const handleProductChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProduct(prev => ({ ...prev, [name]: value }));
  };

  const handleCostChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCosts(prev => ({ 
      ...prev, 
      [name]: name === 'purchaseType' || name === 'taxCategory' || name === 'valueType' || name === 'roundingMode' ? value : parseFloat(value) || 0 
    }));
  };

  const handleCommissionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCommissions(prev => ({ 
      ...prev, 
      [name]: name === 'deliveryName' ? value : parseFloat(value) || 0 
    }));
  };

  const addToHistory = () => {
    if (!product.name || costs.netInvoice === 0) return;
    const item = {
      ...product,
      ...results,
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toLocaleTimeString()
    };
    setHistory(prev => [item, ...prev].slice(0, 10)); // Keep last 10
  };

  const clearHistory = () => setHistory([]);

  const downloadCSV = () => {
    if (history.length === 0) return;
    const headers = ['Nombre', 'Proveedor', 'Costo Unit.', 'IVA', 'ILA', 'Precio Mostrador', 'Ganancia Unid.', 'Fecha'];
    const rows = history.map(item => [
      item.name,
      item.supplier || 'N/A',
      item.unitNet,
      item.ivaAmount,
      item.ilaAmount,
      item.counterPrice,
      item.netProfitUnit,
      item.date
    ]);
    const csvContent = [headers, ...rows].map(e => e.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `calc_pro_historial_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans p-0 flex flex-col">
      {/* Header Section */}
      <header className="px-6 py-4 flex justify-between items-center border-b border-slate-700 sticky top-0 z-10 bg-slate-900/80 backdrop-blur">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-blue-400">
            CALC PRO <span className="text-slate-500 font-light">| Licorería v2.1</span>
          </h1>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold flex items-center gap-1">
            Sistema de Costeo y Márgenes de Importación
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-slate-800 px-4 py-2 rounded border border-slate-700 hidden sm:block">
            <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-tighter">Fecha Proceso</span>
            <span className="text-sm font-mono italic text-slate-300">{new Date().toISOString().split('T')[0]}</span>
          </div>
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className="flex items-center gap-2 px-4 py-2 rounded border border-slate-700 text-xs font-bold uppercase tracking-wider hover:bg-slate-800 transition-colors"
          >
            <HistoryIcon className="w-4 h-4 text-blue-400" />
            <span className="hidden md:inline">Historial</span>
            <span className="bg-blue-600 text-white px-1.5 rounded text-[9px]">{history.length}</span>
          </button>
          <button 
            onClick={addToHistory}
            disabled={!product.name || costs.netInvoice === 0}
            className="bg-blue-600 px-6 py-2 rounded font-bold text-xs uppercase tracking-widest flex items-center cursor-pointer hover:bg-blue-500 transition-all shadow-lg shadow-blue-900/20 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            GUARDAR PRODUCTO
          </button>
        </div>
      </header>

      {/* Main Grid */}
      <main className="max-w-screen-2xl mx-auto w-full p-6 grid grid-cols-12 gap-6 flex-1">
        
        {/* Left: Identity & Costing (Input Area) */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          <section className="bg-slate-800/50 p-6 rounded-xl border border-slate-700 shadow-sm">
            <h2 className="text-xs font-bold text-blue-400 mb-6 uppercase tracking-widest flex items-center gap-2">
              <Tag className="w-4 h-4" />
              Identidad del Producto
            </h2>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] text-slate-500 uppercase font-bold mb-1 block">Nombre del Producto</label>
                <input 
                  type="text" 
                  name="name"
                  value={product.name}
                  onChange={handleProductChange}
                  placeholder="Ej: Johnnie Walker Black Label 750cc"
                  className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-colors placeholder:text-slate-700"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 uppercase font-bold mb-1 block">Proveedor / Distribuidor</label>
                <input 
                  type="text" 
                  name="supplier"
                  value={product.supplier}
                  onChange={handleProductChange}
                  placeholder="Ej: CCU, Embonor, Distribuidora X"
                  className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-colors placeholder:text-slate-700"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-slate-500 uppercase font-bold mb-1 block">Volumen (cc/L)</label>
                  <input 
                    type="text" 
                    name="volume"
                    value={product.volume}
                    onChange={handleProductChange}
                    placeholder="750cc"
                    className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 uppercase font-bold mb-1 block">Grado Alc.</label>
                  <input 
                    type="text" 
                    name="alcoholGrade"
                    value={product.alcoholGrade}
                    onChange={handleProductChange}
                    placeholder="40%"
                    className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-slate-500 uppercase font-bold mb-1 block">Origen</label>
                  <input 
                    type="text" 
                    name="origin"
                    value={product.origin}
                    onChange={handleProductChange}
                    placeholder="Escocia"
                    className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 uppercase font-bold mb-1 block">EAN/Barcode</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-600" />
                    <input 
                      type="text" 
                      name="barcode"
                      value={product.barcode}
                      onChange={handleProductChange}
                      placeholder="SCANNER..."
                      className="w-full bg-slate-900 border border-slate-600 rounded pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-colors font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-slate-800/50 p-6 rounded-xl border border-slate-700 shadow-sm">
            <h2 className="text-xs font-bold text-amber-400 mb-6 uppercase tracking-widest flex items-center gap-2">
              <Calculator className="w-4 h-4" />
              Parámetros de Compra
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-slate-500 uppercase font-bold mb-1 block">Tipo de Ingreso</label>
                  <select 
                    name="valueType"
                    value={costs.valueType}
                    onChange={handleCostChange}
                    className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-colors appearance-none cursor-pointer"
                  >
                    {Object.values(PurchaseValueType).map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 uppercase font-bold mb-1 block">Formato Compra</label>
                  <select 
                    name="purchaseType"
                    value={costs.purchaseType}
                    onChange={handleCostChange}
                    className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-colors appearance-none cursor-pointer"
                  >
                    {Object.values(PurchaseType).map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                  <label className="text-[10px] text-slate-500 uppercase font-bold mb-1 block">Valor {costs.valueType === PurchaseValueType.NET ? 'Neto Factura' : 'Bruto Total'}</label>
                  <input 
                    type="number" 
                    name="netInvoice"
                    value={costs.netInvoice || ''}
                    onChange={handleCostChange}
                    placeholder="$ 0"
                    className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-colors font-mono text-amber-200 font-bold"
                  />
                  <p className="text-[9px] text-slate-500 mt-1 italic leading-tight">
                    {costs.valueType === PurchaseValueType.GROSS 
                      ? 'Si ingresas "1000", la calculadora ignorará la suma de impuestos adicionales sobre el costo.' 
                      : 'Se sumarán IVA e ILA sobre este valor para determinar el costo total.'}
                  </p>
              </div>
              <div>
                  <label className="text-[10px] text-slate-500 uppercase font-bold mb-1 block">Impuestos (Categoría ILA)</label>
                  <select 
                    name="taxCategory"
                    value={costs.taxCategory}
                    onChange={handleCostChange}
                    className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-colors appearance-none cursor-pointer"
                  >
                    {Object.values(TaxCategory).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-slate-500 uppercase font-bold mb-1 block">Margen Objetivo (%)</label>
                  <div className="relative">
                    <TrendingUp className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                    <input 
                      type="number" 
                      name="marginPercent"
                      value={costs.marginPercent || ''}
                      onChange={handleCostChange}
                      className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-colors font-bold"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 uppercase font-bold mb-1 block">Modo de Redondeo</label>
                  <select 
                    name="roundingMode"
                    value={costs.roundingMode}
                    onChange={handleCostChange}
                    className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-2.5 text-xs focus:outline-none focus:border-blue-500 transition-colors appearance-none cursor-pointer font-bold text-blue-400"
                  >
                    {Object.values(RoundingMode).map(mode => (
                      <option key={mode} value={mode}>{mode}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Center: Detailed Breakdown */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          <section className="bg-slate-800 p-6 rounded-xl border border-slate-600 h-full flex flex-col">
            <h2 className="text-xs font-bold text-slate-400 mb-8 uppercase tracking-widest flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Desglose Técnico de Costos
            </h2>
            
            <div className="space-y-5 font-mono flex-1">
              <div className="flex justify-between border-b border-slate-700 pb-3">
                <span className="text-sm text-slate-400 italic">Neto Unitario:</span>
                <span className="text-sm text-white font-bold">{formatCLP(results.unitNet)}</span>
              </div>
              <div className="flex justify-between border-b border-slate-700 pb-3">
                <span className="text-sm text-slate-400 italic">IVA (19%):</span>
                <span className="text-sm text-white">{formatCLP(results.ivaAmount)}</span>
              </div>
              <div className="flex justify-between border-b border-slate-700 pb-3">
                <span className="text-sm text-slate-400 italic font-bold">ILA ({(ILA_RATES[costs.taxCategory] * 100).toFixed(1)}%):</span>
                <span className="text-sm text-orange-400">{formatCLP(results.ilaAmount)}</span>
              </div>
              <div className="flex justify-between bg-slate-900 p-4 rounded mt-6 border border-blue-900 shadow-inner">
                <span className="text-sm text-blue-400 font-bold uppercase tracking-tighter">Costo Total Bruto:</span>
                <span className="text-lg text-white font-black">{formatCLP(results.totalCost)}</span>
              </div>

              <div className="mt-10">
                <h3 className="text-[10px] text-slate-500 uppercase font-black mb-5 tracking-widest border-l-2 border-slate-600 pl-2">Comisiones de Canal</h3>
                <div className="space-y-4">
                  <div className="flex justify-between text-xs items-center">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-3.5 h-3.5 text-slate-500" />
                      <span className="text-slate-400">Transbank (Débito {commissions.debit}%)</span>
                    </div>
                    <span className="text-slate-300 font-bold">{formatCLP(results.counterPrice * (commissions.debit / 100))}</span>
                  </div>
                  <div className="flex justify-between text-xs items-center">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-3.5 h-3.5 text-blue-500" />
                      <span className="text-slate-400">Transbank (Crédito {commissions.credit}%)</span>
                    </div>
                    <span className="text-slate-300 font-bold">{formatCLP(results.counterPrice * (commissions.credit / 100))}</span>
                  </div>
                  <div className="flex justify-between text-xs items-center">
                    <div className="flex items-center gap-2">
                      <ShoppingBag className="w-3.5 h-3.5 text-red-500" />
                      <span className="text-slate-400">{commissions.deliveryName} ({commissions.delivery}%)</span>
                    </div>
                    <span className="text-slate-300 font-bold">{formatCLP(results.pedidosYaPrice * (commissions.delivery / 100))}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Example hint */}
            <div className="mt-8 p-4 bg-slate-900/50 rounded-lg border border-slate-700/50 text-[10px] text-slate-500 leading-relaxed italic">
              * El margen protegido en {commissions.deliveryName} se calcula incrementando el precio base para cubrir la comisión del {commissions.delivery}% sin afectar la utilidad neta esperada.
            </div>
          </section>
        </div>

        {/* Right: Final Pricing Results */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          <section className="bg-blue-600 p-8 rounded-xl shadow-2xl shadow-blue-900/40 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
              <Wine className="w-32 h-32 rotate-12" />
            </div>
            <label className="text-[10px] text-blue-200 uppercase font-black block mb-2 tracking-widest">Precio Mostrador (Sugerido)</label>
            <div className="flex items-baseline gap-4">
              <div className="text-5xl font-black text-white tracking-tighter drop-shadow-md">
                {formatCLP(smartRound(results.counterPrice, costs.roundingMode))}
              </div>
              {costs.previousOffer > 0 && (
                <div className="flex flex-col">
                  <span className="text-[10px] text-blue-300 line-through opacity-70 underline decoration-red-400">Err: {formatCLP(costs.previousOffer)}</span>
                  <span className={`text-[10px] font-bold px-1.5 rounded py-0.5 mt-1 ${smartRound(results.counterPrice, costs.roundingMode) < costs.previousOffer ? 'bg-emerald-500/30 text-emerald-300' : 'bg-red-500/30 text-red-300'}`}>
                    {smartRound(results.counterPrice, costs.roundingMode) < costs.previousOffer ? 'BAJA' : 'ALZA'}
                  </span>
                </div>
              )}
            </div>
            <p className="text-[10px] text-blue-100 mt-4 italic font-medium">Incluye IVA + ILA + Margen {costs.marginPercent}%</p>
          </section>

          <div className="grid grid-cols-2 gap-6">
            <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 shadow-sm">
              <label className="text-[10px] text-slate-500 uppercase font-black block mb-2 tracking-widest">Precio Débito</label>
              <div className="text-2xl font-black text-slate-100 font-mono tracking-tighter">
                {formatCLP(smartRound(results.debitPrice, costs.roundingMode))}
              </div>
            </div>
            <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 shadow-sm">
              <label className="text-[10px] text-slate-500 uppercase font-black block mb-2 tracking-widest">Precio Crédito</label>
              <div className="text-2xl font-black text-slate-100 font-mono tracking-tighter">
                {formatCLP(smartRound(results.creditPrice, costs.roundingMode))}
              </div>
            </div>
          </div>

          <div className="bg-red-900/20 p-5 rounded-xl border border-red-500/40 backdrop-blur-sm">
            <label className="text-[10px] text-red-400 uppercase font-black block mb-2 tracking-widest underline decoration-red-500/50 underline-offset-4">Precio {commissions.deliveryName} (App)</label>
            <div className="text-3xl font-black text-red-100 tracking-tighter font-mono">
              {formatCLP(smartRound(results.pedidosYaPrice, costs.roundingMode))}
            </div>
            <p className="text-[9px] text-red-500/80 mt-2 uppercase font-bold tracking-tighter flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> Margen protegido tras comisión {commissions.delivery}%
            </p>
          </div>

          <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 shadow-sm">
            <label className="text-[10px] text-slate-500 uppercase font-black block mb-4 tracking-widest">Precios por Pack</label>
            <div className="grid grid-cols-2 gap-3 font-mono">
              <div className="bg-slate-900 p-3 rounded border border-slate-700">
                <span className="text-[9px] text-slate-500 block uppercase">Pack x4</span>
                <span className="text-sm font-bold">{formatCLP(smartRound(results.packPrices.pack4, costs.roundingMode))}</span>
              </div>
              <div className="bg-slate-900 p-3 rounded border border-slate-700">
                <span className="text-[9px] text-slate-500 block uppercase">Pack x6</span>
                <span className="text-sm font-bold">{formatCLP(smartRound(results.packPrices.pack6, costs.roundingMode))}</span>
              </div>
              <div className="bg-slate-900 p-3 rounded border border-slate-700">
                <span className="text-[9px] text-slate-500 block uppercase">Base x12</span>
                <span className="text-sm font-bold">{formatCLP(smartRound(results.packPrices.box12, costs.roundingMode))}</span>
              </div>
              <div className="bg-slate-900 p-3 rounded border border-slate-700">
                <span className="text-[9px] text-slate-500 block uppercase">Caja x24</span>
                <span className="text-sm font-bold">{formatCLP(smartRound(results.packPrices.box24, costs.roundingMode))}</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xl flex flex-col items-center">
            <label className="text-[10px] text-slate-400 uppercase font-black mb-4 tracking-widest block w-full text-center">Previsualización Etiqueta (8x4 cm)</label>
          <div 
            id="printable-label"
            style={{ width: '302.4px', height: '151.2px' }}
            className="bg-white border-2 border-slate-900 p-4 flex flex-col justify-between relative overflow-hidden"
          >
            <div>
              <h3 className="text-black font-black text-lg uppercase leading-tight truncate">{product.name || 'NOMBRE PRODUCTO'}</h3>
              <div className="flex justify-between items-start">
                <p className="text-gray-500 text-[10px] uppercase font-bold">{product.volume || 'VOL'} | {product.alcoholGrade || 'GRAD'}</p>
                {product.supplier && <p className="text-gray-400 text-[8px] uppercase font-medium">{product.supplier}</p>}
              </div>
            </div>
            
            <div className="flex justify-between items-end">
              <div className="text-black">
                <p className="text-[9px] font-bold uppercase mb-[-4px]">Precio Total</p>
                <div className="flex items-baseline gap-1">
                  <p className="text-4xl font-black tracking-tighter">{formatCLP(smartRound(results.counterPrice, costs.roundingMode))}</p>
                </div>
              </div>
              <div className="w-20 text-right space-y-1">
                 {product.barcode ? (
                   <div className="bg-black h-8 w-full"></div>
                 ) : (
                   <div className="bg-gray-100 h-8 w-full border border-dashed border-gray-300 flex items-center justify-center text-[7px] text-gray-400 uppercase italic">Codify</div>
                 )}
                 <p className="text-[8px] font-mono text-black truncate tracking-tighter">{product.barcode || '000000000000'}</p>
              </div>
            </div>
          </div>
          <button 
            onClick={() => window.print()}
            className="mt-4 w-full py-2 bg-slate-900 text-white rounded text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all flex items-center justify-center gap-2"
          >
            <Download className="w-3.5 h-3.5" /> Imprimir Etiqueta (8x4)
          </button>
          </div>

          <div className={`p-8 rounded-xl border shadow-inner transition-colors duration-500 ${results.totalCost > 0 && (results.netProfitUnit / results.totalCost) < 0.15 ? 'bg-red-900/40 border-red-500/40' : 'bg-emerald-900/20 border-emerald-500/40'}`}>
            <div className="flex justify-between items-end mb-4">
              <label className={`text-xs uppercase font-black tracking-widest ${results.totalCost > 0 && (results.netProfitUnit / results.totalCost) < 0.15 ? 'text-red-400' : 'text-emerald-400'}`}>Ganancia Neta</label>
              <span className={`text-[10px] uppercase font-black ${results.totalCost > 0 && (results.netProfitUnit / results.totalCost) < 0.15 ? 'text-red-600' : 'text-emerald-600'}`}>Por Unidad</span>
            </div>
            <div className={`text-5xl font-black tracking-tighter mb-6 ${results.totalCost > 0 && (results.netProfitUnit / results.totalCost) < 0.15 ? 'text-red-100' : 'text-emerald-400'}`}>
              {formatCLP(results.netProfitUnit)}
            </div>
            <div className={`mt-4 pt-6 border-t space-y-3 ${results.totalCost > 0 && (results.netProfitUnit / results.totalCost) < 0.15 ? 'border-red-500/20' : 'border-emerald-500/20'}`}>
              <div className="flex justify-between text-xs items-center">
                <span className="text-slate-500 font-bold uppercase tracking-tighter">Ganancia x Compra ({costs.purchaseType}):</span>
                <span className={`font-black font-mono text-base ${results.totalCost > 0 && (results.netProfitUnit / results.totalCost) < 0.15 ? 'text-red-400' : 'text-emerald-400'}`}>{formatCLP(results.netProfitBox)}</span>
              </div>
              <div className="flex justify-between text-xs items-center">
                <span className="text-slate-500 font-bold uppercase tracking-tighter">Punto Equilibrio (Caja):</span>
                <span className="text-blue-400 font-black font-mono text-sm underline decoration-blue-500/30 underline-offset-4">Vender {Math.ceil(results.breakEvenUnits)} Unid.</span>
              </div>
              <div className="flex justify-between text-xs items-center">
                <span className="text-slate-500 font-bold uppercase tracking-tighter">ROI Estimado:</span>
                <span className={`font-black font-mono text-sm px-2 py-0.5 rounded ${results.totalCost > 0 && (results.netProfitUnit / results.totalCost) < 0.15 ? 'text-white bg-red-600 animate-pulse' : 'text-emerald-400'}`}>
                  {results.totalCost > 0 ? ((results.netProfitUnit / results.totalCost) * 100).toFixed(1) : '0'}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Console / History Bar */}
      <footer className="mx-6 mb-6 bg-slate-950 p-3 rounded border border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex gap-3">
          <div className="text-[10px] bg-slate-900 px-3 py-1 rounded border border-slate-700 text-slate-500 font-bold tracking-tighter flex items-center gap-2">
            <span className="text-slate-700 font-black uppercase">ESC:</span> Limpiar
          </div>
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className="text-[10px] bg-slate-800 px-3 py-1 rounded border border-slate-700 text-slate-400 font-bold tracking-tighter hover:bg-slate-700 transition-colors uppercase"
          >
            <span className="text-blue-400 font-black mr-1">F2:</span> Historial
          </button>
          <button 
            onClick={downloadCSV}
            className="text-[10px] bg-slate-800 px-3 py-1 rounded border border-slate-700 text-slate-400 font-bold tracking-tighter hover:bg-slate-700 transition-colors uppercase"
          >
            <span className="text-amber-400 font-black mr-1">F5:</span> Exportar CSV
          </button>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Conectado a Base Central - Sucursal Providencia</span>
          </div>
          <div className="h-4 w-px bg-slate-800"></div>
          <p className="text-[9px] font-mono text-slate-700">v2.1.0-STABLE</p>
        </div>
      </footer>

      {/* History Drawer Overlay */}
      <AnimatePresence>
        {showHistory && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHistory(false)}
              className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-full max-w-md bg-slate-900 z-50 border-l border-slate-700 shadow-2xl flex flex-col"
            >
              <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950">
                <h2 className="font-bold text-lg flex items-center gap-3 text-blue-400 uppercase tracking-widest">
                  <HistoryIcon className="w-5 h-5" /> Historial de Procesos
                </h2>
                <button onClick={() => setShowHistory(false)} className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-500">
                  <Trash2 className="w-5 h-5 rotate-45" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-6">
                {/* Commission Settings Section */}
                <div className="bg-slate-950 p-5 rounded-xl border border-slate-700 space-y-4">
                  <h3 className="text-[10px] text-blue-400 font-black uppercase tracking-widest flex items-center gap-2">
                    <Calculator className="w-3 h-3" /> Configuración de Comisiones
                  </h3>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[9px] text-slate-500 uppercase font-black">Débito (%)</label>
                      <input 
                        type="number" 
                        step="0.1"
                        name="debit"
                        value={commissions.debit}
                        onChange={handleCommissionChange}
                        className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs font-mono text-blue-100"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] text-slate-500 uppercase font-black">Crédito (%)</label>
                      <input 
                        type="number" 
                        step="0.1"
                        name="credit"
                        value={commissions.credit}
                        onChange={handleCommissionChange}
                        className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs font-mono text-blue-100"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-800">
                    <div className="space-y-1">
                      <label className="text-[9px] text-slate-500 uppercase font-black">App Name</label>
                      <input 
                        type="text" 
                        name="deliveryName"
                        value={commissions.deliveryName}
                        onChange={handleCommissionChange}
                        className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs text-red-400 font-bold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] text-slate-500 uppercase font-black">App Com. (%)</label>
                      <input 
                        type="number" 
                        step="0.1"
                        name="delivery"
                        value={commissions.delivery}
                        onChange={handleCommissionChange}
                        className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs font-mono text-red-100"
                      />
                    </div>
                  </div>
                </div>

                <div className="h-px bg-slate-800 my-2" />

                {history.length === 0 ? (
                  <div className="py-20 flex flex-col items-center justify-center text-slate-700 gap-4 opacity-40">
                    <Database className="w-16 h-16" />
                    <p className="text-xs font-black uppercase tracking-widest">No hay registros de proceso</p>
                  </div>
                ) : (
                  history.map((item) => (
                    <motion.div 
                      key={item.id}
                      layout
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="p-5 bg-slate-800/40 rounded-xl border border-slate-700 hover:border-blue-500/50 transition-all cursor-pointer group"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="font-black text-sm text-slate-100 group-hover:text-blue-400 transition-colors uppercase tracking-tight">{item.name}</h4>
                          <div className="flex items-center gap-2 mt-1">
                             <span className="text-[9px] bg-slate-900 text-slate-500 px-2 py-0.5 rounded uppercase font-bold">{item.date}</span>
                             <span className="text-[9px] bg-blue-900/30 text-blue-400 px-2 py-0.5 rounded uppercase font-bold">{item.purchaseType}</span>
                             {item.supplier && (
                               <span className="text-[9px] bg-amber-900/30 text-amber-400 px-2 py-0.5 rounded uppercase font-bold">Prov: {item.supplier}</span>
                             )}
                          </div>
                        </div>
                        <span className="text-sm font-black text-blue-400 font-mono">
                          {formatCLP(smartRound(item.counterPrice, costs.roundingMode))}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-[9px] font-mono border-t border-slate-800 pt-4 mt-2">
                        <div className="space-y-1">
                          <p className="text-slate-600 uppercase font-black">BRUTO UNIT</p>
                          <p className="text-slate-300 font-bold">{formatCLP(item.totalCost)}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-slate-600 uppercase font-black">APP PRICE</p>
                          <p className="text-red-400 font-bold">{formatCLP(smartRound(item.pedidosYaPrice, costs.roundingMode))}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-slate-600 uppercase font-black">NET PROFIT</p>
                          <p className="text-emerald-400 font-black">{formatCLP(item.netProfitUnit)}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>

              <div className="p-6 bg-slate-950 border-t border-slate-800 grid grid-cols-2 gap-4">
                <button 
                  onClick={clearHistory}
                  className="flex items-center justify-center gap-2 px-4 py-4 bg-slate-900 border border-slate-700 rounded text-[10px] font-black uppercase tracking-widest text-slate-500 hover:bg-slate-800 hover:text-red-400 transition-all"
                >
                  <Trash2 className="w-4 h-4" /> Borrar Todo
                </button>
                <button 
                  onClick={downloadCSV}
                  className="flex items-center justify-center gap-2 px-4 py-4 bg-blue-600 text-white rounded text-[10px] font-black uppercase tracking-widest hover:bg-blue-50 transition-all hover:text-blue-600 shadow-xl"
                >
                  <Download className="w-4 h-4" /> Exportar CSV
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

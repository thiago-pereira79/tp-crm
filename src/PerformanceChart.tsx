import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from 'recharts';

export default function PerformanceChart({data}:{data:Array<{month:string;value:number}>}){
  const brl=(cents:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0}).format(cents/100);
  return <ResponsiveContainer width="100%" height="100%"><AreaChart data={data} margin={{top:12,right:6,left:-22,bottom:0}}><defs><linearGradient id="revenue" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#5759e8" stopOpacity={.18}/><stop offset="100%" stopColor="#5759e8" stopOpacity={0}/></linearGradient></defs><CartesianGrid vertical={false} stroke="#eef0f5" strokeDasharray="3 5"/><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill:'#9aa1b1',fontSize:11}} dy={10}/><Tooltip formatter={(value)=>[brl(Number(value)*100000),'Valor de oportunidades']}/><Area type="monotone" dataKey="value" stroke="#5759e8" strokeWidth={2.5} fill="url(#revenue)" activeDot={{r:5,strokeWidth:0}}/></AreaChart></ResponsiveContainer>;
}

import React, { ReactNode } from 'react';
import { 
  LayoutDashboard, 
  Wand2, 
  History, 
  Settings, 
  CreditCard, 
  LogOut, 
  Menu,
  Sparkles,
  Zap,
  Key
} from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
}

const SidebarItem = ({ 
  icon: Icon, 
  label, 
  active = false, 
  pro = false,
  onClick
}: { 
  icon: any, 
  label: string, 
  active?: boolean, 
  pro?: boolean,
  onClick?: () => void
}) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-300 group relative overflow-hidden
      ${active 
        ? 'bg-tiktok-teal text-black shadow-[0_0_15px_rgba(37,244,238,0.4)]' 
        : 'text-slate-400 hover:bg-white/5 hover:text-white'
      }
    `}
  >
    <Icon size={20} className={active ? 'text-black' : 'text-slate-500 group-hover:text-white transition-colors'} />
    <span className="flex-1 text-left tracking-wide">{label}</span>
    {pro && (
      <span className="text-[9px] font-bold uppercase tracking-widest bg-gradient-to-r from-tiktok-red to-pink-600 text-white px-2 py-0.5 rounded-full shadow-sm">
        PRO
      </span>
    )}
  </button>
);

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const handleConfigureApi = async () => {
    if (window.aistudio && window.aistudio.openSelectKey) {
      await window.aistudio.openSelectKey();
      // Reload to ensure the new key is picked up by process.env if needed, 
      // although Gemini service instantiates dynamically.
      window.location.reload();
    } else {
      alert("Para uso externo, configure a variável de ambiente API_KEY em seu arquivo .env ou provedor de hospedagem.");
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col w-72 bg-[#0F172A] border-r border-slate-800/50 fixed h-full z-20 shadow-2xl">
        {/* Logo Area */}
        <div className="h-24 flex items-center px-8 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-tiktok-teal to-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-tiktok-teal/20">
              <Sparkles className="text-black w-6 h-6 fill-black/20" />
            </div>
            <div>
              <h1 className="font-display font-bold text-xl tracking-tight leading-none text-white">FlowStudio</h1>
              <span className="text-[10px] text-slate-400 font-medium tracking-[0.2em] uppercase">IA Criativa</span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 px-4 py-8 space-y-2 overflow-y-auto">
          <div className="px-4 mb-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Menu Principal</div>
          <SidebarItem icon={LayoutDashboard} label="Painel" />
          <SidebarItem icon={Wand2} label="Estúdio IA" active={true} />
          <SidebarItem icon={History} label="Meus Projetos" />
          
          <div className="px-4 mb-3 mt-10 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Conta</div>
          <SidebarItem icon={CreditCard} label="Assinatura" pro={true} />
          <SidebarItem icon={Key} label="Configurar API" onClick={handleConfigureApi} />
          <SidebarItem icon={Settings} label="Configurações" />
        </div>

        {/* Upgrade Card */}
        <div className="p-4">
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-4 border border-white/5 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-20 h-20 bg-tiktok-teal/10 rounded-full blur-2xl -mr-10 -mt-10 group-hover:bg-tiktok-teal/20 transition-all"></div>
                <div className="flex items-center gap-2 mb-2 text-white font-bold text-sm">
                    <Zap size={14} className="text-yellow-400 fill-yellow-400" /> Plano Premium
                </div>
                <p className="text-xs text-slate-400 mb-3">Liberar exportação 4K e roteiros ilimitados.</p>
                <button className="w-full py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-lg transition-colors border border-white/5">
                    Ver Preços
                </button>
            </div>
        </div>

        {/* User Footer */}
        <div className="p-4 border-t border-white/5 bg-[#0b1120]">
          <button className="flex items-center gap-3 w-full p-2 hover:bg-white/5 rounded-xl transition-colors">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 border-2 border-[#0F172A] shadow-sm flex items-center justify-center text-white font-bold text-xs">
                JD
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm font-bold text-white">João Silva</p>
              <p className="text-[10px] text-slate-400 uppercase tracking-wider">Plano Grátis</p>
            </div>
            <LogOut size={16} className="text-slate-500 hover:text-white transition-colors" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:ml-72 flex flex-col min-h-screen relative">
        <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-white to-[#F8FAFC] -z-10"></div>
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-100/50 rounded-full blur-3xl -z-10 opacity-60 pointer-events-none"></div>
        <div className="absolute top-20 left-20 w-[300px] h-[300px] bg-tiktok-teal/5 rounded-full blur-3xl -z-10 opacity-60 pointer-events-none"></div>

        {/* Top Mobile Header */}
        <header className="lg:hidden h-20 bg-white/80 backdrop-blur-md border-b border-slate-100 flex items-center justify-between px-6 sticky top-0 z-10">
           <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-tiktok-black rounded-lg flex items-center justify-center">
              <Sparkles className="text-tiktok-teal w-4 h-4" />
            </div>
            <span className="font-display font-bold text-lg text-slate-900">FlowStudio</span>
          </div>
          <button className="p-2 text-slate-600">
            <Menu size={24} />
          </button>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-10 max-w-[1600px] mx-auto w-full">
           {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
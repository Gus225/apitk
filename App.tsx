import React, { useState } from 'react';
import { Sparkles, Loader2, ArrowRight, Shirt, User, FileJson, Wand2, RefreshCw, CheckCircle2, ShoppingBag, HandMetal, Play, Palette, Zap, Building2, Gem, Trees } from 'lucide-react';
import { generateVirtualTryOn, generateMarketingScripts, generateModelFromReference } from './services/geminiService';
import ImageUploader from './components/ImageUploader';
import ScriptCard from './components/ScriptCard';
import Layout from './components/Layout';
import { AppStep, SceneScript } from './types';

function App() {
  // App State
  const [modelImage, setModelImage] = useState<string | null>(null);
  const [clothImage, setClothImage] = useState<string | null>(null);
  
  // Settings
  const [productType, setProductType] = useState<'clothing' | 'object'>('clothing');
  const [backgroundTheme, setBackgroundTheme] = useState<string>('studio');

  // New state for Model Generation
  const [modelMode, setModelMode] = useState<'upload' | 'generate'>('upload');
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [isGeneratingModel, setIsGeneratingModel] = useState(false);

  const [resultImage, setResultImage] = useState<string | null>(null);
  const [scenes, setScenes] = useState<SceneScript[]>([]);
  const [step, setStep] = useState<AppStep>(AppStep.UPLOAD);
  const [loadingMessage, setLoadingMessage] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const backgrounds = [
    { id: 'studio', label: 'Estúdio Clean', icon: Palette, color: 'bg-slate-100 text-slate-600', desc: 'Fundo neutro profissional' },
    { id: 'black_friday', label: 'Black Friday', icon: Zap, color: 'bg-black text-white border-tiktok-red', desc: 'Neon preto e vermelho' },
    { id: 'promo', label: 'Mega Promo', icon:  ShoppingBag, color: 'bg-yellow-400 text-black', desc: 'Amarelo vibrante' },
    { id: 'luxury', label: 'Luxo', icon: Gem, color: 'bg-purple-900 text-purple-100', desc: 'Elegante e sofisticado' },
    { id: 'street', label: 'Urbano', icon: Building2, color: 'bg-blue-600 text-white', desc: 'Lifestyle na rua' },
  ];

  const handleGenerateModel = async () => {
    if (!referenceImage) return;
    setIsGeneratingModel(true);
    setError(null);
    try {
      const newModel = await generateModelFromReference(referenceImage);
      setModelImage(newModel);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Erro ao gerar modelo. Verifique a imagem e tente novamente.");
    } finally {
      setIsGeneratingModel(false);
    }
  };

  const handleGenerate = async () => {
    if (!modelImage || !clothImage) {
      setError("Por favor, tenha uma imagem de modelo e uma de roupa/produto definidas.");
      return;
    }

    setStep(AppStep.PROCESSING);
    setError(null);

    try {
      // Step 1: Generate Try-On (Model + Cloth/Product)
      if (productType === 'clothing') {
        setLoadingMessage("Sintetizando modelo vestindo a peça...");
      } else {
        setLoadingMessage("Renderizando produto em mãos...");
      }
      
      const generatedImage = await generateVirtualTryOn(modelImage, clothImage, productType, backgroundTheme);
      setResultImage(generatedImage);

      // Step 2: Generate Scripts (Based on AD/CLOTH photo as requested)
      setLoadingMessage("Criando estratégia de vendas TikTok...");
      const generatedScenes = await generateMarketingScripts(clothImage);
      setScenes(generatedScenes);

      setStep(AppStep.RESULTS);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Ocorreu um erro ao processar sua solicitação.");
      setStep(AppStep.ERROR);
    }
  };

  const resetApp = () => {
    setStep(AppStep.UPLOAD);
    setResultImage(null);
    setScenes([]);
    setError(null);
  };

  // APP SCREEN
  return (
    <Layout>
      {/* Header Section with subtle animation */}
      <div className="mb-10 relative animate-fade-in-up">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-bold text-slate-900 tracking-tight">
              Crie Conteúdo <span className="text-transparent bg-clip-text bg-gradient-to-r from-tiktok-teal to-blue-600">Viral</span>
            </h1>
            <p className="text-slate-500 mt-2 text-base font-light max-w-xl">
              Provador virtual e roteiros automáticos para Vendedores do TikTok Shop.
            </p>
          </div>
          
          {/* Progress Indicator */}
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full border border-slate-100 shadow-sm">
             <div className={`h-2 w-2 rounded-full ${step >= AppStep.UPLOAD ? 'bg-tiktok-teal' : 'bg-slate-200'}`}></div>
             <div className={`h-1 w-8 rounded-full ${step >= AppStep.PROCESSING ? 'bg-tiktok-teal' : 'bg-slate-200'}`}></div>
             <div className={`h-2 w-2 rounded-full ${step >= AppStep.RESULTS ? 'bg-tiktok-teal' : 'bg-slate-200'}`}></div>
             <span className="text-xs font-bold uppercase tracking-wider text-slate-400 ml-2">
               {step === AppStep.UPLOAD && "Passo 1: Ajustes"}
               {step === AppStep.PROCESSING && "Passo 2: Mágica IA"}
               {step === AppStep.RESULTS && "Passo 3: Pronto"}
             </span>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="mb-8 bg-red-50 border border-red-100 p-6 rounded-2xl flex items-center justify-between animate-shake">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white rounded-xl text-red-500 shadow-sm">
               <Sparkles size={20} />
            </div>
            <div>
              <h4 className="font-bold text-red-900">A tarefa falhou</h4>
              <p className="text-sm text-red-600 mt-1">{error}</p>
            </div>
          </div>
           {step === AppStep.ERROR && (
               <button 
               onClick={() => setStep(AppStep.UPLOAD)}
               className="text-xs font-bold text-white bg-red-600 px-5 py-2.5 rounded-xl hover:bg-red-700 transition-colors shadow-lg shadow-red-200"
             >
               Tentar Novamente
             </button>
            )}
        </div>
      )}

      {/* STEP 1: UPLOAD & CONFIG */}
      {step === AppStep.UPLOAD && (
        <div className="animate-fade-in-up space-y-8 pb-20">
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Card 1: MODEL CONFIG */}
            <div className="group bg-white p-6 rounded-[1.5rem] shadow-card hover:shadow-xl transition-all duration-500 border border-slate-100 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-50 rounded-bl-[4rem] -mr-4 -mt-4 z-0 transition-transform group-hover:scale-150 duration-700"></div>
              
              <div className="relative z-10">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-lg shadow-slate-200">
                        <User size={20} />
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-lg text-slate-900">A Modelo</h3>
                        <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Base do Personagem</p>
                      </div>
                  </div>
                  
                  {/* Toggle Switch */}
                  <div className="flex bg-slate-100 p-1 rounded-lg scale-90 origin-right">
                      <button 
                        onClick={() => setModelMode('upload')}
                        className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all duration-300 ${modelMode === 'upload' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                      >
                        Enviar
                      </button>
                      <button 
                        onClick={() => setModelMode('generate')}
                        className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all duration-300 ${modelMode === 'generate' ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                      >
                        <Wand2 size={12} /> Gerar IA
                      </button>
                  </div>
                </div>

                <div>
                  {modelMode === 'upload' ? (
                    <ImageUploader 
                      id="model-upload" 
                      label="Enviar Foto da Modelo" 
                      image={modelImage} 
                      onImageChange={setModelImage} 
                    />
                  ) : (
                    <div className="space-y-4">
                      <div className="p-4 bg-gradient-to-br from-purple-50 to-white rounded-xl border border-purple-100">
                          <p className="text-xs text-purple-900 leading-relaxed font-medium">
                            <span className="font-bold block mb-1">✨ Modo Criativo IA</span>
                            Envie uma referência e geraremos uma modelo única para você.
                          </p>
                      </div>
                      {!modelImage && (
                          <ImageUploader 
                            id="ref-upload" 
                            label="Foto de Referência" 
                            image={referenceImage} 
                            onImageChange={setReferenceImage} 
                          />
                      )}

                      {modelImage ? (
                        <div className="space-y-3">
                          <div className="relative rounded-2xl overflow-hidden border border-slate-100 shadow-md group-image">
                              <img src={modelImage} className="w-full h-56 object-cover object-top" alt="Generated Model" />
                              <div className="absolute bottom-3 left-3 right-3 bg-white/90 backdrop-blur-md p-2 rounded-lg border border-white/50 shadow-sm flex items-center justify-between">
                                <span className="text-[10px] font-bold uppercase text-purple-600 flex items-center gap-1"><Sparkles size={10} /> IA Gerada</span>
                                <button 
                                  onClick={() => setModelImage(null)}
                                  className="text-slate-400 hover:text-red-500 transition-colors"
                                >
                                  <RefreshCw size={14} />
                                </button>
                              </div>
                          </div>
                        </div>
                      ) : (
                          <button
                            onClick={handleGenerateModel}
                            disabled={!referenceImage || isGeneratingModel}
                            className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all duration-300 ${
                              !referenceImage 
                                ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                                : 'bg-slate-900 text-white hover:bg-black hover:shadow-lg hover:shadow-slate-200 hover:-translate-y-0.5'
                            }`}
                          >
                            {isGeneratingModel ? <Loader2 className="animate-spin" size={16} /> : <Wand2 size={16} />}
                            {isGeneratingModel ? "Gerando Modelo..." : "Gerar Modelo Única"}
                          </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Card 2: PRODUCT CONFIG */}
            <div className="group bg-white p-6 rounded-[1.5rem] shadow-card hover:shadow-xl transition-all duration-500 border border-slate-100 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-tiktok-teal/10 rounded-bl-[4rem] -mr-4 -mt-4 z-0 transition-transform group-hover:scale-150 duration-700"></div>
              
              <div className="relative z-10">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-tiktok-teal text-black flex items-center justify-center shadow-lg shadow-tiktok-teal/30">
                        {productType === 'clothing' ? <Shirt size={20} /> : <ShoppingBag size={20} />}
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-lg text-slate-900">O Produto</h3>
                        <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Item à venda</p>
                      </div>
                  </div>
                  
                  {/* Product Type Toggle */}
                  <div className="flex bg-slate-100 p-1 rounded-lg scale-90 origin-right">
                    <button 
                      onClick={() => setProductType('clothing')}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all duration-300 ${productType === 'clothing' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                      <Shirt size={12} /> Vestir
                    </button>
                    <button 
                      onClick={() => setProductType('object')}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all duration-300 ${productType === 'object' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                      <HandMetal size={12} /> Segurar
                    </button>
                  </div>
                </div>
                
                <div className="space-y-4">
                    <ImageUploader 
                        id="cloth-upload" 
                        label={productType === 'clothing' ? "Enviar Foto da Roupa" : "Enviar Foto do Produto"}
                        image={clothImage} 
                        onImageChange={setClothImage} 
                    />
                </div>
              </div>
            </div>
          </div>

          {/* BACKGROUND SELECTOR */}
          <div className="bg-white p-6 rounded-[1.5rem] shadow-card border border-slate-100">
             <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center shadow-sm">
                   <Palette size={20} />
                </div>
                <div>
                   <h3 className="font-display font-bold text-lg text-slate-900">Estilo do Fundo</h3>
                   <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Escolha a Vibe</p>
                </div>
             </div>
             
             <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                {backgrounds.map((bg) => {
                    const Icon = bg.icon;
                    const isSelected = backgroundTheme === bg.id;
                    return (
                        <button
                            key={bg.id}
                            onClick={() => setBackgroundTheme(bg.id)}
                            className={`
                                relative flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all duration-300 h-32
                                ${isSelected 
                                    ? 'border-tiktok-teal bg-tiktok-teal/5 shadow-glow' 
                                    : 'border-slate-100 bg-white hover:border-slate-200 hover:shadow-md'
                                }
                            `}
                        >
                            <div className={`
                                w-8 h-8 rounded-full flex items-center justify-center mb-3 shadow-sm transition-all duration-300
                                ${bg.color} ${isSelected ? 'scale-110' : 'opacity-80'}
                            `}>
                                <Icon size={16} />
                            </div>
                            <span className={`text-xs font-bold ${isSelected ? 'text-slate-900' : 'text-slate-500'}`}>{bg.label}</span>
                            <span className="text-[9px] text-slate-400 mt-1 text-center leading-tight px-1">{bg.desc}</span>
                            
                            {isSelected && (
                                <div className="absolute top-2 right-2 text-tiktok-teal animate-fade-in">
                                    <CheckCircle2 size={16} fill="currentColor" className="text-white" />
                                </div>
                            )}
                        </button>
                    )
                })}
             </div>
          </div>

          <div className="flex justify-center pt-4">
            <button
              onClick={handleGenerate}
              disabled={!modelImage || !clothImage}
              className={`
                group relative flex items-center gap-4 px-10 py-4 rounded-xl font-bold text-base transition-all duration-500 transform hover:-translate-y-1 overflow-hidden
                ${(!modelImage || !clothImage) 
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                  : 'bg-[#010101] text-white shadow-2xl shadow-slate-300 hover:shadow-tiktok-teal/30'}
              `}
            >
              <span className="relative z-10 flex items-center gap-3">
                 {(!modelImage || !clothImage) ? 'Falta Configurar' : 'Gerar Conteúdo'}
                 <ArrowRight size={18} className={(!modelImage || !clothImage) ? 'opacity-50' : 'text-tiktok-teal group-hover:translate-x-1 transition-transform'} />
              </span>
              
              {/* Button Background Gradient Animation */}
              {!(!modelImage || !clothImage) && (
                 <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out"></div>
              )}
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: PROCESSING */}
      {step === AppStep.PROCESSING && (
        <div className="flex flex-col items-center justify-center py-40 animate-fade-in">
          <div className="relative mb-10">
            <div className="absolute inset-0 bg-tiktok-teal blur-2xl opacity-40 rounded-full animate-pulse"></div>
            <div className="absolute inset-0 bg-tiktok-red blur-xl opacity-20 rounded-full animate-pulse delay-75 ml-4"></div>
            <div className="w-24 h-24 bg-white rounded-3xl shadow-2xl flex items-center justify-center relative z-10 border border-slate-100">
                <Loader2 className="h-10 w-10 text-slate-900 animate-spin" />
            </div>
          </div>
          <h3 className="text-2xl font-display font-bold text-slate-900 mb-3 tracking-tight">Processando IA</h3>
          <p className="text-slate-500 text-sm font-medium bg-white px-6 py-3 rounded-full border border-slate-100 shadow-sm animate-pulse">
            {loadingMessage}
          </p>
        </div>
      )}

      {/* STEP 3: RESULTS */}
      {step === AppStep.RESULTS && resultImage && (
        <div className="animate-fade-in-up space-y-12 pb-20">
          
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
            
            {/* Left Column: The Image (Phone Mockup style) */}
            <div className="xl:col-span-4 flex flex-col items-center">
              <div className="sticky top-10 w-full max-w-sm">
                 <div className="bg-white p-6 rounded-[2.5rem] shadow-2xl border border-slate-100 relative">
                    
                    {/* Header of Card */}
                    <div className="flex justify-between items-center mb-6">
                      <div className="flex items-center gap-3">
                         <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center">
                            <Sparkles size={18} className="text-tiktok-teal" />
                         </div>
                         <div>
                            <h3 className="font-bold text-slate-900 leading-tight">Visual Final</h3>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Pronto para Postar</p>
                         </div>
                      </div>
                      <span className="h-2 w-2 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.6)]"></span>
                    </div>
                    
                    {/* Phone Frame Mockup */}
                    <div className="relative rounded-[1.5rem] overflow-hidden aspect-[9/16] bg-slate-900 border-[6px] border-slate-900 shadow-inner group">
                      <img src={resultImage} alt="Generated Try-On" className="object-cover w-full h-full" />
                      
                      {/* TikTok Overlay Fake UI */}
                      <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-black/80 to-transparent p-4 flex flex-col justify-end text-white">
                          <p className="font-bold text-sm mb-1">@sualoja</p>
                          <p className="text-xs opacity-80 w-3/4">Olha essa novidade que acabou de chegar! ✨ #moda #estilo</p>
                      </div>
                      <div className="absolute right-2 bottom-16 flex flex-col gap-3 items-center opacity-90">
                          <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur"></div>
                          <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur"></div>
                      </div>

                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                          <a 
                            href={resultImage} 
                            download="flowstudio-viral.png"
                            className="bg-white text-black px-6 py-3 rounded-full font-bold text-sm transform scale-90 group-hover:scale-100 transition-all duration-300 shadow-xl"
                          >
                            Baixar HD
                          </a>
                      </div>
                    </div>
                    
                    {/* Actions */}
                    <div className="grid grid-cols-2 gap-3 mt-6">
                      <button 
                        onClick={resetApp}
                        className="flex justify-center items-center gap-2 px-4 py-3.5 border border-slate-200 text-xs font-bold rounded-xl text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                      >
                        <RefreshCw size={16} /> Novo Projeto
                      </button>
                      <button className="flex justify-center items-center gap-2 px-4 py-3.5 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-black transition-colors shadow-lg shadow-slate-200">
                        Copiar Imagem
                      </button>
                    </div>

                    {clothImage && (
                       <div className="mt-6 pt-6 border-t border-slate-100 flex items-center gap-4 opacity-70 grayscale hover:grayscale-0 transition-all">
                          <div className="h-10 w-10 rounded-lg overflow-hidden border border-slate-200">
                            <img src={clothImage} className="w-full h-full object-cover" />
                          </div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Produto Original</p>
                       </div>
                    )}
                 </div>
              </div>
            </div>

            {/* Right Column: The Scripts (8 cols) */}
            <div className="xl:col-span-8 space-y-8">
              <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-[2rem] p-8 text-white shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-tiktok-teal/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
                
                <h2 className="text-3xl font-display font-bold mb-3 relative z-10">Roteiros Virais</h2>
                <p className="text-slate-300 text-sm max-w-lg font-light relative z-10">
                  Analisamos sua imagem e criamos 3 roteiros otimizados para retenção no TikTok. Copie diretamente ou use em seu app de voz (TTS).
                </p>
              </div>

              <div className="space-y-6">
                {scenes.map((scene, idx) => (
                  <ScriptCard key={idx} script={scene} />
                ))}
              </div>
              
              <div className="p-6 rounded-3xl border border-dashed border-slate-200 text-center">
                  <p className="text-sm text-slate-400 font-medium">Quer variações diferentes? <button onClick={() => setStep(AppStep.PROCESSING)} className="text-tiktok-teal font-bold hover:underline">Regerar Roteiros</button></p>
              </div>
            </div>

          </div>
        </div>
      )}
    </Layout>
  );
}

export default App;
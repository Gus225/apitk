
export interface SceneScript {
  titulo_video: string;
  cena: number;
  parte_roteiro: string; // 'gancho' | 'corpo' | 'cta'
  texto_da_fala: string;
  instrucao_de_acao_e_cena: string;
  prompt_tecnico_midjourney_kling: string;
}

export interface ScriptResponse {
  scenes: SceneScript[];
}

export enum AppStep {
  UPLOAD = 0,
  PROCESSING = 1,
  RESULTS = 2,
  ERROR = 3
}

declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
}

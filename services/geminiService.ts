import { GoogleGenAI, Type } from "@google/genai";
import { ScriptResponse, SceneScript } from "../types";

// Extract just the base64 data
const cleanBase64 = (b64: string) => b64.replace(/^data:image\/\w+;base64,/, "");

// Extract the mime type from the data URL (e.g., "image/png" from "data:image/png;base64,...")
const getMimeType = (b64: string): string => {
  const match = b64.match(/^data:(image\/\w+);base64,/);
  return match ? match[1] : 'image/jpeg'; // Default fallback
};

/**
 * Feature: Generate a new Model based on a reference photo
 */
export const generateModelFromReference = async (
  referenceImageBase64: string
): Promise<string> => {
  try {
    // Initialize Gemini Client inside the function to use the latest API KEY
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const mimeType = getMimeType(referenceImageBase64);
    
    // English prompt works better for image generation instructions
    // Added "Safe for work" and "Commercial catalog" keywords to reduce safety triggers
    const prompt = "Generate a professional photorealistic fashion photo of a model. Use the provided image as a reference for the model's physical look (hair, skin tone, body type), but create a unique person. The model should be wearing basic neutral clothing (like a white or black t-shirt) suitable for virtual try-on. Vertical 9:16 aspect ratio. High quality studio lighting. Full body or 3/4 shot. Commercial catalog photography. Safe for work. Modest fashion.";

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: mimeType,
              data: cleanBase64(referenceImageBase64),
            },
          },
        ],
      },
      config: {
        imageConfig: {
            aspectRatio: '9:16'
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    
    // Check for text refusal
    const textPart = response.candidates?.[0]?.content?.parts?.find(p => p.text)?.text;
    if (textPart) {
        throw new Error(`A IA não pôde gerar a imagem. Motivo: "${textPart.slice(0, 100)}..."`);
    }

    throw new Error("Não foi possível gerar a modelo. Tente outra foto de referência.");
  } catch (error: any) {
    console.error("Erro ao gerar modelo:", error);
    throw new Error(`Erro na IA de Modelo: ${error.message || error}`);
  }
};

/**
 * Helper to get prompt snippet for background theme
 */
const getBackgroundPrompt = (theme: string): string => {
  switch (theme) {
    case 'black_friday':
      return "Background: High energy Black Friday sale atmosphere. Dark aesthetic with bright red neon lights and geometric shapes. If there is text in the background, it MUST be in Portuguese (e.g., 'BLACK FRIDAY', 'OFERTA'). Festive and urgent vibe.";
    case 'promo':
      return "Background: Vibrant Mega Promotion background. Bright yellow and red colors, confetti, celebration atmosphere. If there is text in the background, it MUST be in Portuguese (e.g., 'PROMOÇÃO', 'DESCONTO', 'LIQUIDA'). Cheerful marketing style.";
    case 'luxury':
      return "Background: High-end luxury boutique interior. Marble textures, gold accents, warm elegant lighting, architectural depth. Sophisticated and expensive look. No text.";
    case 'street':
      return "Background: Urban street style environment, city blurred background, daylight, concrete textures, modern lifestyle vibe. Natural lighting.";
    case 'studio':
    default:
      return "Background: Professional clean fashion studio. Neutral solid color (soft grey or white) to make the product pop. Softbox lighting. Minimalist.";
  }
};

/**
 * Step 1: Generate the Virtual Image (Try-On OR Holding Product)
 * Updated to support 'clothing' (wear) or 'object' (hold) AND background themes
 */
export const generateVirtualTryOn = async (
  modelImageBase64: string,
  clothImageBase64: string,
  type: 'clothing' | 'object' = 'clothing',
  backgroundTheme: string = 'studio'
): Promise<string> => {
  try {
    // Initialize Gemini Client inside the function to use the latest API KEY
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const modelMime = getMimeType(modelImageBase64);
    const clothMime = getMimeType(clothImageBase64);
    const backgroundPrompt = getBackgroundPrompt(backgroundTheme);

    let prompt = "";
    
    // Improved prompts for object holding vs clothing
    // Added specific safety instructions
    if (type === 'clothing') {
       prompt = `Generate a photorealistic vertical (9:16) fashion photo (1080x1920 ratio). Commercial catalog advertisement. The image must feature a model wearing the clothing item shown in the second image. The model should look similar to the person in the first reference image. ${backgroundPrompt} Ensure the full outfit is visible and fits the 9:16 frame perfectly. High quality marketing image. Safe for work. Modest presentation.`;
    } else {
       // Enhanced prompt for holding objects specifically
       prompt = `Generate a photorealistic vertical (9:16) close-up or medium shot advertisement photo. Commercial catalog advertisement. The model from image 1 is holding the object from image 2. CRITICAL: The model's hand must be holding the item naturally and realistically. Fingers should be wrapped around the handle or body of the object correctly. The product must be facing the camera clearly. Do not float the object. It must be firmly in the hand. ${backgroundPrompt} Focus on the product interaction. Safe for work.`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: modelMime,
              data: cleanBase64(modelImageBase64),
            },
          },
          {
            inlineData: {
              mimeType: clothMime,
              data: cleanBase64(clothImageBase64),
            },
          },
        ],
      },
      config: {
        imageConfig: {
            aspectRatio: '9:16'
        }
      }
    });

    // Check for safety finish reason first
    const finishReason = response.candidates?.[0]?.finishReason;
    if (finishReason && finishReason !== 'STOP') {
        // Handle SAFETY and IMAGE_SAFETY (which are often the same underlying trigger)
        if (finishReason === 'SAFETY' || finishReason === 'IMAGE_SAFETY' || finishReason.includes('SAFETY')) {
            throw new Error("⚠️ Bloqueio de Segurança: A IA detectou conteúdo sensível (pele exposta, roupa íntima ou pose). Tente usar uma foto de modelo mais neutra ou apenas a roupa em um cabide.");
        }
        throw new Error(`A geração parou pelo motivo técnico: ${finishReason}`);
    }

    // Try to find image part
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    
    // If no image, check for text explanation
    const textPart = response.candidates?.[0]?.content?.parts?.find(p => p.text)?.text;
    if (textPart) {
        throw new Error(`A IA respondeu com texto em vez de imagem: "${textPart.slice(0, 150)}..."`);
    }
    
    throw new Error("Nenhuma imagem gerada. Tente novamente, talvez trocando a foto da modelo.");
  } catch (error: any) {
    console.error("Erro ao gerar imagem virtual:", error);
    throw new Error(`${error.message || error}`);
  }
};

/**
 * Step 2: Generate TikTok Scripts based on the AD/CLOTH Image
 * Generates 3 separate JSON objects for Scene 1, 2, and 3.
 */
export const generateMarketingScripts = async (
  adImageBase64: string
): Promise<SceneScript[]> => {
  try {
    // Initialize Gemini Client inside the function to use the latest API KEY
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const adMime = getMimeType(adImageBase64);

    // List of different creative angles to prevent repetition
    const creativeAngles = [
        "Ângulo: 'Amiga Fofoqueira' (Tom de segredo, 'menina do céu')",
        "Ângulo: 'Urgência Total' (Vai acabar agora, patrão ficou louco)",
        "Ângulo: 'Sarcasmo Engraçado' (Pare de ser boba e gastar muito)",
        "Ângulo: 'Choque de Realidade' (Você está sendo enganada pagando caro)",
        "Ângulo: 'Exclusividade VIP' (Só para quem segue, segredo de loja)",
        "Ângulo: 'Resolve Dor' (Cansada de sofrer com isso?)"
    ];
    
    // Pick a random angle
    const randomAngle = creativeAngles[Math.floor(Math.random() * creativeAngles.length)];
    const randomSeed = Math.floor(Math.random() * 1000000);

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: adMime,
              data: cleanBase64(adImageBase64),
            },
          },
          {
            text: `ATUE COMO UM VENDEDOR CRIATIVO DO TIKTOK SHOP (BRASIL).
            
            IMPORTANTE: NÃO REPITA TEXTOS ANTERIORES. SEJA CRIATIVO.
            
            ESTILO DESTA GERAÇÃO (Siga rigorosamente): ${randomAngle}
            Seed aleatória para variação: ${randomSeed}

            OBJETIVO: Criar roteiro de áudio CURTO e prompts visuais NEUTROS.

            REGRAS DE FALA (TTS - PORTUGUÊS BRASIL):
            1. MÁXIMO 15 PALAVRAS POR CENA. Frases curtas.
            2. USE O ÂNGULO DEFINIDO ACIMA para criar o texto.
            3. NUNCA comece com "Olá meninas" ou frases genéricas. Vá direto ao ponto.
            
            CENA 1 (GANCHO): Algo chocante ou curioso sobre o produto na imagem.
            CENA 2 (CORPO): Um benefício específico que a imagem mostra.
            CENA 3 (CTA): Uma ordem clara para clicar no carrinho.

            REGRAS VISUAIS (VEO3 - ANTI-ALUCINAÇÃO):
            - NÃO DESCREVA A APARÊNCIA DA MODELO.
            - NÃO DESCREVA A ROUPA.
            - O prompt deve ser APENAS: "Animar a imagem de referência com movimento natural. Manter fidelidade total à imagem original. Sem texto na tela."
            
            Estrutura do JSON (Mantenha estritamente este formato):
            Cena 1: GANCHO (HOOK).
            Cena 2: CORPO (BENEFÍCIOS).
            Cena 3: CTA (VENDA).

            Analise a imagem e gere os 3 objetos JSON.`,
          },
        ],
      },
      config: {
        temperature: 0.9, // Higher temperature for more randomness
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            scenes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  titulo_video: { type: Type.STRING, description: "Título interno" },
                  cena: { type: Type.INTEGER, description: "Número da cena (1, 2 ou 3)" },
                  parte_roteiro: { type: Type.STRING, description: "gancho, corpo ou cta" },
                  texto_da_fala: { type: Type.STRING, description: "FALA CURTA (Max 15 palavras). Linguagem popular brasileira." },
                  instrucao_de_acao_e_cena: { type: Type.STRING, description: "Explicação breve da cena (em Português)." },
                  prompt_tecnico_midjourney_kling: { type: Type.STRING, description: "Prompt genérico de animação: 'Animar imagem com fidelidade...'" },
                },
                required: ["titulo_video", "cena", "parte_roteiro", "texto_da_fala", "instrucao_de_acao_e_cena", "prompt_tecnico_midjourney_kling"],
              },
            },
          },
        },
      },
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("Sem resposta de texto do Gemini.");

    const parsed = JSON.parse(jsonText) as ScriptResponse;
    return parsed.scenes;

  } catch (error: any) {
    console.error("Erro ao gerar scripts:", error);
    throw new Error(`Erro na IA de Scripts: ${error.message || error}`);
  }
};
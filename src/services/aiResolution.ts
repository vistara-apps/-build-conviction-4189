import OpenAI from 'openai';
import { Market, AIResolutionData } from '../types/market';

const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENROUTER_API_KEY || import.meta.env.VITE_OPENAI_API_KEY || '',
  baseURL: "https://openrouter.ai/api/v1",
  dangerouslyAllowBrowser: true,
});

export class AIResolutionEngine {
  async resolveMarket(market: Market, evidenceTexts: string[] = []): Promise<AIResolutionData> {
    try {
      const prompt = this.buildResolutionPrompt(market, evidenceTexts);
      
      const completion = await openai.chat.completions.create({
        model: 'google/gemini-2.0-flash-001',
        messages: [
          {
            role: 'system',
            content: `You are an impartial AI agent tasked with resolving prediction markets based on factual evidence and clear criteria. You must:
            1. Analyze the market question and resolution criteria carefully
            2. Consider all provided evidence objectively
            3. Determine the most accurate outcome based on available data
            4. Provide a confidence score (0-1) for your resolution
            5. Explain your reasoning clearly
            6. List sources you would recommend checking
            
            Return your response in JSON format with keys: outcome, confidence, reasoning, sources`
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.1, // Low temperature for consistent, factual responses
        max_tokens: 1000
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error('No response from AI resolution engine');
      }

      try {
        const parsed = JSON.parse(response) as AIResolutionData;
        
        // Validate the response
        if (!parsed.outcome || typeof parsed.confidence !== 'number' || !parsed.reasoning) {
          throw new Error('Invalid AI response format');
        }

        // Ensure outcome is one of the valid market outcomes
        if (!market.outcomes.includes(parsed.outcome)) {
          throw new Error(`AI selected invalid outcome: ${parsed.outcome}`);
        }

        return parsed;
      } catch (parseError) {
        console.error('Failed to parse AI response:', response);
        throw new Error('Failed to parse AI resolution response');
      }

    } catch (error) {
      console.error('AI Resolution Error:', error);
      throw new Error(`AI resolution failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private buildResolutionPrompt(market: Market, evidenceTexts: string[]): string {
    return `
MARKET TO RESOLVE:
Question: ${market.question}
Possible Outcomes: ${market.outcomes.join(', ')}
Resolution Criteria: ${market.resolutionCriteria}
Resolution Source: ${market.resolutionSource || 'General public information'}
Market Close Date: ${new Date(market.marketCloseTimestamp).toISOString()}

EVIDENCE PROVIDED:
${evidenceTexts.length > 0 ? evidenceTexts.map((text, i) => `Evidence ${i + 1}: ${text}`).join('\n') : 'No additional evidence provided.'}

INSTRUCTIONS:
Based on the market question, resolution criteria, and any provided evidence, determine which outcome best reflects reality. Consider:
1. Has the event described in the question occurred according to the resolution criteria?
2. Is there sufficient reliable evidence to make a determination?
3. Does the timing align with the market's specified timeframe?

Please resolve this market and provide your response in the following JSON format:
{
  "outcome": "one of the valid outcomes listed above",
  "confidence": 0.95,
  "reasoning": "detailed explanation of why this outcome was selected",
  "sources": ["list of recommended sources to verify this outcome"]
}
    `.trim();
  }

  async getMarketInsights(question: string): Promise<string> {
    try {
      const completion = await openai.chat.completions.create({
        model: 'google/gemini-2.0-flash-001',
        messages: [
          {
            role: 'system',
            content: 'You are an expert analyst providing insights on prediction market questions. Provide balanced, factual analysis without taking strong positions on outcomes.'
          },
          {
            role: 'user',
            content: `Provide a brief analytical insight about this prediction market question: "${question}". Include key factors that might influence the outcome, but avoid stating which outcome is most likely.`
          }
        ],
        temperature: 0.7,
        max_tokens: 300
      });

      return completion.choices[0]?.message?.content || 'No insights available at this time.';
    } catch (error) {
      console.error('Failed to get market insights:', error);
      return 'Analysis unavailable at this time.';
    }
  }
}

export const aiResolutionEngine = new AIResolutionEngine();
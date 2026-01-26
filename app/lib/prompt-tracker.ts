/**
 * PROMPT TRACKER
 * 
 * Tracks all prompts, API calls, and responses for developer view
 */

import { PromptTrackingData } from '@/app/types/assessment';

class PromptTracker {
  private trackingData: Map<string, PromptTrackingData> = new Map();

  /**
   * Start tracking a new assessment
   */
  startTracking(assessmentId: string): void {
    this.trackingData.set(assessmentId, {
      systemPrompt: '',
      userPrompt: '',
      inputData: {},
      apiCalls: [],
      responseChunks: [],
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Track system prompt
   */
  trackSystemPrompt(assessmentId: string, prompt: string): void {
    const data = this.trackingData.get(assessmentId);
    if (data) {
      data.systemPrompt = prompt;
    }
  }

  /**
   * Track user prompt
   */
  trackUserPrompt(assessmentId: string, prompt: string): void {
    const data = this.trackingData.get(assessmentId);
    if (data) {
      data.userPrompt = prompt;
    }
  }

  /**
   * Track input data
   */
  trackInputData(assessmentId: string, inputData: any): void {
    const data = this.trackingData.get(assessmentId);
    if (data) {
      data.inputData = inputData;
    }
  }

  /**
   * Track API call
   */
  trackApiCall(
    assessmentId: string,
    endpoint: string,
    method: string,
    request: any,
    response?: any
  ): void {
    const data = this.trackingData.get(assessmentId);
    if (data) {
      data.apiCalls.push({
        endpoint,
        method,
        request,
        response,
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Track response chunk
   */
  trackResponseChunk(assessmentId: string, chunk: string): void {
    const data = this.trackingData.get(assessmentId);
    if (data) {
      data.responseChunks.push(chunk);
    }
  }

  /**
   * Get tracking data
   */
  getTrackingData(assessmentId: string): PromptTrackingData | undefined {
    return this.trackingData.get(assessmentId);
  }

  /**
   * Clear tracking data
   */
  clearTracking(assessmentId: string): void {
    this.trackingData.delete(assessmentId);
  }
}

export const promptTracker = new PromptTracker();


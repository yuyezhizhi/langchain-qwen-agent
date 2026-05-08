import { defineStore } from 'pinia';

export const useAgentStore = defineStore('agent', {
  state: () => ({
    userData: null,
    parsedData: null,
    imageData: null,
    suggestions: null,
    loading: false,
    step: '',
    error: null,
  }),
  actions: {
    setUserData(data) { this.userData = data; },
    setParsedData(data) { this.parsedData = data; },
    setImageData(data) { this.imageData = data; },
    setSuggestions(data) { this.suggestions = data; },
    setLoading(v) { this.loading = v; },
    setStep(s) { this.step = s; },
    setError(e) { this.error = e; },
    reset() {
      this.userData = null;
      this.parsedData = null;
      this.imageData = null;
      this.suggestions = null;
      this.loading = false;
      this.step = '';
      this.error = null;
    },
  },
});

import api from './axios';

export const uploadResume = (file) => {
  const formData = new FormData();
  formData.append('resume', file);
  return api.post('/resumes/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const getResumes = () => api.get('/resumes');
export const getResume = (id) => api.get(`/resumes/${id}`);
export const deleteResume = (id) => api.delete(`/resumes/${id}`);
export const setDefaultResume = (id) => api.patch(`/resumes/${id}/default`);

// AI endpoints
export const getATSScore = (data) => api.post('/ai/ats-score', data);
export const optimizeResume = (data) => api.post('/ai/optimize-resume', data);
export const getInterviewQuestions = (data) => api.post('/ai/interview-questions', data);
export const generateATSResume = (data) => api.post('/ai/ats-resume', data);

// Cover letter — SSE streaming
export const generateCoverLetter = async (data, onChunk) => {
  const token = localStorage.getItem('accessToken');
  const baseURL = import.meta.env.VITE_API_URL || '/api';

  const response = await fetch(`${baseURL}/ai/cover-letter`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let result = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value, { stream: true });
    const lines = chunk.split('\n').filter((line) => line.startsWith('data: '));

    for (const line of lines) {
      const payload = line.replace('data: ', '');
      if (payload === '[DONE]') return result;

      try {
        const parsed = JSON.parse(payload);
        result += parsed.content;
        onChunk(parsed.content, result);
      } catch {
        // skip unparseable chunks
      }
    }
  }

  return result;
};

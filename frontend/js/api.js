const API = {
  baseUrl: 'http://localhost:8000/api',

  async uploadFiles(files, mode = 'single') {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    formData.append('mode', mode);

    const resp = await fetch(`${this.baseUrl}/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!resp.ok) {
      const err = await resp.json();
      throw new Error(err.detail || 'Upload failed');
    }

    return resp.json();
  },

  async analyzeReviews(fileIds, optimize = false) {
    const resp = await fetch(`${this.baseUrl}/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ file_ids: fileIds, optimize }),
    });

    if (!resp.ok) {
      const err = await resp.json();
      throw new Error(err.detail || 'Analysis failed');
    }

    return resp.json();
  },

  async exportResults(fileIds, format = 'excel') {
    const resp = await fetch(`${this.baseUrl}/export`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ file_ids: fileIds, format }),
    });

    if (!resp.ok) {
      const err = await resp.json();
      throw new Error(err.detail || 'Export failed');
    }

    return resp.json();
  },

  async getStats() {
    const resp = await fetch(`${this.baseUrl}/stats`);
    if (!resp.ok) {
      const err = await resp.json();
      throw new Error(err.detail || 'Failed to get stats');
    }
    return resp.json();
  },

  downloadUrl(filename) {
    return `${this.baseUrl}/download/${filename}`;
  },
};

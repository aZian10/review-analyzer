const Dashboard = {
  uploadedFileIds: [],
  analysisResults: null,
  stats: {
    total_files: 0,
    total_reviews: 0,
    total_tokens: 0,
    optimized_tokens: 0,
    savings_percent: 0,
    total_cost: 0,
    monthly_cost: 0,
  },

  init() {
    this.statsGrid = document.getElementById('statsGrid');
    this.dashboardEmpty = document.getElementById('dashboardEmpty');
    this.optimizeCheckbox = document.getElementById('optimizeCheckbox');
    this.optimizationInfo = document.getElementById('optimizationInfo');
    this.estimatedSavings = document.getElementById('estimatedSavings');
    this.analyzeBtn = document.getElementById('analyzeBtn');
    this.progressSection = document.getElementById('progressSection');
    this.resultsSection = document.getElementById('resultsSection');
    this.exportsSection = document.getElementById('exportActions');
    this.exportsEmpty = document.getElementById('exportsEmpty');

    this.setupOptimizationToggle();
    this.setupAnalyzeButton();
    this.setupExportButtons();
    this.setupNavigation();
  },

  setupOptimizationToggle() {
    this.optimizeCheckbox.addEventListener('change', () => {
      if (this.optimizeCheckbox.checked) {
        this.optimizationInfo.hidden = false;
        const savings = this.stats.total_tokens > 0
          ? `${Math.round(this.stats.total_tokens * 0.4).toLocaleString()} tokens`
          : 'Up to 40% reduction';
        this.estimatedSavings.textContent = savings;
      } else {
        this.optimizationInfo.hidden = true;
      }
    });
  },

  setupAnalyzeButton() {
    this.analyzeBtn.addEventListener('click', () => this.runAnalysis());
  },

  setupExportButtons() {
    document.getElementById('exportExcelBtn').addEventListener('click', () => this.exportResults('excel'));
    document.getElementById('exportJsonBtn').addEventListener('click', () => this.exportResults('json'));
  },

  setupNavigation() {
    document.getElementById('goToUploadBtn').addEventListener('click', () => App.navigate('upload'));
    document.getElementById('goToAnalysisBtn').addEventListener('click', () => App.navigate('analysis'));
  },

  updateStats(newStats) {
    Object.assign(this.stats, newStats);
    this.renderStats();
  },

  renderStats() {
    document.getElementById('statFiles').textContent = Utils.formatNumber(this.stats.total_files);
    document.getElementById('statReviews').textContent = Utils.formatNumber(this.stats.total_reviews);
    document.getElementById('statTokens').textContent = Utils.formatNumber(this.stats.total_tokens || this.stats.optimized_tokens);
    document.getElementById('statCost').textContent = Utils.formatCurrency(this.stats.total_cost);
    document.getElementById('statSavings').textContent = Utils.formatPercent(this.stats.savings_percent);

    this.dashboardEmpty.hidden = this.stats.total_reviews > 0;
  },

  async runAnalysis() {
    if (!this.uploadedFileIds.length) {
      showToast('Please upload files first', 'error');
      return;
    }

    this.analyzeBtn.disabled = true;
    this.analyzeBtn.textContent = 'Analyzing...';
    this.progressSection.hidden = false;
    this.resultsSection.hidden = true;

    this.simulateProgress();

    try {
      const optimize = this.optimizeCheckbox.checked;
      const result = await API.analyzeReviews(this.uploadedFileIds, optimize);

      if (result.success) {
        this.analysisResults = result;
        this.updateStats({
          total_tokens: result.total_tokens,
          optimized_tokens: result.optimized_tokens,
          savings_percent: result.savings_percent,
          total_cost: result.cost,
        });

        this.progressSection.hidden = true;
        this.renderResults(result);
        this.exportsSection.hidden = false;
        this.exportsEmpty.hidden = true;

        showToast(`Analysis complete: ${result.total_reviews} reviews processed`, 'success');

        App.sectionAnalysisComplete = true;
      }
    } catch (err) {
      showToast(`Analysis failed: ${err.message}`, 'error');
    } finally {
      this.analyzeBtn.disabled = false;
      this.analyzeBtn.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
        </svg>
        Analyze Reviews
      `;
    }
  },

  simulateProgress() {
    let progress = 0;
    const fill = document.getElementById('progressFill');
    const text = document.getElementById('progressText');
    const currentFile = document.getElementById('currentFile');
    const rowsProcessed = document.getElementById('rowsProcessed');
    const elapsedTime = document.getElementById('elapsedTime');
    const startTime = Date.now();

    currentFile.textContent = Uploader.uploadedFiles[0]?.name || 'Processing...';

    const interval = setInterval(() => {
      progress += Math.random() * 8;
      if (progress > 95) progress = 95;

      fill.style.width = `${progress}%`;
      text.textContent = `${Math.round(progress)}%`;
      rowsProcessed.textContent = Math.round(progress * (this.stats.total_reviews || 100) / 100);
      elapsedTime.textContent = Utils.formatTime((Date.now() - startTime) / 1000);
    }, 400);

    const checkDone = setInterval(() => {
      if (this.progressSection.hidden) {
        clearInterval(interval);
        clearInterval(checkDone);
        fill.style.width = '100%';
        text.textContent = '100%';
        rowsProcessed.textContent = this.stats.total_reviews;
      }
    }, 200);
  },

  renderResults(result) {
    Table.render(result.reviews);
  },

  async exportResults(format) {
    if (!this.analysisResults) {
      showToast('No results to export', 'error');
      return;
    }

    try {
      const result = await API.exportResults(this.uploadedFileIds, format);

      if (result.success) {
        const downloadUrl = API.downloadUrl(result.filename);
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = result.filename;
        a.click();
        showToast(`Exported as ${format.toUpperCase()}`, 'success');
      }
    } catch (err) {
      showToast(`Export failed: ${err.message}`, 'error');
    }
  },
};

const App = {
  sectionUploadComplete: false,
  sectionAnalysisComplete: false,

  init() {
    Uploader.init();
    Dashboard.init();
    Table.init();
    this.setupSidebarNavigation();
    this.setupSettings();
    this.loadSavedSettings();
  },

  setupSidebarNavigation() {
    document.querySelectorAll('.sidebar-item').forEach((item) => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const section = item.dataset.section;
        this.navigate(section);
      });
    });
  },

  navigate(section) {
    document.querySelectorAll('.sidebar-item').forEach((el) => {
      el.classList.remove('active');
    });

    document.querySelectorAll('.section').forEach((el) => {
      el.classList.remove('active');
    });

    const sidebarItem = document.querySelector(`.sidebar-item[data-section="${section}"]`);
    if (sidebarItem) sidebarItem.classList.add('active');

    const sectionEl = document.getElementById(`section${section.charAt(0).toUpperCase() + section.slice(1)}`);
    if (sectionEl) sectionEl.classList.add('active');
  },

  setupSettings() {
    document.getElementById('saveSettingsBtn').addEventListener('click', () => this.saveSettings());

    const settingsBtn = document.getElementById('settingsBtn');
    settingsBtn.addEventListener('click', () => this.navigate('settings'));
  },

  loadSavedSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem('reviewAnalyzerSettings') || '{}');
      if (saved.apiKey) document.getElementById('apiKeyInput').value = saved.apiKey;
      if (saved.translationUrl) document.getElementById('translationUrlInput').value = saved.translationUrl;
      if (saved.translationKey) document.getElementById('translationKeyInput').value = saved.translationKey;
    } catch {
    }
  },

  saveSettings() {
    const settings = {
      apiKey: document.getElementById('apiKeyInput').value,
      translationUrl: document.getElementById('translationUrlInput').value,
      translationKey: document.getElementById('translationKeyInput').value,
    };

    try {
      localStorage.setItem('reviewAnalyzerSettings', JSON.stringify(settings));
      showToast('Settings saved successfully', 'success');
    } catch {
      showToast('Failed to save settings', 'error');
    }
  },
};

document.addEventListener('DOMContentLoaded', () => {
  App.init();
});

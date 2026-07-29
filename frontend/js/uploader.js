const Uploader = {
  uploadedFiles: [],
  uploadedFileIds: [],

  init() {
    this.dropZoneSingle = document.getElementById('dropZoneSingle');
    this.dropZoneFolder = document.getElementById('dropZoneFolder');
    this.fileInputSingle = document.getElementById('fileInputSingle');
    this.fileInputFolder = document.getElementById('fileInputFolder');
    this.fileList = document.getElementById('fileList');
    this.fileItems = document.getElementById('fileItems');
    this.fileCount = document.getElementById('fileCount');
    this.analyzeBtn = document.getElementById('analyzeBtn');

    this.setupDragAndDrop();
    this.setupFileInputs();
  },

  setupDragAndDrop() {
    [this.dropZoneSingle, this.dropZoneFolder].forEach((zone) => {
      zone.addEventListener('dragover', (e) => {
        e.preventDefault();
        zone.classList.add('drag-over');
      });

      zone.addEventListener('dragleave', () => {
        zone.classList.remove('drag-over');
      });

      zone.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.classList.remove('drag-over');
        const files = Array.from(e.dataTransfer.files);
        if (files.length) this.handleFiles(files);
      });
    });
  },

  setupFileInputs() {
    document.getElementById('browseSingleBtn').addEventListener('click', () => {
      this.fileInputSingle.click();
    });

    document.getElementById('browseFolderBtn').addEventListener('click', () => {
      this.fileInputFolder.click();
    });

    this.fileInputSingle.addEventListener('change', (e) => {
      if (e.target.files.length) {
        this.handleFiles(Array.from(e.target.files));
      }
    });

    this.fileInputFolder.addEventListener('change', (e) => {
      if (e.target.files.length) {
        this.handleFiles(Array.from(e.target.files));
      }
    });
  },

  handleFiles(files) {
    const excelFiles = files.filter((f) => {
      const ext = Utils.getFileExtension(f.name);
      return ['xlsx', 'xls', 'csv'].includes(ext);
    });

    if (!excelFiles.length) {
      showToast('No Excel files found. Please select .xlsx, .xls, or .csv files.', 'error');
      return;
    }

    this.uploadedFiles = [...this.uploadedFiles, ...excelFiles];
    this.renderFileList();
    this.uploadFilesToServer();
  },

  async uploadFilesToServer() {
    try {
      const mode = this.uploadedFiles.length > 1 ? 'folder' : 'single';
      const result = await API.uploadFiles(this.uploadedFiles, mode);

      if (result.success) {
        this.uploadedFileIds = result.file_ids;
        showToast(`Uploaded ${result.total_files} file(s) with ${result.total_reviews} reviews`, 'success');

        Dashboard.uploadedFileIds = result.file_ids;
        Dashboard.updateStats({
          total_files: result.total_files,
          total_reviews: result.total_reviews,
        });

        this.analyzeBtn.disabled = false;
        App.navigate('analysis');

        App.sectionUploadComplete = true;
      }
    } catch (err) {
      showToast(`Upload failed: ${err.message}`, 'error');
    }
  },

  renderFileList() {
    if (this.uploadedFiles.length) {
      this.fileList.hidden = false;
      this.fileCount.textContent = `${this.uploadedFiles.length} file(s)`;
    }

    this.fileItems.innerHTML = this.uploadedFiles
      .map(
        (f, i) => `
        <div class="file-item">
          <div class="file-item-name">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            ${Utils.escapeHtml(f.name)}
          </div>
          <div class="file-item-size">${Utils.formatFileSize(f.size)}</div>
          <div class="file-item-remove" data-index="${i}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </div>
        </div>
      `
      )
      .join('');

    this.fileItems.querySelectorAll('.file-item-remove').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.index);
        this.uploadedFiles.splice(idx, 1);
        this.renderFileList();
        if (!this.uploadedFiles.length) {
          this.fileList.hidden = true;
          this.analyzeBtn.disabled = true;
        }
      });
    });
  },

  reset() {
    this.uploadedFiles = [];
    this.uploadedFileIds = [];
    this.fileList.hidden = true;
    this.fileItems.innerHTML = '';
    this.fileInputSingle.value = '';
    this.fileInputFolder.value = '';
  },
};

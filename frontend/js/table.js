const Table = {
  currentPage: 1,
  pageSize: 10,
  data: [],
  filteredData: [],

  init() {
    this.tableBody = document.getElementById('tableBody');
    this.searchInput = document.getElementById('searchInput');
    this.pagination = document.getElementById('pagination');

    this.searchInput.addEventListener(
      'input',
      Utils.debounce(() => this.filter(), 300)
    );
  },

  render(data) {
    this.data = data;
    this.filteredData = [...data];
    this.currentPage = 1;
    this.renderPage();
    this.renderPagination();
  },

  filter() {
    const query = this.searchInput.value.toLowerCase().trim();

    if (!query) {
      this.filteredData = [...this.data];
    } else {
      this.filteredData = this.data.filter(
        (row) =>
          (row.review && row.review.toLowerCase().includes(query)) ||
          (row.error_type && row.error_type.toLowerCase().includes(query)) ||
          (row.component && row.component.toLowerCase().includes(query)) ||
          (row.summary && row.summary.toLowerCase().includes(query))
      );
    }

    this.currentPage = 1;
    this.renderPage();
    this.renderPagination();
  },

  renderPage() {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    const pageData = this.filteredData.slice(start, end);

    if (!pageData.length) {
      this.tableBody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align:center;padding:48px 16px;color:var(--color-text-secondary);">
            No reviews match your search
          </td>
        </tr>
      `;
      return;
    }

    this.tableBody.innerHTML = pageData
      .map(
        (row, i) => `
        <tr>
          <td>${start + i + 1}</td>
          <td title="${Utils.escapeHtml(row.review || '')}">${Utils.escapeHtml(Utils.truncate(row.review, 60))}</td>
          <td>${this.badge(row.error_type || 'Unknown')}</td>
          <td>${Utils.escapeHtml(row.component || '--')}</td>
          <td>${this.severityBadge(row.severity || 'Low')}</td>
          <td>${Utils.formatNumber(row.tokens || 0)}</td>
          <td>${row.optimized ? this.badge('Optimized', 'badge-medium') : '--'}</td>
        </tr>
      `
      )
      .join('');
  },

  renderPagination() {
    const totalPages = Math.ceil(this.filteredData.length / this.pageSize);
    if (totalPages <= 1) {
      this.pagination.innerHTML = '';
      return;
    }

    let html = '';
    html += `<button class="page-btn" data-page="prev" ${this.currentPage <= 1 ? 'disabled' : ''}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="15 18 9 12 15 6"/>
      </svg>
    </button>`;

    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || Math.abs(i - this.currentPage) <= 2) {
        html += `<button class="page-btn ${i === this.currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
      } else if (Math.abs(i - this.currentPage) === 3) {
        html += `<button class="page-btn" disabled>...</button>`;
      }
    }

    html += `<button class="page-btn" data-page="next" ${this.currentPage >= totalPages ? 'disabled' : ''}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="9 18 15 12 9 6"/>
      </svg>
    </button>`;

    this.pagination.innerHTML = html;

    this.pagination.querySelectorAll('.page-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const page = btn.dataset.page;
        if (page === 'prev' && this.currentPage > 1) {
          this.currentPage--;
        } else if (page === 'next' && this.currentPage < totalPages) {
          this.currentPage++;
        } else if (page !== 'prev' && page !== 'next') {
          this.currentPage = parseInt(page);
        }
        this.renderPage();
        this.renderPagination();
      });
    });
  },

  badge(text, cls = 'badge-medium') {
    return `<span class="badge ${cls}">${Utils.escapeHtml(text)}</span>`;
  },

  severityBadge(severity) {
    const map = {
      Critical: 'badge-critical',
      High: 'badge-high',
      Medium: 'badge-medium',
      Low: 'badge-low',
    };
    return this.badge(severity, map[severity] || 'badge-low');
  },
};

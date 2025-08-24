// Books page: one-liner click opens modal with full summary
document.addEventListener('DOMContentLoaded', function() {
    const overlay = document.getElementById('book-modal');
    if (!overlay) return;

    const titleEl = document.getElementById('book-modal-title');
    const summaryEl = document.getElementById('book-modal-summary');
    const closeBtn = overlay.querySelector('.modal-close');

    function openModal(title, summary) {
        if (titleEl) titleEl.textContent = title || 'Book';
        if (summaryEl) summaryEl.textContent = summary || '';
        overlay.classList.add('open');
        overlay.setAttribute('aria-hidden', 'false');
    }

    function closeModal() {
        overlay.classList.remove('open');
        overlay.setAttribute('aria-hidden', 'true');
    }

    document.querySelectorAll('.book-row .one-liner').forEach(oneLiner => {
        oneLiner.addEventListener('click', function(e) {
            e.stopPropagation();
            const row = this.closest('.book-row');
            if (!row) return;
            const title = row.getAttribute('data-title') || (row.querySelector('h4') ? row.querySelector('h4').textContent.trim() : 'Book');
            const summary = row.getAttribute('data-summary') || '';
            openModal(title, summary);
        });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', function(e) {
        if (e.target === overlay) closeModal();
    });
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && overlay.classList.contains('open')) closeModal();
    });
});



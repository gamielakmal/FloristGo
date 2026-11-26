/**
 * Escape HTML special characters before interpolating untrusted text into print templates.
 */
export function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/**
 * Shared CSS and HTML toolbar for Print-to-PDF preview windows.
 */
export const PRINT_TOOLBAR_CSS = `
    .no-print-toolbar {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
        margin-bottom: 16px;
        padding-bottom: 12px;
        border-bottom: 1px solid #f1e4eb;
    }
    .no-print-btn {
        border: none;
        border-radius: 8px;
        padding: 8px 14px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
    }
    .no-print-btn--primary {
        background: #be185d;
        color: #ffffff;
    }
    .no-print-btn--secondary {
        background: #f1f5f9;
        color: #334155;
    }
    @media print {
        .no-print-toolbar {
            display: none !important;
        }
    }
`;

export const PRINT_TOOLBAR_HTML = `
    <div class="no-print-toolbar">
        <button type="button" class="no-print-btn no-print-btn--secondary" onclick="window.close()">Tutup</button>
        <button type="button" class="no-print-btn no-print-btn--primary" onclick="window.print()">Cetak / Simpan PDF</button>
    </div>
`;

/**
 * Open a print preview window, write HTML content, and reliably trigger print.
 */
export function openPrintPdfWindow(htmlContent) {
    const printWindow = window.open('', '_blank', 'width=950,height=750');
    if (!printWindow) {
        alert('Mohon izinkan popup di browser Anda untuk mengunduh laporan PDF.');
        return false;
    }

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();

    // Trigger print from parent after document.close() so it doesn't depend solely on onload in about:blank
    setTimeout(() => {
        try {
            if (!printWindow.closed) {
                printWindow.focus();
                printWindow.print();
            }
        } catch {
            // User can still use the manual "Cetak / Simpan PDF" button inside the preview
        }
    }, 300);

    return true;
}

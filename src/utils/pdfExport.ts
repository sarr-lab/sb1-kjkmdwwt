export const exportSiteToPDF = async (siteSlug: string) => {
  try {
    const printWindow = window.open(`/property/${siteSlug}?print=true`, '_blank');

    if (printWindow) {
      printWindow.addEventListener('load', () => {
        setTimeout(() => {
          printWindow.print();
        }, 500);
      });
    }

    return true;
  } catch (error) {
    console.error('Error exporting to PDF:', error);
    return false;
  }
};

export const generatePDFStyles = () => {
  return `
    @media print {
      body {
        print-color-adjust: exact;
        -webkit-print-color-adjust: exact;
      }

      @page {
        size: A4;
        margin: 1cm;
      }

      .no-print {
        display: none !important;
      }

      .print-break-before {
        page-break-before: always;
      }

      .print-break-after {
        page-break-after: always;
      }

      .print-avoid-break {
        page-break-inside: avoid;
      }
    }
  `;
};

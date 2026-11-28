// Bundled into vendor/pdf.js (npm run build:pdf). Exposes jsPDF with the autoTable plugin.
import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';
window.PDFLIB = { jsPDF, autoTable };

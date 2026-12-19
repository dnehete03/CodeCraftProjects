import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Download, Eye, Printer, X, Sparkles } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { InvoiceAPI } from '../../api/invoice.api';
import type { Invoice } from '../../api/invoice.api';
import authApi from '../../api/auth.api';

export default function MyInvoices() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const res = await InvoiceAPI.getStudentInvoices();
      if (res.success) {
        setInvoices(res.data);
      }
    } catch (error) {
      console.error('Failed to fetch invoices', error);
      toast.error('Failed to load invoices');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (id: string, invoiceNumber: string) => {
    try {
      // Trigger a browser file download using token auth via standard GET download stream
      const response = await authApi.get(`/invoice/download/${id}`, {
        responseType: 'blob',
      });
      
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', `Invoice_${invoiceNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
      toast.success('Invoice downloaded successfully.');
    } catch (err) {
      console.error('Download error', err);
      toast.error('Download failed.');
    }
  };

  const openPreview = async (invoice: Invoice) => {
    setSelectedInvoice(invoice);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-250 dark:border-gray-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-primary-500/10 text-primary-500">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-black text-gray-900 dark:text-white tracking-tight">
              My Invoices & Receipts
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              View, print, and download your GST billing receipts
            </p>
          </div>
        </div>
      </div>

      {/* Main Table */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-16 rounded-2xl bg-gray-100 dark:bg-gray-850 animate-pulse" />
          ))}
        </div>
      ) : invoices.length === 0 ? (
        <div className="p-12 text-center border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-3xl space-y-4 max-w-md mx-auto my-8">
          <div className="w-16 h-16 rounded-2xl bg-primary-500/10 text-primary-500 flex items-center justify-center mx-auto">
            <FileText className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">No Invoices Found</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Once you buy academic projects, your tax invoices will appear here.
            </p>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto glass rounded-2xl border border-gray-200 dark:border-gray-800">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 text-xs font-bold uppercase text-gray-500 dark:text-gray-400">
                <th className="py-4 px-6">Invoice Number</th>
                <th className="py-4 px-6">Order ID</th>
                <th className="py-4 px-6">Created Date</th>
                <th className="py-4 px-6 text-right">Amount</th>
                <th className="py-4 px-6 text-center">Status</th>
                <th className="py-4 px-6 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-150 dark:divide-gray-800 text-sm">
              {invoices.map((inv) => (
                <tr key={inv._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-850/20 transition-colors">
                  <td className="py-4 px-6 font-mono font-bold text-primary-600 dark:text-primary-400">
                    {inv.invoiceNumber}
                  </td>
                  <td className="py-4 px-6 font-mono text-xs text-gray-400">
                    {inv.orderId}
                  </td>
                  <td className="py-4 px-6 text-gray-600 dark:text-gray-300">
                    {new Date(inv.createdAt).toLocaleDateString('en-IN')}
                  </td>
                  <td className="py-4 px-6 text-right font-extrabold text-gray-900 dark:text-white">
                    ₹{inv.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-4 px-6 text-center">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                      {inv.invoiceStatus}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => openPreview(inv)}
                        className="p-2 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-primary-500/10 hover:text-primary-500 transition-all"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDownload(inv._id, inv.invoiceNumber)}
                        className="p-2 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-emerald-500/10 hover:text-emerald-500 transition-all"
                        title="Download PDF"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Invoice Details Modal */}
      <AnimatePresence>
        {selectedInvoice && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-900 w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl border border-gray-200 dark:border-gray-800 flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary-500" />
                  <span className="font-bold text-gray-900 dark:text-white">
                    Invoice Details - {selectedInvoice.invoiceNumber}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedInvoice(null)}
                  className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-all text-gray-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body / Invoice Sheet */}
              <div className="p-8 overflow-y-auto space-y-6 flex-1 text-gray-700 dark:text-gray-300">
                {/* Logo & Company Title */}
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                  <div>
                    <h2 className="text-xl font-black text-primary-600 dark:text-primary-400 tracking-tight flex items-center gap-1.5">
                      <Sparkles className="w-5 h-5" /> CodeCraft Projects
                    </h2>
                    <p className="text-xs text-gray-400 mt-1 max-w-[200px]">
                      AI-Powered Academic Project Marketplace
                    </p>
                  </div>
                  <div className="text-right text-xs text-gray-400 space-y-1">
                    <p className="font-bold text-gray-900 dark:text-white">Seller Details</p>
                    <p>CodeCraft Projects Marketplace</p>
                    <p>101 Innovation Hub, Tech Park, Pune</p>
                    <p>GSTIN: 27AAAAA1111A1Z1</p>
                  </div>
                </div>

                <hr className="border-gray-100 dark:border-gray-800" />

                {/* Metadata details */}
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <p className="font-bold text-gray-900 dark:text-white mb-2 uppercase tracking-wider text-[10px]">
                      Billed To
                    </p>
                    <p className="font-semibold text-gray-800 dark:text-gray-200">
                      {typeof selectedInvoice.studentId === 'object' ? selectedInvoice.studentId.fullName : 'Student'}
                    </p>
                    <p>{typeof selectedInvoice.studentId === 'object' ? selectedInvoice.studentId.email : ''}</p>
                    {selectedInvoice.studentGstNumber && (
                      <p className="mt-1 font-mono text-primary-500">GSTIN: {selectedInvoice.studentGstNumber}</p>
                    )}
                    {selectedInvoice.billingAddress?.line1 && (
                      <p className="mt-2 text-gray-400">
                        {selectedInvoice.billingAddress.line1}, {selectedInvoice.billingAddress.city},{' '}
                        {selectedInvoice.billingAddress.state} - {selectedInvoice.billingAddress.postalCode}
                      </p>
                    )}
                  </div>
                  <div className="text-right space-y-1">
                    <p className="font-bold text-gray-900 dark:text-white mb-2 uppercase tracking-wider text-[10px] text-right">
                      Invoice Meta
                    </p>
                    <p>Invoice No: <strong>{selectedInvoice.invoiceNumber}</strong></p>
                    <p>Date: {new Date(selectedInvoice.createdAt).toLocaleDateString('en-IN')}</p>
                    <p className="truncate">Payment ID: {selectedInvoice.paymentId}</p>
                  </div>
                </div>

                {/* Projects Table */}
                <div className="border border-gray-100 dark:border-gray-850 rounded-2xl overflow-hidden mt-4">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-100 dark:border-gray-850 text-gray-500 font-bold">
                        <th className="py-3 px-4 text-left">Project</th>
                        <th className="py-3 px-4 text-right">Price</th>
                        <th className="py-3 px-4 text-right">Discount</th>
                        <th className="py-3 px-4 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-850">
                      {selectedInvoice.projects.map((proj, idx) => (
                        <tr key={idx}>
                          <td className="py-3 px-4 font-bold text-gray-900 dark:text-white">
                            {proj.projectName}
                          </td>
                          <td className="py-3 px-4 text-right">₹{proj.price.toFixed(2)}</td>
                          <td className="py-3 px-4 text-right text-rose-500">-₹{proj.discount.toFixed(2)}</td>
                          <td className="py-3 px-4 text-right font-semibold">₹{proj.total.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* GST Split & Summary */}
                <div className="flex flex-col sm:flex-row justify-between items-start gap-6 pt-4 border-t border-gray-100 dark:border-gray-850 text-xs">
                  {/* GST splits explanation */}
                  <div className="bg-gray-55/50 dark:bg-gray-850/40 p-4 rounded-2xl max-w-xs space-y-1.5 text-gray-400">
                    <p className="font-bold text-gray-900 dark:text-white">GST Calculation Details</p>
                    <p>Applied Flat GST: 18% inclusive</p>
                    {selectedInvoice.cgst > 0 && (
                      <>
                        <p>CGST (9%): ₹{selectedInvoice.cgst.toFixed(2)}</p>
                        <p>SGST (9%): ₹{selectedInvoice.sgst.toFixed(2)}</p>
                      </>
                    )}
                    {selectedInvoice.igst > 0 && <p>IGST (18%): ₹{selectedInvoice.igst.toFixed(2)}</p>}
                  </div>

                  {/* Math summary */}
                  <div className="w-full sm:w-auto min-w-[200px] space-y-2 text-right self-end">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Subtotal:</span>
                      <span>₹{selectedInvoice.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-rose-500">
                      <span>Discount:</span>
                      <span>-₹{selectedInvoice.discount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">GST (18%):</span>
                      <span>₹{selectedInvoice.gstAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-gray-100 dark:border-gray-850 text-sm font-extrabold text-primary-500">
                      <span>Total Amount:</span>
                      <span>₹{selectedInvoice.totalAmount.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer Actions */}
              <div className="p-6 border-t border-gray-100 dark:border-gray-850 bg-gray-50 dark:bg-gray-900/50 flex justify-end gap-3">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 py-2.5 px-4 rounded-xl border border-gray-200 dark:border-gray-800 hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs font-bold transition-all"
                >
                  <Printer className="w-4 h-4" />
                  Print
                </button>
                <button
                  onClick={() => handleDownload(selectedInvoice._id, selectedInvoice.invoiceNumber)}
                  className="inline-flex items-center gap-1.5 py-2.5 px-5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold shadow-md shadow-primary-500/20 transition-all"
                >
                  <Download className="w-4 h-4" />
                  Download PDF
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

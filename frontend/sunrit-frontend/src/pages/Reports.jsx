import { useState, useEffect } from 'react';
import { reportsAPI } from '../api';

export default function Reports() {
  const [orderReport, setOrderReport] = useState(null);
  const [billReport, setBillReport] = useState(null);
  const [inventoryReport, setInventoryReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const [orders, bills, inventory] = await Promise.all([
        reportsAPI.getOrders(),
        reportsAPI.getBills(),
        reportsAPI.getInventory()
      ]);
      setOrderReport(orders.data);
      setBillReport(bills.data);
      setInventoryReport(inventory.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const downloadReport = (report, filename) => {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <div className="page"><p>Loading reports...</p></div>;
  }

  return (
    <div className="page">
      <div className="page-header">
        <h2>Reports</h2>
      </div>

      <div className="reports-grid">
        <div className="report-card">
          <h3>Order Report</h3>
          {orderReport && (
            <>
              <div className="report-stats">
                <div className="report-stat">
                  <span>Total Orders:</span>
                  <strong>{orderReport.total_orders}</strong>
                </div>
                <div className="report-stat">
                  <span>Pending:</span>
                  <strong>{orderReport.pending}</strong>
                </div>
                <div className="report-stat">
                  <span>Approved:</span>
                  <strong>{orderReport.approved}</strong>
                </div>
                <div className="report-stat">
                  <span>Rejected:</span>
                  <strong>{orderReport.rejected}</strong>
                </div>
              </div>
              <button onClick={() => downloadReport(orderReport, 'order-report.json')} className="btn-primary">
                Download Report
              </button>
            </>
          )}
        </div>

        <div className="report-card">
          <h3>Billing Report</h3>
          {billReport && (
            <>
              <div className="report-stats">
                <div className="report-stat">
                  <span>Total Bills:</span>
                  <strong>{billReport.total_bills}</strong>
                </div>
                <div className="report-stat">
                  <span>Total Amount:</span>
                  <strong>${billReport.total_amount?.toFixed(2)}</strong>
                </div>
              </div>
              <button onClick={() => downloadReport(billReport, 'bill-report.json')} className="btn-primary">
                Download Report
              </button>
            </>
          )}
        </div>

        <div className="report-card">
          <h3>Inventory Report</h3>
          {inventoryReport && (
            <>
              <div className="report-stats">
                <div className="report-stat">
                  <span>Products:</span>
                  <strong>{inventoryReport.products?.length}</strong>
                </div>
                <div className="report-stat">
                  <span>Raw Materials:</span>
                  <strong>{inventoryReport.raw_materials?.length}</strong>
                </div>
              </div>
              <button onClick={() => downloadReport(inventoryReport, 'inventory-report.json')} className="btn-primary">
                Download Report
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
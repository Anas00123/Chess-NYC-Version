/**
 * Chess NYC Admin - Sales Report
 * Fetches all orders and computes sales metrics dynamically based on date ranges.
 */

let allOrders = [];
let chartInstance = null;

const STATUS_COLORS = {
  PENDING: '#F0B100', PAID: '#00C951', COMPLETED: '#E66239',
  CANCELLED: '#FB2C36', REFUNDED: '#00B8DB'
};

const BADGE_CLASS = {
  PENDING: 'badge-pending', PAID: 'badge-paid', COMPLETED: 'badge-completed',
  CANCELLED: 'badge-cancelled', REFUNDED: 'badge-refunded'
};

function fmtMoney(n) {
  return `$${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str).replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function setVal(id, val) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = val;
}

// Check if an order falls within a date range
function isOrderInRange(order, start, end) {
  const dateStr = order.createdAt || order.orderDate;
  if (!dateStr) return false;
  const orderDate = new Date(dateStr);
  if (isNaN(orderDate)) return false;
  
  if (start && orderDate < start) return false;
  // Make the end date inclusive for the entire day (up to 23:59:59.999)
  if (end) {
    const endOfDay = new Date(end);
    endOfDay.setHours(23, 59, 59, 999);
    if (orderDate > endOfDay) return false;
  }
  return true;
}

function getRangeDates(preset) {
  const now = new Date();
  let start = null;
  let end = new Date(now);

  switch (preset) {
    case 'today':
      start = new Date(now.setHours(0,0,0,0));
      break;
    case 'this_week':
      start = new Date(now);
      start.setDate(now.getDate() - now.getDay()); // Sunday
      start.setHours(0,0,0,0);
      break;
    case 'last_7_days':
      start = new Date(now);
      start.setDate(now.getDate() - 7);
      start.setHours(0,0,0,0);
      break;
    case 'this_month':
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case 'last_30_days':
      start = new Date(now);
      start.setDate(now.getDate() - 30);
      start.setHours(0,0,0,0);
      break;
    case 'this_year':
      start = new Date(now.getFullYear(), 0, 1);
      break;
    case 'custom':
      const sVal = document.getElementById('dateStart').value;
      const eVal = document.getElementById('dateEnd').value;
      if (sVal) {
          start = new Date(sVal);
          start.setHours(0,0,0,0);
      }
      if (eVal) {
          end = new Date(eVal);
          end.setHours(23,59,59,999);
      } else {
          end = null; // open-ended
      }
      break;
    default:
      start = null; // All time
      end = null;
  }

  return { start, end };
}

function renderKPIs(orders) {
  const paidOrders = orders.filter(o => o.status === 'PAID' || o.status === 'COMPLETED');
  
  const totalRevenue = paidOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const totalOrders = paidOrders.length;
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
  
  let totalItemsSold = 0;
  paidOrders.forEach(o => {
    if (o.items && Array.isArray(o.items)) {
      o.items.forEach(item => {
        totalItemsSold += (item.quantity || 1);
      });
    }
  });

  setVal('kpiRevenue', fmtMoney(totalRevenue));
  setVal('kpiOrders', totalOrders.toLocaleString());
  setVal('kpiAOV', fmtMoney(avgOrderValue));
  setVal('kpiItemsSold', totalItemsSold.toLocaleString());
}

function renderChart(orders) {
  const el = document.getElementById('revenueChart');
  if (!el) return;

  const paidOrders = orders.filter(o => o.status === 'PAID' || o.status === 'COMPLETED');
  
  // Aggregate by day
  const dailyRev = {};
  paidOrders.forEach(o => {
    const d = new Date(o.createdAt || o.orderDate);
    if (!isNaN(d)) {
      const dayKey = d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
      dailyRev[dayKey] = (dailyRev[dayKey] || 0) + (o.totalAmount || 0);
    }
  });

  // Sort dates
  const sortedDates = Object.keys(dailyRev).sort((a, b) => new Date(a) - new Date(b));
  const seriesData = sortedDates.map(date => Number(dailyRev[date].toFixed(2)));

  // If there's only exactly one day of data, an area chart cannot draw a line.
  // We prepend a zero-revenue day right before it so the chart draws a beautiful rising curve.
  if (sortedDates.length === 1) {
    const singleDate = new Date(sortedDates[0]);
    singleDate.setDate(singleDate.getDate() - 1);
    const dayBeforeStr = singleDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    sortedDates.unshift(dayBeforeStr);
    seriesData.unshift(0);
  }

  if (chartInstance) {
    chartInstance.destroy();
  }

  if (sortedDates.length === 0) {
    el.innerHTML = '<div class="text-center py-5 text-muted">No sales data for this period.</div>';
    return;
  }
  
  el.innerHTML = ""; // Clear no data text if any

  const options = {
    series: [{
      name: 'Revenue',
      data: seriesData
    }],
    chart: {
      type: 'area',
      height: 320,
      fontFamily: "'Montserrat', sans-serif",
      toolbar: { show: false },
      zoom: { enabled: false },
      dropShadow: {
        enabled: true,
        top: 8,
        left: 0,
        blur: 8,
        color: '#57058b',
        opacity: 0.15
      }
    },
    colors: ['#57058b'],
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        type: 'vertical',
        opacityFrom: 0.5,
        opacityTo: 0.05,
        stops: [0, 100],
        colorStops: [
          { offset: 0, color: '#57058b', opacity: 0.4 },
          { offset: 100, color: '#b8860b', opacity: 0.05 }
        ]
      }
    },
    dataLabels: { enabled: false },
    stroke: { 
      curve: 'smooth', 
      width: 3 
    },
    markers: {
      size: 4,
      colors: ['#fff'],
      strokeColors: '#57058b',
      strokeWidth: 2,
      hover: { size: 6 }
    },
    xaxis: {
      categories: sortedDates,
      tooltip: { enabled: false },
      labels: {
        style: { colors: '#6b7280', fontSize: '12px' }
      },
      axisBorder: { show: false },
      axisTicks: { show: false }
    },
    yaxis: {
      labels: {
        formatter: (value) => fmtMoney(value),
        style: { colors: '#6b7280', fontSize: '12px', fontWeight: 500 }
      }
    },
    grid: {
      borderColor: '#f3f4f6',
      strokeDashArray: 4,
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
      padding: { top: 0, right: 0, bottom: 0, left: 10 }
    },
    tooltip: {
      theme: 'light',
      y: { formatter: (val) => fmtMoney(val) }
    }
  };

  chartInstance = new ApexCharts(el, options);
  chartInstance.render();
}

function renderRecentOrders(orders) {
  const tbody = document.getElementById('recentOrdersBody');
  if (!tbody) return;

  const sorted = [...orders].sort((a, b) => {
    return new Date(b.createdAt || b.orderDate || 0) - new Date(a.createdAt || a.orderDate || 0);
  });
  
  // Take top 10 most recent in range
  const recent = sorted.slice(0, 10);

  if (recent.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-4">No orders found in this date range.</td></tr>';
    return;
  }

  tbody.innerHTML = recent.map(o => {
    let customerName = `User #${o.userId || 'Unknown'}`;
    // If order has user object or firstName inside it
    if (o.user && o.user.firstName) {
      customerName = `${o.user.firstName} ${o.user.lastName || ''}`.trim();
    } else if (o.firstName) {
      customerName = `${o.firstName} ${o.lastName || ''}`.trim();
    }

    const stat = o.status || 'PENDING';
    const badge = BADGE_CLASS[stat] || 'badge-pending';
    
    return `
      <tr>
        <td class="fw-medium">#${escapeHtml(o.id)}</td>
        <td>${fmtDate(o.createdAt || o.orderDate)}</td>
        <td>${escapeHtml(customerName)}</td>
        <td><span class="badge-status ${badge}">${escapeHtml(stat)}</span></td>
        <td class="text-end fw-semibold">${fmtMoney(o.totalAmount)}</td>
      </tr>
    `;
  }).join('');
}

function renderTopProducts(orders) {
  const tbody = document.getElementById('topProductsBody');
  if (!tbody) return;

  const paidOrders = orders.filter(o => o.status === 'PAID' || o.status === 'COMPLETED');
  
  const productCounts = {};
  paidOrders.forEach(o => {
    if (o.items && Array.isArray(o.items)) {
      o.items.forEach(item => {
        const name = item.productName || 'Unknown Product';
        productCounts[name] = (productCounts[name] || 0) + (item.quantity || 1);
      });
    }
  });

  const sortedProducts = Object.entries(productCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8); // top 8

  if (sortedProducts.length === 0) {
    tbody.innerHTML = '<tr><td colspan="2" class="text-center text-muted py-4">No products sold in this date range.</td></tr>';
    return;
  }

  tbody.innerHTML = sortedProducts.map(([name, count]) => `
    <tr>
      <td class="fw-medium">${escapeHtml(name)}</td>
      <td class="text-end text-muted">${count.toLocaleString()}</td>
    </tr>
  `).join('');
}

function updateView(preset) {
  const { start, end } = getRangeDates(preset);
  
  const filtered = allOrders.filter(o => isOrderInRange(o, start, end));
  
  renderKPIs(filtered);
  renderChart(filtered);
  renderRecentOrders(filtered);
  renderTopProducts(filtered);
}

document.addEventListener('DOMContentLoaded', async () => {
  if (typeof api === 'undefined' || typeof ENDPOINTS === 'undefined') {
    console.error('API configuration missing.');
    return;
  }

  // Handle preset dropdown change
  const presetSelect = document.getElementById('datePreset');
  const customRange = document.getElementById('customDateRange');
  
  presetSelect.addEventListener('change', (e) => {
    if (e.target.value === 'custom') {
      customRange.style.setProperty('display', 'flex', 'important');
    } else {
      customRange.style.setProperty('display', 'none', 'important');
      updateView(e.target.value);
    }
  });

  document.getElementById('applyFilterBtn').addEventListener('click', () => {
    const val = presetSelect.value;
    updateView(val);
  });

  // Fetch Data
  try {
    const res = await api.get(ENDPOINTS.ORDERS, { page: 0, size: 5000 });
    const dataObj = res.data || res;
    allOrders = Array.isArray(dataObj.content) ? dataObj.content : (Array.isArray(dataObj) ? dataObj : []);
    
    // Initialize view
    updateView(presetSelect.value);
  } catch (err) {
    console.error("Failed to load orders for sales report", err);
    // Show empty states
    updateView('all_time');
  }
});
